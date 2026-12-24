import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ pages: new Map<string, string[]>(), fresh: true, crawl: vi.fn() }));
vi.mock('../src/crawler.js', () => ({ crawlMaterialDocs: state.crawl, discoverSitemapDocPaths: vi.fn(async () => ['/components/buttons']) }));
vi.mock('../src/json-extraction/fetch-site-meta.js', () => ({ fetchSiteMeta: vi.fn(async () => ({ routes: [] })) }));
vi.mock('../src/cache.js', () => ({ cacheStatus: vi.fn(async () => ({ isFresh: state.fresh })) }));
vi.mock('../src/graph/graph-store.js', () => ({
  readRouteGraph: vi.fn(async () => null),
  readPageGraph: vi.fn(async (dir: string) => {
    const pages = state.pages.get(dir);
    return pages ? { pages: pages.map((route) => ({ route, provenance: { sourceRoute: null } })) } : null;
  }),
}));
import { onDemandCacheDirs, resolveRouteCacheDir, siteRoutes } from '../src/on-demand-cache.js';

describe('on-demand route cache', () => {
  let dir: string;
  beforeEach(async () => {
    state.pages.clear(); state.fresh = true; state.crawl.mockReset();
    dir = await mkdtemp(join(tmpdir(), 'm3-demand-test-'));
    await writeFile(join(dir, 'site-routes.json'), JSON.stringify({ capturedAt: new Date().toISOString(), routes: ['/components', '/components/buttons', '/foundations/layout/understanding-layout'] }));
    state.crawl.mockImplementation(async ({ cacheDir, routes }: { cacheDir: string; routes: string[] }) => {
      state.pages.set(cacheDir, [routes[0].includes('foundations') ? `${routes[0]}/overview` : `${routes[0]}/guidelines`]);
    });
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
    const target = join(dir, 'on-demand/components/buttons');
    state.pages.set(target, ['/components/buttons/guidelines']); state.fresh = false;
    let finish!: () => void;
    state.crawl.mockImplementation(() => new Promise<void>((resolve) => { finish = resolve; }));
    expect(await resolveRouteCacheDir(dir, '/components/buttons/guidelines')).toBe(target);
    expect(await resolveRouteCacheDir(dir, '/components/buttons/guidelines')).toBe(target);
    expect(state.crawl).toHaveBeenCalledTimes(1);
    finish();
  });
  it('selects the longest source prefix for a deep non-component route', async () => {
    await resolveRouteCacheDir(dir, '/foundations/layout/understanding-layout/overview');
    expect(state.crawl).toHaveBeenCalledWith(expect.objectContaining({ routes: ['/foundations/layout/understanding-layout'] }));
  });
  it('propagates an offline fetch failure for the read boundary to report', async () => {
    state.crawl.mockRejectedValue(new Error('offline'));
    await expect(resolveRouteCacheDir(dir, '/components/buttons/guidelines')).rejects.toThrow('offline');
  });
  it('rejects unknown routes before crawling', async () => {
    await expect(resolveRouteCacheDir(dir, '/missing')).rejects.toThrow('Unknown Material 3 route');
    expect(state.crawl).not.toHaveBeenCalled();
  });
  it('reports the requested unknown path when a known prefix fetch has no matching page', async () => {
    await expect(resolveRouteCacheDir(dir, '/components/nosuch/specs')).rejects.toThrow('Unknown Material 3 route: /components/nosuch/specs');
  });
  it('returns all ordinary on-demand cache directories', async () => {
    await mkdir(join(dir, 'on-demand', 'components', 'buttons'), { recursive: true });
    await mkdir(join(dir, 'on-demand', 'styles', 'color'), { recursive: true });
    await mkdir(join(dir, 'on-demand', 'components', 'buttons', 'graph'), { recursive: true });
    await mkdir(join(dir, 'on-demand', 'styles', 'color', 'graph'), { recursive: true });
    await writeFile(join(dir, 'on-demand', 'components', 'buttons', 'graph', 'pages.json'), '{}');
    await writeFile(join(dir, 'on-demand', 'styles', 'color', 'graph', 'pages.json'), '{}');
    expect(await onDemandCacheDirs(dir)).toEqual(expect.arrayContaining([join(dir, 'on-demand', 'components', 'buttons'), join(dir, 'on-demand', 'styles', 'color')]));
  });
  it('serves a stale catalog and starts only one background refresh', async () => {
    await writeFile(join(dir, 'site-routes.json'), JSON.stringify({ capturedAt: '2000-01-01T00:00:00.000Z', routes: ['/components/buttons'] }));
    expect(await siteRoutes(dir, 1)).toEqual(['/components/buttons']);
    expect(await siteRoutes(dir, 1)).toEqual(['/components/buttons']);
    await vi.waitFor(async () => expect(JSON.parse(await readFile(join(dir, 'site-routes.json'), 'utf8')).capturedAt).not.toBe('2000-01-01T00:00:00.000Z'));
  });
});
