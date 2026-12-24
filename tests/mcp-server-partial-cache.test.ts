import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ZodTypeAny } from 'zod';

type ToolResult = { content: Array<{ type: 'text'; text: string }>; structuredContent?: Record<string, unknown> };
type ToolDefinition = { name: string; inputSchema: Record<string, ZodTypeAny>; outputSchema?: ZodTypeAny };

const ROOT = '/cache-root';
const ON_DEMAND = `${ROOT}/on-demand/components%2Fbuttons`;

const mocks = vi.hoisted(() => ({
  handlers: new Map<string, (args: Record<string, unknown>) => Promise<ToolResult>>(),
  definitions: [] as ToolDefinition[],
  storeStatus: vi.fn(async (_cacheDir: string, _maxAge?: number) => ({ hasCache: false, isFresh: false })),
  storeSearchDocs: vi.fn(async (_cacheDir: string, _query: string, _limit: number): Promise<unknown[]> => []),
  storeListComponents: vi.fn(async (_cacheDir: string): Promise<unknown[]> => []),
  storeGetComponentDocs: vi.fn(async (_cacheDir: string): Promise<unknown[]> => []),
  storeRefresh: vi.fn(async (_options: unknown): Promise<unknown> => ({ ok: true })),
  loadGraphToolContext: vi.fn(async (cacheDir: string) => ({ cacheDir })),
  searchStructuredDocs: vi.fn((context: { cacheDir: string }, query: string) => ({ available: false, message: 'unavailable', query, results: [] as unknown[], dir: context.cacheDir })),
  listRoutes: vi.fn((context: { cacheDir: string }, _input: unknown) => ({ available: false, message: 'unavailable', totalMatched: 0, returned: 0, truncated: false, routes: [] as unknown[], dir: context.cacheDir })),
  onDemandCacheDirs: vi.fn(async (_cacheDir: string): Promise<string[]> => []),
  siteRoutes: vi.fn(async (_cacheDir: string, _maxAge?: number): Promise<string[]> => []),
  resolveComponentCacheDir: vi.fn(async (cacheDir: string, _component: string): Promise<string> => cacheDir),
  resolveRouteCacheDir: vi.fn(async (cacheDir: string, _route: string): Promise<string> => cacheDir),
}));

vi.mock('@modelcontextprotocol/sdk/server/mcp.js', () => ({
  McpServer: class {
    registerTool(name: string, config: { inputSchema: Record<string, ZodTypeAny>; outputSchema?: ZodTypeAny }, handler: (args: Record<string, unknown>) => Promise<ToolResult>) {
      mocks.definitions.push({ name, ...config });
      mocks.handlers.set(name, handler);
    }
    async connect(_transport: unknown) {}
  },
}));
vi.mock('@modelcontextprotocol/sdk/server/stdio.js', () => ({ StdioServerTransport: class {} }));
vi.mock('../src/cache.js', () => ({ getDefaultCacheDir: () => ROOT }));
vi.mock('../src/store.js', () => ({
  MaterialDocsStore: class {
    constructor(readonly cacheDir: string) {}
    getStatus(maxAge?: number) { return mocks.storeStatus(this.cacheDir, maxAge); }
    searchDocs(query: string, limit: number) { return mocks.storeSearchDocs(this.cacheDir, query, limit); }
    listComponents() { return mocks.storeListComponents(this.cacheDir); }
    getComponentDocs() { return mocks.storeGetComponentDocs(this.cacheDir); }
    refresh(options: unknown) { return mocks.storeRefresh(options); }
  },
}));
vi.mock('../src/on-demand-cache.js', () => ({
  onDemandCacheDirs: mocks.onDemandCacheDirs,
  siteRoutes: mocks.siteRoutes,
  resolveComponentCacheDir: mocks.resolveComponentCacheDir,
  resolveRouteCacheDir: mocks.resolveRouteCacheDir,
}));
vi.mock('../src/mcp-tools/context.js', () => ({ loadGraphToolContext: mocks.loadGraphToolContext }));
vi.mock('../src/mcp-tools/search-structured-docs.js', () => ({ searchStructuredDocs: mocks.searchStructuredDocs }));
vi.mock('../src/mcp-tools/list-routes.js', () => ({ listRoutes: mocks.listRoutes }));

const { serveMcp } = await import('../src/mcp-server.js');

