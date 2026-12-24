import { access, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import { crawlMaterialDocs, discoverSitemapDocPaths } from './crawler.js';
import { cacheStatus } from './cache.js';
import { readPageGraph, readRouteGraph } from './graph/graph-store.js';
import { fetchSiteMeta } from './json-extraction/fetch-site-meta.js';
import { normalizeSiteMetaRoutes } from './json-extraction/normalize-routes.js';
import { routeBelongsToComponent } from './mcp-tools/component-routes.js';
import { DEFAULT_CACHE_MAX_AGE_HOURS } from './constants.js';

const inFlight = new Map<string, Promise<string>>();
const catalogs = new Map<string, Promise<string[]>>();
const CatalogSchema = z.array(z.string());

/** Return independent, fully promoted on-demand cache directories. */
export async function onDemandCacheDirs(cacheDir: string): Promise<string[]> {
  const root = join(cacheDir, 'on-demand');
  const found: string[] = [];
  const visit = async (directory: string): Promise<void> => {
    try { await access(join(directory, 'graph', 'pages.json')); found.push(directory); return; } catch { /* Continue into route slug directories. */ }
    let entries;
    try { entries = await readdir(directory, { withFileTypes: true }); } catch { return; }
    await Promise.all(entries.filter((entry) => entry.isDirectory()).map((entry) => visit(join(directory, entry.name))));
  };
  try {
    await visit(root);
    return found;
  } catch { return []; }
}

export async function siteRoutes(cacheDir: string, maxAgeHours = DEFAULT_CACHE_MAX_AGE_HOURS): Promise<string[]> {
  const graph = await readRouteGraph(cacheDir);
  if (graph?.routes.length) {
    const tabs = new Set(graph.routes.flatMap((entry) => entry.tabs.map((tab) => tab.route)));
    return graph.routes.map((entry) => entry.route).filter((route) => !tabs.has(route));
  }
  const file = join(cacheDir, 'site-routes.json');
  try {
    const raw: unknown = JSON.parse(await readFile(file, 'utf8'));
    const parsed = z.object({ capturedAt: z.string(), routes: CatalogSchema }).safeParse(raw);
    if (parsed.success && parsed.data.routes.length) {
      const age = Date.now() - Date.parse(parsed.data.capturedAt);
      if (Number.isFinite(age) && age < maxAgeHours * 60 * 60 * 1000) return parsed.data.routes;
      let pending = catalogs.get(cacheDir);
      if (!pending) {
        pending = refreshCatalog(cacheDir, file).finally(() => catalogs.delete(cacheDir));
        catalogs.set(cacheDir, pending);
      }
      void pending.catch(() => undefined);
      return parsed.data.routes;
    }
  } catch { /* No usable catalog yet. */ }
  let pending = catalogs.get(cacheDir);
  if (!pending) {
    pending = refreshCatalog(cacheDir, file).finally(() => catalogs.delete(cacheDir));
    catalogs.set(cacheDir, pending);
  }
  return pending;
}

async function refreshCatalog(cacheDir: string, file: string): Promise<string[]> {
    const pending = (async () => {
      let routes: string[] = [];
      try {
        const meta = await fetchSiteMeta('https://m3.material.io/', AbortSignal.timeout(15_000));
        const normalized = normalizeSiteMetaRoutes(meta);
        if (normalized.ok) routes = normalized.routes.filter((route) => route.public && !route.redirectExternalUrl && !route.isBlog).map((route) => route.path);
      } catch { /* The live site may expose only its sitemap. */ }
      if (!routes.length) {
        const sitemap = await discoverSitemapDocPaths('https://m3.material.io');
        routes = Array.from(new Set(sitemap.map((route) => route.replace(/^(\/components\/[^/]+)\/(?:overview|specs|guidelines|accessibility)$/, '$1'))));
      }
      if (!routes.length) throw new Error('Material 3 route catalog is unavailable');
      await mkdir(cacheDir, { recursive: true });
      await writeFile(file, JSON.stringify({ capturedAt: new Date().toISOString(), routes }));
      return routes;
    })();
    return pending;
}

export async function resolveComponentCacheDir(cacheDir: string, component: string, maxAgeHours?: number): Promise<string> {
  const routes = await siteRoutes(cacheDir, maxAgeHours);
  const route = routes.filter((candidate) => routeBelongsToComponent(candidate, component))
    .sort((a, b) => a.length - b.length)[0];
  if (!route) throw new Error(`Unknown Material 3 component: ${component}`);
  return resolveRouteCacheDir(cacheDir, route, 25_000, maxAgeHours);
}

/** Select a cache containing a route, fetching only that source route when necessary. */
export async function resolveRouteCacheDir(cacheDir: string, route: string, timeoutMs = 25_000, maxAgeHours?: number): Promise<string> {
  const normalized = `/${route.replace(/^\/+|\/+$/g, '')}`;
  const fullPages = await readPageGraph(cacheDir);
  if (fullPages?.pages.some((page) => page.route === normalized || page.route.startsWith(`${normalized}/`))) return cacheDir;
  const routes = await siteRoutes(cacheDir, maxAgeHours);
  const sourceRoute = routes.filter((candidate) => normalized === candidate || normalized.startsWith(`${candidate}/`))
    .sort((a, b) => b.length - a.length)[0];
  if (!sourceRoute) throw new Error(`Unknown Material 3 route: ${normalized}`);
  const slug = sourceRoute.replace(/^\/+|\/+$/g, '');
  const target = join(cacheDir, 'on-demand', slug);
  const pages = await readPageGraph(target);
  const covered = pages?.pages.some((page) => page.route === normalized || page.route.startsWith(`${normalized}/`));
  const key = `${cacheDir}:${slug}`;
  const refresh = () => {
    let pending = inFlight.get(key);
    if (!pending) {
      pending = (async () => {
        await mkdir(join(cacheDir, 'on-demand'), { recursive: true });
        await crawlMaterialDocs({ cacheDir: target, routes: [sourceRoute], maxPages: null, minPageCount: 0, concurrency: 1 });
        const result = await readPageGraph(target);
        if (!result?.pages.some((page) => page.route === normalized || page.route.startsWith(`${normalized}/`))) {
          throw new Error(`Unknown Material 3 route: ${normalized}`);
        }
        return target;
      })().finally(() => inFlight.delete(key));
      inFlight.set(key, pending);
    }
    return pending;
  };
  if (covered) {
    const status = await cacheStatus(target, maxAgeHours);
    if (!status.isFresh) void refresh().catch(() => undefined);
    return target;
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([refresh(), new Promise<string>((_, reject) => { timer = setTimeout(() => reject(new Error(`Timed out fetching Material 3 route ${normalized} after ${timeoutMs}ms`)), timeoutMs); })]);
  } finally { if (timer) clearTimeout(timer); }
}

