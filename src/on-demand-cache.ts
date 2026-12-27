import { access, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import { crawlMaterialDocs, discoverSitemapDocPaths } from './crawler.js';
import { cacheStatus } from './cache.js';
import { readPageGraph, readRouteGraph } from './graph/graph-store.js';
import { fetchSiteMeta } from './json-extraction/fetch-site-meta.js';
import { normalizeSiteMetaRoutes } from './json-extraction/normalize-routes.js';
import { extractBundleRouteTable, fetchAngularBundleText } from './json-extraction/page-reference-resolver.js';
import { routeBelongsToComponent } from './mcp-tools/component-routes.js';
import { DEFAULT_CACHE_MAX_AGE_HOURS } from './constants.js';

const inFlight = new Map<string, Promise<string>>();
const catalogs = new Map<string, Promise<string[]>>();
const CatalogSchema = z.array(z.string());
const CatalogFileSchema = z.object({ capturedAt: z.string(), routes: CatalogSchema, movedRoutes: z.record(z.string(), z.string()).optional() });

/** One flat directory name per source route; encoding keeps every route a single path segment. */
export function onDemandDirName(sourceRoute: string): string {
  return encodeURIComponent(sourceRoute.replace(/^\/+|\/+$/g, ''));
}

function isOnDemandBookkeepingName(name: string): boolean {
  return name.endsWith('.failed-staging') || name.endsWith('.previous') || name.startsWith('.m3-docs-mcp-staging-');
}

/** Return fully promoted on-demand cache directories with one readdir of `on-demand/`. */
export async function onDemandCacheDirs(cacheDir: string): Promise<string[]> {
  const root = join(cacheDir, 'on-demand');
  let entries;
  try { entries = await readdir(root, { withFileTypes: true }); } catch { return []; }
  const candidates = entries
    .filter((entry) => entry.isDirectory() && !isOnDemandBookkeepingName(entry.name))
    .map((entry) => join(root, entry.name));
  const ready = await Promise.all(candidates.map(async (dir) => {
    try { await access(join(dir, 'graph', 'pages.json')); return dir; } catch { return null; }
  }));
  return ready.filter((dir): dir is string => dir !== null);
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
    const parsed = CatalogFileSchema.safeParse(raw);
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
      const movedRoutes: Record<string, string> = {};
      try {
        const entries = extractBundleRouteTable(await fetchAngularBundleText('https://m3.material.io/', AbortSignal.timeout(15_000)));
        for (const entry of entries) for (const alias of entry.alternateSlugs ?? []) movedRoutes[`/${alias.replace(/^\/+|\/+$/g, '')}`] = `/${entry.slug.replace(/^\/+|\/+$/g, '')}`;
      } catch { /* Keep the route catalog usable when bundle metadata is unavailable. */ }
      await mkdir(cacheDir, { recursive: true });
      await writeFile(file, JSON.stringify({ capturedAt: new Date().toISOString(), routes, movedRoutes }));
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

function hasRoute(graph: { pages: readonly { route: string }[] } | null, normalized: string): boolean {
  return graph?.pages.some((page) => page.route === normalized || page.route.startsWith(`${normalized}/`)) ?? false;
}

type MovedRoutes = Readonly<Record<string, string>>;

/** Resolve catalog paths before moved addresses, including page groups represented by their tabs. */
function routeLookup(catalog: readonly string[], normalized: string, movedRoutes: MovedRoutes = {}): { sourceRoute?: string; movedRoute?: string } {
  if (catalog.includes(normalized)) return { sourceRoute: normalized };
  const segments = normalized.split('/').filter(Boolean);
  if (segments.length >= 2 && catalog.some((route) => route.startsWith(`${normalized}/`))) return { sourceRoute: normalized };
  const moved = movedRoutes[normalized];
  if (moved) return { movedRoute: moved };
  const parent = normalized.slice(0, normalized.lastIndexOf('/'));
  const suffix = normalized.slice(parent.length);
  if (movedRoutes[parent]) return { movedRoute: `${movedRoutes[parent]}${suffix}` };
  return { sourceRoute: parent && catalog.includes(parent) ? parent : undefined };
}

/** A source route is the requested path itself, or its immediate parent (the component page of a tab). */
export function sourceRouteFor(catalog: readonly string[], normalized: string): string | undefined {
  return routeLookup(catalog, normalized).sourceRoute;
}

async function movedRoutesFor(cacheDir: string): Promise<Record<string, string>> {
  const moved: Record<string, string> = {};
  const graph = await readRouteGraph(cacheDir);
  for (const entry of graph?.routes ?? []) for (const alias of entry.aliases) moved[alias] = entry.route;
  try {
    const raw: unknown = JSON.parse(await readFile(join(cacheDir, 'site-routes.json'), 'utf8'));
    const parsed = CatalogFileSchema.safeParse(raw);
    if (parsed.success) for (const [alias, route] of Object.entries(parsed.data.movedRoutes ?? {})) moved[alias] ??= route;
  } catch { /* Graph aliases remain available without the compatibility catalog file. */ }
  return moved;
}

/** Select a cache containing a route, fetching only that source route when necessary. */
export async function resolveRouteCacheDir(cacheDir: string, route: string, timeoutMs = 25_000, maxAgeHours?: number): Promise<string> {
  const normalized = `/${route.replace(/^\/+|\/+$/g, '')}`;
  if (hasRoute(await readPageGraph(cacheDir), normalized)) return cacheDir;
  const catalog = await siteRoutes(cacheDir, maxAgeHours);
  const lookup = routeLookup(catalog, normalized, await movedRoutesFor(cacheDir));
  const sourceRoute = lookup.sourceRoute;
  if (!sourceRoute) {
    if (lookup.movedRoute) throw new Error(`Material 3 route ${normalized} moved to ${lookup.movedRoute}`);
    throw new Error(`Material 3 route ${normalized} could not be read: route is not in the published route catalog`);
  }
  const target = join(cacheDir, 'on-demand', onDemandDirName(sourceRoute));
  const covered = hasRoute(await readPageGraph(target), normalized);
  const key = target;
  const refresh = () => {
    let pending = inFlight.get(key);
    if (!pending) {
      pending = (async () => {
        await mkdir(join(cacheDir, 'on-demand'), { recursive: true });
        try {
          await crawlMaterialDocs({ cacheDir: target, routes: [sourceRoute], maxPages: null, minPageCount: 0, concurrency: 1 });
        } catch (error) {
          const cause = error instanceof Error ? error.message.split(/\r?\n/, 1)[0] : String(error).split(/\r?\n/, 1)[0];
          throw new Error(`Material 3 route ${normalized} could not be read: ${cause || 'targeted crawl failed'}`);
        }
        if (!hasRoute(await readPageGraph(target), normalized)) throw new Error(`Material 3 route ${normalized} could not be read: crawl returned no page for this route`);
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