async function call(name: string, args: Record<string, unknown> = {}): Promise<Record<string, unknown>> {
  const handler = mocks.handlers.get(name);
  expect(handler).toBeDefined();
  const schema = mocks.definitions.find((tool) => tool.name === name)!.inputSchema;
  const parsed = Object.fromEntries(Object.entries(schema).map(([key, value]) => [key, value.parse(args[key])]));
  const result = await handler!(parsed);
  return JSON.parse(result.content[0]!.text) as Record<string, unknown>;
}

function outputSchemaFor(name: string): ZodTypeAny {
  const schema = mocks.definitions.find((tool) => tool.name === name)?.outputSchema;
  expect(schema).toBeDefined();
  return schema!;
}

const SEARCH_HIT = { kind: 'page', route: '/components/buttons/guidelines', title: 'Buttons guidelines', excerpt: 'Use buttons', score: 1 };

beforeEach(async () => {
  mocks.handlers.clear();
  mocks.definitions.length = 0;
  mocks.storeStatus.mockReset().mockImplementation(async () => ({ hasCache: false, isFresh: false }));
  mocks.storeSearchDocs.mockReset().mockResolvedValue([]);
  mocks.storeListComponents.mockReset().mockResolvedValue([]);
  mocks.storeGetComponentDocs.mockReset().mockResolvedValue([]);
  mocks.onDemandCacheDirs.mockReset().mockResolvedValue([]);
  mocks.siteRoutes.mockReset().mockResolvedValue([]);
  mocks.resolveComponentCacheDir.mockReset().mockImplementation(async (cacheDir: string) => cacheDir);
  mocks.resolveRouteCacheDir.mockReset().mockImplementation(async (cacheDir: string) => cacheDir);
  mocks.loadGraphToolContext.mockClear();
  mocks.storeRefresh.mockReset().mockResolvedValue({ ok: true });
  mocks.searchStructuredDocs.mockReset().mockImplementation((context, query) => ({ available: false, message: 'unavailable', query, results: [], dir: context.cacheDir }) as never);
  mocks.listRoutes.mockReset().mockImplementation((context) => ({ available: false, message: 'unavailable', totalMatched: 0, returned: 0, truncated: false, routes: [], dir: context.cacheDir }) as never);
  await serveMcp({ cacheDir: ROOT, maxAgeHours: 24 });
});

describe('search_structured_docs on a partial cache', () => {
  it('answers from on-demand pages plus matching catalog routes and says the result is partial', async () => {
    mocks.onDemandCacheDirs.mockResolvedValue([ON_DEMAND]);
    mocks.siteRoutes.mockResolvedValue(['/components/buttons', '/styles/color/roles']);
    mocks.searchStructuredDocs.mockImplementation((context, query) => context.cacheDir === ON_DEMAND
      ? { available: true, message: null, query, results: [SEARCH_HIT] } as never
      : { available: false, message: 'unavailable', query, results: [] } as never);

    const payload = await call('search_structured_docs', { query: 'buttons', limit: 20 });

    expect(payload).toMatchObject({ available: true, partial: true, query: 'buttons' });
    expect(payload.results).toEqual([
      SEARCH_HIT,
      { kind: 'route', route: '/components/buttons', title: '/components/buttons', excerpt: '/components/buttons' },
    ]);
  });

  it('removes duplicate matches and applies the limit', async () => {
    mocks.onDemandCacheDirs.mockResolvedValue([ON_DEMAND, `${ROOT}/on-demand/other`]);
    mocks.searchStructuredDocs.mockImplementation((_context, query) => ({ available: true, message: null, query, results: [SEARCH_HIT] }) as never);

    const payload = await call('search_structured_docs', { query: 'buttons', limit: 1 });

    expect(payload.results).toEqual([SEARCH_HIT]);
  });

  it('reports available:false with a message when nothing is cached and the catalog cannot be read', async () => {
    mocks.siteRoutes.mockRejectedValue(new Error('offline'));

    const payload = await call('search_structured_docs', { query: 'buttons' });

    expect(payload).toEqual({ available: false, message: 'offline' });
    expect(outputSchemaFor('search_structured_docs').safeParse(payload).success).toBe(true);
  });
});

