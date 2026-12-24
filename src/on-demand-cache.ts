import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { crawlMaterialDocs } from './crawler.js';
import { cacheStatus } from './cache.js';
import { readPageGraph, readRouteGraph } from './graph/graph-store.js';

const inFlight = new Map<string, Promise<string>>();

/** Select a cache containing a route, fetching only that source route when necessary. */
export async function resolveRouteCacheDir(cacheDir: string, route: string, timeoutMs = 25_000): Promise<string> {
  const normalized = `/${route.replace(/^\/+|\/+$/g, '')}`;
  const fullGraph = await readRouteGraph(cacheDir);
  const fullPages = await readPageGraph(cacheDir);
  const isCovered = (pages: typeof fullPages) => pages?.pages.some((page) => page.route === normalized || page.route.startsWith(`${normalized}/`)) ?? false;
  if (fullGraph && isCovered(fullPages)) return cacheDir;
  const sourceRoute = fullGraph?.routes
    .map((entry) => entry.route)
    .filter((candidate) => normalized === candidate || normalized.startsWith(`${candidate}/`))
    .sort((a, b) => b.length - a.length)[0] ?? normalized;
  const slug = sourceRoute.replace(/^\/+|\/+$/g, '');
  const target = join(cacheDir, 'on-demand', slug);
  const graph = await readRouteGraph(target);
  const pages = await readPageGraph(target);
  if (graph && isCovered(pages)) {
    const status = await cacheStatus(target);
    if (!status.isFresh) void refreshRoute(cacheDir, target, sourceRoute);
    return target;
  }
  const key = `${cacheDir}:${slug}`;
  let pending = inFlight.get(key);
  if (!pending) {
    pending = (async () => {
      await mkdir(join(cacheDir, 'on-demand'), { recursive: true });
      await crawlMaterialDocs({ cacheDir: target, routes: [sourceRoute], maxPages: null, minPageCount: 0, concurrency: 1 });
      return target;
    })().finally(() => inFlight.delete(key));
    inFlight.set(key, pending);
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([pending, new Promise<string>((_, reject) => { timer = setTimeout(() => reject(new Error(`Timed out fetching Material 3 route ${normalized} after ${timeoutMs}ms`)), timeoutMs); })]);
  } finally { if (timer) clearTimeout(timer); }
}

async function refreshRoute(cacheDir: string, target: string, route: string): Promise<void> {
  const key = `${cacheDir}:${route}`;
  if (inFlight.has(key)) return;
  const refresh = crawlMaterialDocs({ cacheDir: target, routes: [route], maxPages: null, minPageCount: 0, concurrency: 1 })
    .then(() => target).finally(() => inFlight.delete(key));
  inFlight.set(key, refresh);
  await refresh.catch(() => undefined);
}

