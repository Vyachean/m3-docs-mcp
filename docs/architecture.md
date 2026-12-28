# Architecture and cache internals

Internal reference for people changing the server. For installation and usage, see the [README](../README.md). Agent rules for this repository are in [AGENTS.md](../AGENTS.md).

## Cache schema v2: raw snapshot, structured graph, and derived Markdown

The cache directory now has three layers, written in this order during a crawl:

1. **Raw snapshot (`raw/**`)** — byte-for-byte/text-for-text captures of what was fetched from the
   live site, persisted as artifact records (`src/raw-artifacts/`). Artifact kinds: `site-shell`,
   `site-meta`, `angular-bundle`, `sitemap`, `page-data`, `carbon-content`, `dsdb-resource`, and
   `network-capture` (browser oracle captures). Each artifact record stores `id`, `kind`,
   `sourceUrl`, `localPath` (relative to the cache dir, e.g.
   `raw/page-data/<collectionId>/<documentId>.json`), `httpStatus`, `contentType`, a SHA-256
   `sha256` of the persisted bytes, `fetchedAt`, the `sourceRoute` it served, `sourceMethod`
   (`static-plan` / `browser-capture` / `manual-required-route`), and any `error`/`diagnostics`.
   All artifact records are indexed in `raw/artifact-index.json` (a flat JSON array of artifact
   records). This is the provenance layer everything else is built from.
2. **Structured documentation graph (`graph/*.json`)** — built from the raw snapshot by
   `src/graph/build-graph.ts`, validated with zod, never hand-cast:
   - `graph/routes.json` — one `RouteNode` per discovered route: canonical route, aliases, title,
     section, tabs, route origin(s) (`site_meta`, `bundle`, `sitemap`, `nav_drawer`, etc.), source
     artifacts, expected/generated output paths, and a `RouteCoverageInfo` (status, reasons,
     `originalStatus` before any shared-alias-group reconciliation, `sharedCoverageGroup`). Coverage
     status is one of `covered`, `partial`, `failed`, `skipped`, `unresolved`, `nonContent`,
     `policySkipped`, `aliasOnly`, `ambiguous`, `stale`. Each `tabs[]` entry carries a real
     `matchedSectionId`/`matchReason` (`slug` / `label` / `position` / `unmatched`) backfilled from
     the same tab/section match decision made at crawl time (`matchTabToSection`), not a hardcoded
     placeholder — `get_route` on a tab route (e.g. `/components/switch/specs`) explains it as a
     virtual/tab route backed by its parent source route's artifacts.
   - `graph/pages.json` — one `PageNode` per page: headings, `sections` (with `chunkIds`), `chunks`
     (typed `text` / `image` / `video` / `resource` / `unsupported`, each `resource` chunk carrying
     a real `resourceId` that resolves in `graph/resources.json`), real `resourceIds`/`tokenTableIds`
     cross-references (not empty placeholders — see `src/graph/resource-identity.ts`, the shared
     id scheme `page-graph.ts`/`resource-graph.ts` both use), and provenance (source artifacts,
     source/canonical/virtual route). Tab pages (e.g. `/components/switch/specs`) carry a
     `tabs[0].sectionIndex` pointing at the matched section in the shared decoded content page.
   - `graph/resources.json` — one `ResourceNode` per referenced resource (token table, status
     table, image, video, or unknown): resolution `status` (`resolved`/`unresolved`), the routes,
     `pageIds`, and chunks that reference it, and an `unresolvedReason` when applicable.
   - `graph/token-tables.json` — one `TokenTableNode` per token-table resource: real token sets,
     token names, display names, alias chains, and resolved/unresolved values per role (`light`,
     `dark`, `light-high-contrast`, `dark-high-contrast`).
   - `graph/sections.json` — a flat per-section projection of `graph/pages.json` (one entry per
     heading/section across all pages), useful for section-level lookups without walking page chunks.
   - `graph/provenance.json` — maps each `route:`/`page:`/`resource:` subject to the raw artifact
     ids it was built from, so any graph fact can be traced back to the exact raw capture.