describe('list_routes on a partial cache', () => {
  it('lists on-demand routes and filtered catalog routes', async () => {
    mocks.onDemandCacheDirs.mockResolvedValue([ON_DEMAND]);
    mocks.listRoutes.mockImplementation((context) => context.cacheDir === ON_DEMAND
      ? { available: true, message: null, totalMatched: 1, returned: 1, truncated: false, routes: [{ route: '/components/buttons/guidelines' }] } as never
      : { available: false, message: 'unavailable', totalMatched: 0, returned: 0, truncated: false, routes: [] } as never);
    mocks.siteRoutes.mockResolvedValue(['/components/buttons', '/styles/color/roles']);

    const payload = await call('list_routes', { limit: 100 });

    expect(payload).toMatchObject({ available: true, partial: true, totalMatched: 3, returned: 3, truncated: false });
    expect((payload.routes as Array<{ route: string }>).map((entry) => entry.route)).toEqual([
      '/components/buttons/guidelines', '/components/buttons', '/styles/color/roles',
    ]);
  });

  it('filters catalog routes by search text and section and truncates to the limit', async () => {
    mocks.siteRoutes.mockResolvedValue(['/components/buttons', '/styles/color/roles', '/styles/typography/roles']);

    const bySearch = await call('list_routes', { search: 'color', limit: 100 });
    expect((bySearch.routes as Array<{ route: string }>).map((entry) => entry.route)).toEqual(['/styles/color/roles']);

    const bySection = await call('list_routes', { section: 'styles', limit: 1 });
    expect(bySection).toMatchObject({ totalMatched: 2, returned: 1, truncated: true });
  });

  it('reports available:false with a message and a schema-valid status when nothing is cached', async () => {
    mocks.siteRoutes.mockRejectedValue(new Error('offline'));

    const payload = await call('list_routes', {});

    expect(payload).toEqual({ available: false, message: 'offline' });
    expect(outputSchemaFor('list_routes').safeParse(payload).success).toBe(true);
  });
});

describe('legacy search and list tools on a partial cache', () => {
  it('search_material_docs answers from on-demand Markdown and catalog titles', async () => {
    mocks.onDemandCacheDirs.mockResolvedValue([ON_DEMAND]);
    mocks.siteRoutes.mockResolvedValue(['/components/buttons']);
    mocks.storeSearchDocs.mockResolvedValue([{ title: 'Buttons', path: 'components/buttons/guidelines.md', url: 'https://m3.material.io/components/buttons/guidelines', section: 'components', headings: [], excerpt: 'Use buttons', score: 2 }]);

    const payload = await call('search_material_docs', { query: 'buttons', limit: 10 });

    expect(payload).toMatchObject({ available: true, partial: true });
    expect((payload.results as Array<{ route: string }>).map((entry) => entry.route)).toEqual(['/components/buttons/guidelines', '/components/buttons']);
  });

  it('search_material_docs reports available:false with a message when nothing is cached', async () => {
    mocks.siteRoutes.mockRejectedValue(new Error('offline'));

    const payload = await call('search_material_docs', { query: 'buttons' });

    expect(payload).toEqual({ available: false, message: 'offline' });
  });

  it('list_material_components lists cached and catalog components', async () => {
    mocks.onDemandCacheDirs.mockResolvedValue([ON_DEMAND]);
    mocks.storeListComponents.mockResolvedValue([{ component: 'switch', section: 'components', path: 'components/switch/' }]);
    mocks.siteRoutes.mockResolvedValue(['/components/buttons', '/styles/color/roles', '/components']);

    const payload = await call('list_material_components');

    expect(payload).toMatchObject({ available: true, partial: true });
    expect((payload.components as Array<{ component: string }>).map((entry) => entry.component)).toEqual(['switch', 'buttons']);
  });

  it('list_material_components reports unavailable when neither cached components nor catalog exist', async () => {
    mocks.siteRoutes.mockResolvedValue([]);

    const payload = await call('list_material_components');

    expect(payload).toMatchObject({ available: false, components: [] });
  });
});

