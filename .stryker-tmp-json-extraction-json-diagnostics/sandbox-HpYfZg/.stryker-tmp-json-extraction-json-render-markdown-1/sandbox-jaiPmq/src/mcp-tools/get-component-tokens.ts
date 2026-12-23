// @ts-nocheck
// 
import type { TokenTableNode } from '../graph/graph-types.js';
import { routeBelongsToComponent } from './component-routes.js';
import type { GraphToolContext } from './context.js';

export const COMPONENT_TOKEN_RESPONSE_MAX_BYTES = 40_000;
export type GetComponentTokensOptions = { table?: string; tokenSet?: string; tokenNameContains?: string; offset?: number };
type CompactToken = { tokenName: string; systemAliases: string[]; values: Array<{ role: string; value: string | null; resolved: boolean }> };
type TableSummary = { resourceId: string; resourceName: string | null; tokenSets: Array<{ tokenSetName: string; displayName: string; rowCount: number }>; rowCount: number; unresolvedTokenCount: number };
export type GetComponentTokensResult = {
  available: boolean; message: string | null; component: string; found: boolean;
  tables: TableSummary[]; rows: Array<{ table: string; tokenSet: string; token: CompactToken }>;
  truncated: boolean; matchingRowCount: number; offset: number; nextOffset: number | null;
};

/** Returns bounded token rows while retaining table/set counts so callers can page by filters. */
export function getComponentTokens(context: GraphToolContext, componentName: string, options: GetComponentTokensOptions = {}): GetComponentTokensResult {
  const offset = Math.max(0, Math.floor(options.offset ?? 0));
  if (!context.tokenTableGraph) return { available: false, message: 'Material 3 documentation graph (graph/token-tables.json) is not available yet. Run refresh_material_docs, then retry.', component: componentName, found: false, tables: [], rows: [], truncated: false, matchingRowCount: 0, offset, nextOffset: null };
  const matched = context.tokenTableGraph.tokenTables.filter((t) => t.routes.some((r) => routeBelongsToComponent(r, componentName)));
  if (matched.length === 0) return { available: true, message: `No token tables found for component: ${componentName}`, component: componentName, found: false, tables: [], rows: [], truncated: false, matchingRowCount: 0, offset, nextOffset: null };
  const tables: TableSummary[] = matched.map((t) => ({ resourceId: t.resourceId, resourceName: t.resourceName,
    tokenSets: t.tokenSets.map((s) => ({ tokenSetName: s.tokenSetName, displayName: s.displayName, rowCount: s.tokens.length })),
    rowCount: t.tokenSets.reduce((n, s) => n + s.tokens.length, 0), unresolvedTokenCount: t.unresolvedTokenCount }));
  const candidates = matched.flatMap((t) => t.tokenSets.filter((s) =>
    (!options.table || t.resourceId === options.table || t.resourceName === options.table) &&
    (!options.tokenSet || s.tokenSetName === options.tokenSet || s.displayName === options.tokenSet)
  ).flatMap((s) => s.tokens.filter((token) => !options.tokenNameContains || token.tokenName.toLowerCase().includes(options.tokenNameContains.toLowerCase()))
    .map((token) => ({ table: t.resourceName ?? t.resourceId, tokenSet: s.displayName, token: { tokenName: token.tokenName, systemAliases: token.aliases, values: token.values.map(({ role, value, resolved }) => ({ role, value, resolved })) } }))));
  const pageCandidates = candidates.slice(offset);
  const rows: GetComponentTokensResult['rows'] = [];
  let truncated = false;
  for (const row of pageCandidates) {
    rows.push(row);
    const size = Buffer.byteLength(JSON.stringify({ available: true, message: null, component: componentName, found: true, tables, rows, truncated: false, matchingRowCount: candidates.length }));
    // Leave room for the final explanatory message and truncation metadata.
    if (size > COMPONENT_TOKEN_RESPONSE_MAX_BYTES - 512) {
      if (rows.length > 1) rows.pop();
      truncated = true;
      break;
    }
  }
  const filtered = Boolean(options.table || options.tokenSet || options.tokenNameContains);
  const nextOffset = offset + rows.length < candidates.length ? offset + rows.length : null;
  const message = truncated ? `Response limited to ${rows.length} rows to stay within 40 KB. ${candidates.length - (offset + rows.length)} matching rows remain; request offset ${nextOffset} to continue.`
    : candidates.length === 0 && filtered ? 'No token rows match these filters. Use the table and tokenSet values in tables to refine the request.'
      : !filtered && candidates.length > rows.length ? 'Use table, tokenSet, or tokenNameContains to request additional rows.' : null;
  return { available: true, message, component: componentName, found: true, tables, rows, truncated: nextOffset !== null, matchingRowCount: candidates.length, offset, nextOffset };
}