3. **Markdown (`pages/**/*.md`, `index.json`)** — now a *derived* output, rebuilt from the route
   graph + page graph + raw snapshot by `src/rendered/markdown-renderer.ts`'s
   `rebuildMarkdownFromRaw`, which re-invokes the same `extractContentPageToMaterialPage` renderer
   the live crawl uses, but fed with page-data/carbon-content/dsdb-resource JSON read back from
   `raw/**` — no network access, no Playwright. This proves Markdown can be regenerated from the
   raw snapshot alone, **including tab-split virtual pages**: when a source route's `PageGraph`
   group contains more than one tabbed page (e.g. `/components/switch/{overview,specs}`,
   `/components/buttons/{overview,specs}`, `/components/lists/{overview,specs}`), the rebuild
   renders one Markdown page per tab from the single shared raw artifact, using each
   `PageTabRef.sectionIndex` to pick the matched section — the same mechanism the live crawler's
   tab-splitting loop uses, just driven from the graph instead of a live bundle lookup. Routes that
   were only ever extracted via DOM/browser fallback (no persisted page-data/carbon-content
   artifact) are skipped during a from-raw rebuild and reported as `renderedMarkdownPath: null`
   rather than silently dropped. **`index.json`/`pages/**` remain the primary compatibility
   surface**: `MaterialDocsStore` (`src/store.ts`) and all seven original Markdown-oriented MCP
   tools read only from this layer, unchanged.

`manifest.json` (cache schema v2, `schemaVersion: 2`) is the small top-level entry point describing
what exists: `generatedAt`, `baseUrl`, `carbonVersion`, `siteMetaHash`, `angularBundleHash`,
`sitemapHash`, `counts` (`rawArtifacts`, `routes`, `pages`, `markdownPages`, `dsdbResources`,
`tokenTables`), and a `health` summary (`rawSnapshot`, `graph`, `markdown`, `coverage`, each one of
`unverified` / `verified` / `partial` / `degraded` / `failed`). The six counts describe the final
persisted snapshot after artifact de-duplication and graph reconciliation: `rawArtifacts` and
`dsdbResources` come from `raw/artifact-index.json`, `routes` from `graph/routes.json`, `pages` from
`graph/pages.json`, `markdownPages` from `index.json`, and `tokenTables` from
`graph/token-tables.json`. Crawl-time persistence attempts/reference occurrences remain diagnostics;
they are not alternate manifest count semantics. The manifest sits alongside, not instead of,
`index.json`.

A renderer diagnostics report (`diagnostics/renderer-report.json`) records, per route, unsupported
chunk types, unresolved resources/token/status tables, section/heading coverage, and whether the
route is one of the fixed required routes (see below) — any error-severity finding on a required
route is surfaced in `requiredRouteFailures`.

## Browser oracle (validation only, not the crawler)

The browser oracle (`src/browser-oracle/`) is a Playwright-driven *validation* layer, not a primary
crawl path. It loads a fixed set of 8 required routes in a real browser, captures network JSON and
a DOM text snapshot, and compares that capture against the persisted raw snapshot
(`raw/artifact-index.json`) and documentation graph (`graph/*.json`) to catch resources or headings
the deterministic direct-JSON crawl silently missed. The 8 required routes
(`REQUIRED_BROWSER_ORACLE_ROUTES`, also used by the renderer report as `REQUIRED_RENDERER_ROUTES`):

```
/components/switch/overview
/components/switch/specs
/components/buttons/overview
/components/buttons/specs
/components/lists/overview
/components/lists/specs
/styles/color/roles
/foundations/design-tokens/overview
```

The browser oracle compares, per route, captured network resources against `raw/artifact-index.json`
(flagging any with no match), captured DOM headings against `graph/pages.json` (flagging any
missing), and captured visible token/status table labels against `graph/token-tables.json`
(flagging any unresolved). Its capture report is persisted as a `network-capture` raw artifact at
`raw/network/required-routes.capture.json`; the comparison result is written to
`diagnostics/browser-oracle-comparison.json`.

