import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import { crawlMaterialDocs, discoverSitemapDocPaths } from './crawler.js';
import { cacheStatus } from './cache.js';
import { readPageGraph, readRouteGraph } from './graph/graph-store.js';
import { fetchSiteMeta } from './json-extraction/fetch-site-meta.js';
import { normalizeSiteMetaRoutes } from './json-extraction/normalize-routes.js';
import { routeBelongsToComponent } from './mcp-tools/component-routes.js';

const inFlight = new Map<string, Promise<string>>();
const catalogs = new Map<string, Promise<string[]>>();
const CatalogSchema = z.array(z.string());

export async function siteRoutes(cacheDir: string): Promise<string[]> {
  const graph = await readRouteGraph(cacheDir);
  if (graph?.routes.length) {
    const tabs = new Set(graph.routes.flatMap((entry) => entry.tabs.map((tab) => tab.route)));
    return graph.routes.map((entry) => entry.route).filter((route) => !tabs.has(route));
  }
  const file = join(cacheDir, 'site-routes.json');
  try {
    const parsed = CatalogSchema.safeParse(JSON.parse(await readFile(file, 'utf8')) as unknown);
    if (parsed.success && parsed.data.length) return parsed.data;
  } catch { /* No usable catalog yet. */ }
  let pending = catalogs.get(cacheDir);
  if (!pending) {
    pending = (async () => {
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
      await writeFile(file, JSON.stringify(routes));
      return routes;
    })().finally(() => catalogs.delete(cacheDir));
    catalogs.set(cacheDir, pending);
  }
  return pending;
}

export async function resolveComponentCacheDir(cacheDir: string, component: string, maxAgeHours?: number): Promise<string> {
  const routes = await siteRoutes(cacheDir);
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
  const routes = await siteRoutes(cacheDir);
  const sourceRoute = routes.filter((candidate) => normalized === candidate || normalized.startsWith(`${candidate}/`))
    .sort((a, b) => b.length - a.length)[0];
  if (!sourceRoute) throw new Error(`Unknown Material 3 route: ${normalized}`);
  const slug = sourceRoute.replace(/^\/+|\/+$/g, '');
  const target = join(cacheDir, 'on-demand', slug);
  const pages = await readPageGraph(target);
  const covered = pages?.pages.some((page) => page.route === normalized || page.route.startsWith(`${normalized}/`) || page.provenance.sourceRoute === sourceRoute);
  const key = `${cacheDir}:${slug}`;
  const refresh = () => {
    let pending = inFlight.get(key);
    if (!pending) {
      pending = (async () => {
        await mkdir(join(cacheDir, 'on-demand'), { recursive: true });
        await crawlMaterialDocs({ cacheDir: target, routes: [sourceRoute], maxPages: null, minPageCount: 0, concurrency: 1 });
        const result = await readPageGraph(target);
        if (!result?.pages.length) throw new Error(`Material 3 route unavailable: ${sourceRoute}`);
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

