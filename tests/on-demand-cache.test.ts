import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ pages: new Map<string, string[]>(), fresh: true, crawl: vi.fn(), routeGraph: null as { routes: Array<{ route: string; aliases: string[]; tabs: Array<{ route: string }> }> } | null }));
vi.mock('../src/crawler.js', () => ({ crawlMaterialDocs: state.crawl, discoverSitemapDocPaths: vi.fn(async () => ['/components/buttons']) }));
vi.mock('../src/json-extraction/fetch-site-meta.js', () => ({ fetchSiteMeta: vi.fn(async () => ({ routes: [] })) }));
vi.mock('../src/cache.js', () => ({ cacheStatus: vi.fn(async () => ({ isFresh: state.fresh })) }));
vi.mock('../src/graph/graph-store.js', () => ({
  readRouteGraph: vi.fn(async () => state.routeGraph),
  readPageGraph: vi.fn(async (dir: string) => {
    const pages = state.pages.get(dir);
    return pages ? { pages: pages.map((route) => ({ route, provenance: { sourceRoute: null } })) } : null;
  }),
}));
import { onDemandCacheDirs, onDemandDirName, resolveRouteCacheDir, siteRoutes, sourceRouteFor } from '../src/on-demand-cache.js';

const CATALOG = ['/components', '/components/buttons', '/foundations/layout/understanding-layout', '/styles/color/roles'];

async function writeGraph(dir: string): Promise<void> {
  await mkdir(join(dir, 'graph'), { recursive: true });
  await writeFile(join(dir, 'graph', 'pages.json'), '{}');
}