`validateBrowserOracle`'s `strict` option controls what a capture failure (no Chromium binary, no
network) means: **`strict: true` (the default, and what `verify:cache:full` uses) fails the stage**
— browser oracle is a required validation oracle in full mode, not an optional cross-check, so "we
couldn't check" must not be reported as a pass. **`strict: false`** (smoke mode, or explicitly
passing `skipBrowserOracle`) reports a `passed: true, details.skipped: true` result instead — clearly
labeled as skipped, never confused with a genuine pass. `verify:cache:full` explicitly skipping the
browser oracle (`--skip-browser-oracle`) is itself treated as a stage failure in full mode, for the
same reason.

## The `verify:cache:full` / `verify:cache:smoke` pipeline

`npm run verify:cache:full` (and the lighter `npm run verify:cache:smoke`) run
the CLI's `update` command into an isolated temporary cache directory with `--promote-partial`
(so the verify run's first-ever crawl actually promotes instead of being skipped by the
first-cache partial-promotion safeguard), then run a strict superset of 8 ordered validation stages
(`src/validation/run-full-verification.ts`) against the resulting cache:

1. **raw-snapshot** (`validate-raw-snapshot.ts`) — site shell / site_meta / Angular bundle /
   carbon version present and hashed.
2. **route-graph** (`validate-route-graph.ts`) — no missing artifacts, no ambiguous/unresolved
   required routes (full mode only for the fixed-required-route check).
3. **browser-oracle** (`validate-browser-oracle.ts`) — live Playwright capture vs. raw
   snapshot/graph; **strict in full mode** (a capture failure fails this stage, not a skipped pass —
   see "Browser oracle" above).
4. **structured-graph** (`validate-structured-graph.ts`) — no unresolved required DSDB/token/status
   resources, no unknown chunk types (full mode only for the fixed-required-route check).
5. **rendered-output** (`validate-rendered-output.ts`) — renderer report's `requiredRouteFailures`
   empty, no unresolved token placeholders, required generated pages present on disk.
6. **search-index** (`validate-search-index.ts`) — `MaterialDocsStore.searchDocs` smoke proxy, plus
   a `search_structured_docs` structured-search check against the documentation graph.
7. **coverage-summary** (`validate-coverage-summary.ts`) — `coverageHealth` plus zero
   problematic/unresolved/failed route counts.
8. **manifest-consistency** (`validate-manifest-consistency.ts`) — all six `manifest.counts` values
   match their canonical persisted artifact-index/graph/index owners.

`verify:cache:smoke` runs the same 8 stages with a small `--max-pages` budget, skips the
fixed-required-route checks in stages 2 and 4 (a small page budget is not guaranteed to include
every required route), and runs the browser oracle non-strictly (a capture failure is reported as a
skipped pass, not a failure); every other check in every stage still runs unconditionally. Treat
smoke as a fast sanity check, not the quality gate — `verify:cache:full` is the stricter superset and
the one that must pass before finishing crawler/cache/graph/renderer/MCP-tool work (see AGENTS.md).

### Cache promotion strictness and manifest health

The `update` CLI (and `crawlMaterialDocs`/`crawlIntoCache` programmatically) accept a
`--strict-graph` flag (`strictGraph` option), which `verify:cache:full` always passes for its
underlying full crawl. With `--strict-graph`:

- A failure to write the raw artifact index, fetch report, renderer report, documentation graph, or
  manifest aborts promotion (throws) instead of being logged as non-fatal.
- After those writes, the same no-network validation stages used by `verify:cache:full`
  (raw-snapshot, structured-graph, rendered-output, coverage-summary) run against the result; any
  failure aborts promotion with a detailed error.
- `manifest.json`'s `health` summary (`rawSnapshot`, `graph`, `markdown`, `coverage`) is set from
  those real validation results (`verified`/`failed`), not a loose approximation.