describe('read tools report offline and unknown routes as a normal status', () => {
  it('get_page returns available:false when the route cannot be fetched', async () => {
    mocks.resolveRouteCacheDir.mockRejectedValue(new Error('Unknown Material 3 route: /components/nosuch/specs'));

    const payload = await call('get_page', { route: '/components/nosuch/specs' });

    expect(payload).toEqual({ available: false, message: 'Unknown Material 3 route: /components/nosuch/specs' });
  });

  it('get_component_docs returns available:false when the component cannot be resolved', async () => {
    mocks.resolveComponentCacheDir.mockRejectedValue(new Error('Unknown Material 3 component: nosuch'));

    const payload = await call('get_component_docs', { componentName: 'nosuch' });

    expect(payload).toEqual({ available: false, message: 'Unknown Material 3 component: nosuch' });
  });

  it.each(['get_component_overview', 'get_component_tokens', 'get_component_tabs', 'get_component_resources'])('%s returns available:false when the component cannot be resolved', async (name) => {
    mocks.resolveComponentCacheDir.mockRejectedValue(new Error('offline'));

    const payload = await call(name, { componentName: 'buttons' });

    expect(payload).toEqual({ available: false, message: 'offline' });
    expect(outputSchemaFor(name).safeParse(payload).success).toBe(true);
  });

  it('get_page without a route asks for one and reports found:false', async () => {
    const payload = await call('get_page', {});

    expect(payload).toEqual({ available: true, message: 'Provide route, path, or pathOrUrl.', found: false, view: 'structured', route: '/' });
    expect(mocks.resolveRouteCacheDir).not.toHaveBeenCalled();
  });

  it('get_page strips the origin, leading slash and query before resolving the route', async () => {
    await call('get_page', { pathOrUrl: 'https://m3.material.io/components/buttons/guidelines?x=1' });

    expect(mocks.resolveRouteCacheDir).toHaveBeenCalledWith(ROOT, 'components/buttons/guidelines', 25_000, 24);
  });

  it('refresh_material_docs passes explicit defaults that never promote partial or forced runs', async () => {
    await call('refresh_material_docs', {});

    expect(mocks.storeRefresh).toHaveBeenCalledWith({ maxPages: undefined, maxPagesExplicit: false, concurrency: 1, promotePartial: false, force: false });
  });
});

describe('partial-cache queries use exact graph inputs and catalog fallbacks', () => {
  it('search_structured_docs loads only the graph parts it needs for each on-demand directory', async () => {
    mocks.onDemandCacheDirs.mockResolvedValue([ON_DEMAND]);
    mocks.siteRoutes.mockResolvedValue([]);

    await call('search_structured_docs', { query: 'buttons' });

    expect(mocks.loadGraphToolContext).toHaveBeenCalledWith(ON_DEMAND, ['route', 'page', 'resource', 'token', 'section']);
  });

  it('search_structured_docs matches every query word against catalog routes', async () => {
    mocks.onDemandCacheDirs.mockResolvedValue([]);
    mocks.siteRoutes.mockResolvedValue(['/components/buttons', '/components/button-groups', '/styles/color/roles']);

    const payload = await call('search_structured_docs', { query: 'Button groups' });

    expect(payload.results).toEqual([{ kind: 'route', route: '/components/button-groups', title: '/components/button-groups', excerpt: '/components/button-groups' }]);
  });

  it('list_routes loads only the route, page and index graph parts for each on-demand directory', async () => {
    mocks.onDemandCacheDirs.mockResolvedValue([ON_DEMAND]);
    mocks.siteRoutes.mockResolvedValue([]);

    await call('list_routes', {});

    expect(mocks.loadGraphToolContext).toHaveBeenCalledWith(ON_DEMAND, ['route', 'page', 'index']);
  });

  it('list_routes filters catalog routes by section prefix case-insensitively', async () => {
    mocks.siteRoutes.mockResolvedValue(['/components/buttons', '/styles/color/roles']);

    const payload = await call('list_routes', { section: 'COMPONENTS' });

    expect((payload.routes as Array<{ route: string }>).map((entry) => entry.route)).toEqual(['/components/buttons']);
  });

  it('search_material_docs answers from catalog titles alone when no on-demand directory exists', async () => {
    mocks.siteRoutes.mockResolvedValue(['/components/buttons']);

    const payload = await call('search_material_docs', { query: 'buttons' });

    expect(payload).toMatchObject({ available: true, partial: true });
    expect(payload.results).toEqual([expect.objectContaining({ route: '/components/buttons', path: 'components/buttons', sourceUrl: 'https://m3.material.io/components/buttons', section: 'components', score: 0 })]);
  });

  it('search_material_docs reports available:false with an empty result list when nothing matches anywhere', async () => {
    const payload = await call('search_material_docs', { query: 'buttons' });

    expect(payload).toMatchObject({ available: false, results: [] });
    expect(payload.message).toContain('not available');
  });

  it('list_material_components reports catalog components with their section and path', async () => {
    mocks.siteRoutes.mockResolvedValue(['/components/buttons']);

    const payload = await call('list_material_components');

    expect(payload.components).toEqual([{ component: 'buttons', section: 'components', path: 'components/buttons/' }]);
  });

  it('search_structured_docs and list_routes report available:false when their on-demand reads fail', async () => {
    mocks.onDemandCacheDirs.mockRejectedValue(new Error('disk gone'));

    expect(await call('search_structured_docs', { query: 'buttons' })).toEqual({ available: false, message: 'disk gone' });
    expect(await call('list_routes', {})).toEqual({ available: false, message: 'disk gone' });
  });
});
