# m3-docs-mcp

An [MCP](https://modelcontextprotocol.io/) server that lets AI agents read the official Material 3 documentation at <https://m3.material.io/>: component guidelines, specs and design tokens, including Material 3 Expressive.

`m3.material.io` is a JavaScript application, so agents that fetch pages over plain HTTP get little more than an empty shell. This server reads the JSON that the site itself loads and returns it as structured data and Markdown.

This is an unofficial project and is not affiliated with Google. The repository contains no copy of the documentation: pages are fetched from the official site and cached on your machine.

## Requirements

- Node.js 20 or newer.
- Network access to `m3.material.io`.
- No browser. Playwright Chromium is needed only for [full verification](#development) or the optional browser fallback.

## Quick start

The server runs straight from GitHub through `npx`. It is not published to npm, so keep the `github:` prefix.

Claude Code:

```bash
claude mcp add material3 -- npx -y github:Vyachean/m3-docs-mcp serve
```

Other MCP clients that use a JSON config:

```json
{
  "mcpServers": {
    "material3": {
      "command": "npx",
      "args": ["-y", "github:Vyachean/m3-docs-mcp", "serve"]
    }
  }
}
```

Codex (`~/.codex/config.toml` or `.codex/config.toml`) applies short timeouts by default, so raise them for a cold `npx` start:

```toml
[mcp_servers.material3]
command = "npx"
args = ["-y", "github:Vyachean/m3-docs-mcp", "serve"]
startup_timeout_sec = 120
tool_timeout_sec = 300
enabled = true
```

No preparation is needed: a page that is not cached yet is fetched when an agent asks for it. To download everything in advance, which also gives search full-text coverage, run:

```bash
npx -y github:Vyachean/m3-docs-mcp update
```

## MCP tools

Start with `get_component_overview` for a known component, or `search_structured_docs` otherwise.

| Tool | What it returns |
| --- | --- |
| `get_component_overview` | A component's routes, tabs, tokens, resources and suggested next calls |
| `search_structured_docs` | Matching routes, sections, text, tokens and resources |
| `list_routes` | Documentation routes, filtered by section, coverage or text |
| `get_route` | Metadata of one route: tabs, references, coverage |
| `get_page` | One page as structured data, Markdown or a raw summary |
| `get_component_tokens` | Token names, aliases and values per theme |
| `get_component_tabs` | A component's tabs and their routes |
| `get_component_resources` | Images, videos, token tables and status tables of a component |
| `search_material_docs` | Full-text search over cached Markdown |
| `get_material_page` | One cached Markdown page by path or URL |
| `get_component_docs` | Cached Markdown pages for a component |
| `list_material_components` | Components found in the cache |
| `material_docs_cache_status` | Whether the cache exists, how old and how complete it is |
| `refresh_material_docs` | Rebuilds the whole cache (long-running) |

Token and resource responses are capped at 40 KB. When a response is `truncated`, pass its `nextOffset` as `offset`.

Five troubleshooting tools (`material_docs_cache_diagnostics`, `get_route_artifacts`, `get_raw_artifact`, `explain_route_coverage`, `explain_resource_resolution`) are registered only with `serve --debug-tools` or `M3_DOCS_DEBUG_TOOLS=true`.

## Command line

Prefix each command with `npx -y github:Vyachean/m3-docs-mcp`.

| Command | Purpose |
| --- | --- |
| `serve` | Start the MCP server over stdio |
| `update` | Download or refresh the whole cache |
| `status` | Print the cache status |
| `validate-cache` | Check the consistency of a cache |
| `install-browser` | Install Playwright Chromium (`--with-deps` adds Linux system packages) |

Run a command with `--help` for all of its options. The most useful ones:

| Option | Commands | Meaning |
| --- | --- | --- |
| `--cache-dir <path>` | `serve`, `update`, `status`, `validate-cache` | Use another cache directory |
| `--max-age-hours <hours>` | `serve`, `status` | When the cache counts as stale (default 168) |
| `--debug-tools` | `serve` | Register the troubleshooting tools |
| `--concurrency <n>` | `update` | Parallel workers, 1 to 8 (default 1) |
| `--max-pages <n>` | `update` | Limited crawl for a quick test |
| `--force` | `update` | Replace the cache even if the new crawl looks worse |
| `--promote-partial` | `update` | Keep the result of a limited crawl as the cache |
| `--include-blog` | `update` | Also crawl blog and news pages |
| `--allow-browser-fallback` | `update` | Use Playwright for pages that JSON extraction cannot cover |

## Cache

`serve` never crawls the whole site on its own. It answers from the cache, fetches only what is missing, and refreshes stale pages in the background. An `update` that looks degraded does not replace a good cache.

| System | Default location |
| --- | --- |
| Linux | `$XDG_CACHE_HOME/m3-docs-mcp` or `~/.cache/m3-docs-mcp` |
| macOS | `~/Library/Caches/m3-docs-mcp` |
| Windows | `%LOCALAPPDATA%/m3-docs-mcp` |

`M3_DOCS_CACHE_DIR` overrides the location and `M3_DOCS_MAX_AGE_HOURS` the freshness limit of `serve`.

A cache younger than the freshness limit is not rebuilt when the server is upgraded. Run `update` if a newer version should re-extract it.

## Development

Development, tests and CI need Node.js 22.18 or newer.

```bash
npm ci
npm run check               # type check
npm test
npm run verify:docs-values
npm run verify:cache:smoke  # quick live crawl
npm run verify:cache:full   # full live crawl and browser comparison, needs Chromium
```

See [docs/architecture.md](docs/architecture.md) for the cache layers, validation stages and crawl rules, and [AGENTS.md](AGENTS.md) for contribution rules.

## License

[MIT](LICENSE) for the code of this server. The Material documentation it fetches belongs to Google.