Without `--strict-graph` (the default — used by smoke/dev runs and most existing tests), these
failures are logged and promotion continues, and `health` falls back to the cheaper approximation
(`rawSnapshot: unverified` until the explicit validation stage runs, `graph` always `unverified`, `markdown`
derived from `coverageHealth`). `unverified` always means "this validation stage hasn't run" — never
treated as a substitute for `verified`. A promotion aborted by `--strict-graph` leaves the staging
directory in place for inspection (same failed-staging mechanism as other promotion safety checks),
never promotes a cache where raw/graph/manifest generation failed.

On failure, `scripts/verify-full-cache-refresh.mjs` preserves the temp cache directory (it is never
deleted on failure) and prints: the CLI exit code, the temp cache directory path, the last 100
lines of `logs/latest.jsonl`, a summary of `diagnostics/latest-update.json`, and
`coverageDiagnostics.routeCoverageSummary` (plus problematic route examples and failure reasons
grouped by cause) from both the temp cache's `index.json` and, if present, a sibling
`<tempCacheDir>.failed-staging/index.json` — the staging directory `update` itself preserves when a
crawl fails safety checks before being promoted. Inspect both to distinguish "the crawl itself
failed validation" from "the verification pipeline found a problem in an otherwise-promoted cache."

## Refresh safeguards and coverage

By default, `update` excludes blog, news, and article routes (`/blog/**`, `/articles/**`, `/news/**`) from the crawl. The MCP server is primarily intended for Material 3 component specifications, guidelines, design tokens, styles, foundations, and implementation documentation. Blog content is secondary and is excluded by default so it does not consume crawl capacity ahead of core documentation routes. Pass `--include-blog` to include blog routes in the crawl for full-site archival.

The crawler uses a fixed priority order when queuing discovered routes:

1. Core docs (`/components/**`, `/styles/**`, `/foundations/**`)
2. Development / getting started (`/develop/**`, `/get-started/**`, `/designing/**`)
3. Resources / secondary (`/resources/**`, `/templates/**`, `/case-studies/**`)
4. Blog / news / articles (`/blog/**`, `/articles/**`, `/news/**`) — excluded by default
5. Unknown or low-value routes

When `--max-pages` is lower than the total discovered routes, the crawler fills pages in priority order: core docs first, blog last (or never, if `--include-blog` is not passed). Skipped blog routes are recorded in `coverageDiagnostics` as policy-skipped and do not cause coverage failures.

Cache refresh is staged in a temporary directory and promoted only after the crawl result passes basic validation and safety checks against the previous cache. A failed, interrupted, or suspicious crawl should not replace the previous cache. A running MCP server re-reads cache metadata before serving tools and rebuilds its in-memory search index when the cache changes externally.

The crawler tracks two separate quality dimensions:

- **extraction quality**: whether the accepted page content was extracted correctly (deterministic JSON/DSDB path, or an explicitly enabled browser fallback, plus token/status/resource resolution quality).
- **coverage quality**: whether enough public Material documentation URLs were discovered and crawled to treat the cache as broadly representative.

### Coverage health states

Each cache index stores a `coverageHealth` field alongside `coverageWarnings` in `coverageDiagnostics`. The possible values are:

| State | Meaning |
|---|---|
| `verified` | Discovery found all expected URLs and the crawl accepted all of them without gaps or regressions. |
| `partial` | The crawl was intentionally limited by `--max-pages`. Coverage is incomplete by design. |
| `unverified` | The crawl extracted content successfully but coverage could not be confirmed, for example because route discovery or validation inputs were incomplete. |
| `failed` | A significant unexpected coverage gap or regression was detected. Promotion is blocked unless `--force` is used. |

A `partial` or `unverified` cache remains fully usable for search and page retrieval. `material_docs_cache_status` exposes `coverageHealth` directly so agents can decide how to interpret results without receiving the full diagnostics payload by default.