describe('on-demand route cache', () => {
  let dir: string;
  beforeEach(async () => {
    state.pages.clear(); state.fresh = true; state.crawl.mockReset(); state.routeGraph = null;
    dir = await mkdtemp(join(tmpdir(), 'm3-demand-test-'));
    await writeFile(join(dir, 'site-routes.json'), JSON.stringify({ capturedAt: new Date().toISOString(), routes: CATALOG }));
    state.crawl.mockImplementation(async ({ cacheDir, routes }: { cacheDir: string; routes: string[] }) => {
      state.pages.set(cacheDir, [routes[0].includes('foundations') ? `${routes[0]}/overview` : `${routes[0]}/guidelines`]);
      await writeGraph(cacheDir);
    });
  });
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it('fetches one source on a miss and reuses it', async () => {
    const path = '/components/buttons/guidelines';
    expect(await resolveRouteCacheDir(dir, path)).toBe(await resolveRouteCacheDir(dir, path));
    expect(state.crawl).toHaveBeenCalledTimes(1);
  });
  it('uses a full cache without fetching', async () => {
    state.pages.set(dir, ['/components/buttons/guidelines']);
    expect(await resolveRouteCacheDir(dir, '/components/buttons/guidelines')).toBe(dir);
    expect(state.crawl).not.toHaveBeenCalled();
  });
  it('shares concurrent misses', async () => {
    const paths = await Promise.all(Array.from({ length: 3 }, () => resolveRouteCacheDir(dir, '/components/buttons/guidelines')));
    expect(new Set(paths).size).toBe(1);
    expect(state.crawl).toHaveBeenCalledTimes(1);
  });
  it('serves stale data while sharing a refresh', async () => {
    const target = join(dir, 'on-demand', 'components%2Fbuttons');
    state.pages.set(target, ['/components/buttons/guidelines']); state.fresh = false;
    let finish!: () => void;
    state.crawl.mockImplementation(() => new Promise<void>((resolve) => { finish = resolve; }));
    expect(await resolveRouteCacheDir(dir, '/components/buttons/guidelines')).toBe(target);
    expect(await resolveRouteCacheDir(dir, '/components/buttons/guidelines')).toBe(target);
    expect(state.crawl).toHaveBeenCalledTimes(1);
    finish();
  });
  it('fetches the parent route for a tab page', async () => {
    await resolveRouteCacheDir(dir, '/foundations/layout/understanding-layout/overview');
    expect(state.crawl).toHaveBeenCalledWith(expect.objectContaining({ routes: ['/foundations/layout/understanding-layout'] }));
  });
  it('fetches a page group when the catalog contains only its tab routes', async () => {
    await writeFile(join(dir, 'site-routes.json'), JSON.stringify({ capturedAt: new Date().toISOString(), routes: ['/foundations/layout/layout-overview/overview', '/foundations/layout/layout-overview/specs'] }));
    await resolveRouteCacheDir(dir, '/foundations/layout/layout-overview');
    expect(state.crawl).toHaveBeenCalledWith(expect.objectContaining({ routes: ['/foundations/layout/layout-overview'] }));
  });
  it('propagates an offline fetch failure for the read boundary to report', async () => {
    state.crawl.mockRejectedValue(new Error('offline'));
    await expect(resolveRouteCacheDir(dir, '/components/buttons/guidelines')).rejects.toThrow('Material 3 route /components/buttons/guidelines could not be read: offline');
  });
  it('rejects unknown routes before crawling', async () => {
    await expect(resolveRouteCacheDir(dir, '/missing')).rejects.toThrow('Material 3 route /missing could not be read: route is not in the published route catalog');
    expect(state.crawl).not.toHaveBeenCalled();
  });
  it('does not crawl a parent for a path that is neither the route nor its tab parent', async () => {
    await expect(resolveRouteCacheDir(dir, '/components/nosuch/specs')).rejects.toThrow('Material 3 route /components/nosuch/specs could not be read: route is not in the published route catalog');
    expect(state.crawl).not.toHaveBeenCalled();
  });
  it('reports the requested path when the fetched source has no matching page', async () => {
    state.crawl.mockImplementation(async () => undefined);
    await expect(resolveRouteCacheDir(dir, '/components/buttons/specs')).rejects.toThrow('Material 3 route /components/buttons/specs could not be read: crawl returned no page for this route');
  });
  it('keeps one flat directory per source route', async () => {
    expect(onDemandDirName('/components/buttons')).toBe('components%2Fbuttons');
    expect(onDemandDirName('/components')).toBe('components');
    expect(await resolveRouteCacheDir(dir, '/components/buttons/guidelines')).toBe(join(dir, 'on-demand', 'components%2Fbuttons'));
  });
  it('keeps earlier routes readable offline after fetching another route', async () => {
    const buttons = await resolveRouteCacheDir(dir, '/components/buttons/guidelines');
    state.crawl.mockRejectedValueOnce(new Error('offline'));
    await expect(resolveRouteCacheDir(dir, '/styles/color/roles')).rejects.toThrow('Material 3 route /styles/color/roles could not be read: offline');
    await expect(resolveRouteCacheDir(dir, '/components/nosuch/specs')).rejects.toThrow('could not be read');
    expect(await resolveRouteCacheDir(dir, '/components/buttons/guidelines')).toBe(buttons);
    expect(JSON.parse(await readFile(join(buttons, 'graph', 'pages.json'), 'utf8'))).toEqual({});
    expect(state.crawl).toHaveBeenCalledTimes(2);
    expect((await onDemandCacheDirs(dir))).toEqual([buttons]);
  });
  it('returns only fully promoted on-demand directories and skips bookkeeping entries', async () => {
    const onDemand = join(dir, 'on-demand');
    await writeGraph(join(onDemand, 'components%2Fbuttons'));
    await writeGraph(join(onDemand, 'styles%2Fcolor%2Froles.failed-staging'));
    await writeGraph(join(onDemand, 'styles%2Fcolor%2Froles.previous'));
    await writeGraph(join(onDemand, '.m3-docs-mcp-staging-abc'));
    await mkdir(join(onDemand, 'foundations%2Fempty'), { recursive: true });
    expect(await onDemandCacheDirs(dir)).toEqual([join(onDemand, 'components%2Fbuttons')]);
  });
  it('returns no directories when nothing was fetched', async () => {
    expect(await onDemandCacheDirs(dir)).toEqual([]);
  });
  it('serves a stale catalog and starts only one background refresh', async () => {
    await writeFile(join(dir, 'site-routes.json'), JSON.stringify({ capturedAt: '2000-01-01T00:00:00.000Z', routes: ['/components/buttons'] }));
    expect(await siteRoutes(dir, 1)).toEqual(['/components/buttons']);
    expect(await siteRoutes(dir, 1)).toEqual(['/components/buttons']);
    await vi.waitFor(async () => expect(JSON.parse(await readFile(join(dir, 'site-routes.json'), 'utf8')).capturedAt).not.toBe('2000-01-01T00:00:00.000Z'));
  });
  it('resolves moved addresses from an optional catalog map', async () => {
    await writeFile(join(dir, 'site-routes.json'), JSON.stringify({
      capturedAt: new Date().toISOString(), routes: ['/foundations/layout/layout-overview'],
      movedRoutes: { '/foundations/layout/understanding-layout': '/foundations/layout/layout-overview' },
    }));
    await expect(resolveRouteCacheDir(dir, '/foundations/layout/understanding-layout/overview'))
      .rejects.toThrow('Material 3 route /foundations/layout/understanding-layout/overview moved to /foundations/layout/layout-overview/overview');
  });
  it('resolves moved addresses from route graph aliases without site-routes.json', async () => {
    await rm(join(dir, 'site-routes.json'));
    state.routeGraph = { routes: [{ route: '/foundations/layout/layout-overview', aliases: ['/foundations/layout/understanding-layout'], tabs: [{ route: '/foundations/layout/layout-overview/overview' }] }] };
    await expect(resolveRouteCacheDir(dir, '/foundations/layout/understanding-layout/overview'))
      .rejects.toThrow('Material 3 route /foundations/layout/understanding-layout/overview moved to /foundations/layout/layout-overview/overview');
  });
  it('continues to read a catalog without moved-route metadata', async () => {
    await writeFile(join(dir, 'site-routes.json'), JSON.stringify({ capturedAt: new Date().toISOString(), routes: CATALOG }));
    expect(await siteRoutes(dir)).toEqual(CATALOG);
  });
});

describe('sourceRouteFor', () => {
  it('prefers the requested path, then its immediate parent', () => {
    expect(sourceRouteFor(CATALOG, '/components/buttons')).toBe('/components/buttons');
    expect(sourceRouteFor(CATALOG, '/components/buttons/guidelines')).toBe('/components/buttons');
  });
  it('returns undefined for anything else', () => {
    expect(sourceRouteFor(CATALOG, '/components/nosuch/specs')).toBeUndefined();
    expect(sourceRouteFor(CATALOG, '/')).toBeUndefined();
  });
});