First-cache coverage policy: if a crawl that was not intentionally limited by `--max-pages` discovers substantially more public documentation URLs than it accepted, the cache promotion is rejected — the same coverage gap check that applies to subsequent crawls is also enforced on the first cache. Use `--force` to promote anyway if you have confirmed the gap is expected.

The default crawler uses deterministic JSON/DSDB extraction for discovered Material documentation routes:

- it reads `/page-data/.../page-data.json` when available;
- it resolves `/_dsm/content/m3/...` content JSON when available;
- it resolves referenced DSDB resources such as token tables from `/_dsm/data/dsdb-m3/...`.

Browser fallback is **not** part of the normal `update` or `refresh_material_docs` path. When `update --allow-browser-fallback` is explicitly requested, Playwright network/DOM recovery may be used for routes that deterministic extraction cannot cover. Route discovery and coverage planning otherwise use the deterministic site metadata/bundle/sitemap/navigation sources and previous-cache information already captured by the crawler.

When browser fallback is explicitly enabled, the browser crawler opens links as discovered on `m3.material.io`. For component landing links such as `/components/buttons`, it may also try `/components/buttons/overview` when the discovered route does not render stable matching content. Before extraction it waits for rendered `main` content, final browser URL, page title, and text snapshot to stabilize. Cached lookup accepts both landing and overview forms, so `components/buttons` and `components/buttons/overview.md` resolve to the same cached page when the overview page was stored.

Each refreshed cache writes:

- `index.json` as a compact public manifest with cache-level metadata plus page lookup/search metadata only;
- `pages/**/*.md` as the cached page bodies;
- `diagnostics/latest-update.json` as the verbose refresh/debug record, including extraction and coverage diagnostics.

This helps diagnose both SPA route/content mismatches and JSON-shape drift, including cases where an explicitly enabled browser fallback was needed.

When `--max-pages` intentionally limits the crawl, the refresh can still succeed, but the stored diagnostics mark the cache as partial instead of silently treating `min-pages` as proof of full coverage. Browser availability does not affect the normal deterministic refresh. If `--allow-browser-fallback` is explicitly requested but Chromium is unavailable, that fallback cannot run and the diagnostics record the resulting recovery/coverage state.

Raw JSON debug output is sanitized for extraction audits. When JSON payloads are captured for an accepted page, the cache stores only the response URL/path, classified type, stable ID, and payload. It does not store request headers, cookies, or full HAR files.

## Progress output

Progress output is printed to stderr throughout the crawl and shows which phase is active, how long the crawl has been running, the approximate ETA and pages/s rate, and how many pages have been saved, failed, and queued. Example:

```
Material 3 docs cache refresh: phase=fetch-page-data elapsed=42s eta=1m18s rate=0.42/s saved=12/20 failed=0 attempted=22 queued=58 active=6/6 current=https://m3.material.io/components/buttons/specs
```

ETA is calculated from the elapsed average rate and is only shown after at least 3 pages have been processed and 10 seconds have elapsed. If an explicitly enabled browser fallback phase is active, ETA is prefixed with `≈` because its queue can still grow. When insufficient data is available the field shows `eta=calculating`.

`update` refuses to replace an existing cache when the new crawl is suspiciously degraded: fewer than 80% of the previous cache pages, more than 20% failed attempted pages after at least 10 attempts, duplicate page bodies, or component URLs that rendered unrelated/parent content. Use `--force` only when you intentionally want to replace the existing cache despite these safeguards.

`--promote-partial` is a separate, narrower override: by default, a limited/partial crawl (e.g. with `--max-pages`) is never promoted when there is no previous cache yet, or when the previous cache was a full verified run — this prevents a smoke-sized crawl from silently becoming the only cache on disk, or silently replacing a complete one. Pass `--promote-partial` only when you intentionally want a limited crawl's results promoted anyway (this is what `scripts/verify-full-cache-refresh.mjs` does against its disposable temp cache directory, since that directory never has a previous cache to compare against).
