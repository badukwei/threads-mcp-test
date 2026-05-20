# Architecture

## Overview

`threads-mcp-v1` is a stdio MCP server that wraps the official Threads `keyword_search` API and applies in-memory analysis over the returned posts.

The current architecture is deliberately small:

- one MCP server process
- one Threads API client
- four registered MCP tools
- mostly local analysis helpers for normalization, classification, keyword extraction, and ranking
- no persistence, queue, cache, or background jobs

## Source Tree Map

- `src/server.ts`
  - bootstraps the MCP server, creates shared dependencies, and registers tools
- `src/config.ts`
  - loads `process.env` into a typed config object with defaults
- `src/clients/threads-client.ts`
  - constructs authenticated Threads API requests and normalizes API payloads into internal post objects
- `src/tools/`
  - defines MCP-facing tool schemas and response shapes
- `src/analysis/`
  - contains mostly local analysis logic used by tools after search results are fetched; the optional OpenAI-compatible classifier fallback is the one analysis-side component that can introduce network I/O
- `src/taxonomy/default-taxonomy.ts`
  - defines the built-in rule-based topic taxonomy
- `src/types.ts`
  - defines shared request and result types used across modules

## Module Responsibilities

`src/server.ts` is the composition root. It calls `loadConfig()`, constructs a `McpServer`, creates a `ThreadsClient`, creates the optional OpenAI-compatible classifier, registers each tool, and connects `StdioServerTransport`.

`src/config.ts` is the only config normalization layer. It reads `THREADS_ACCESS_TOKEN`, `THREADS_API_BASE_URL`, `THREADS_DEFAULT_LIMIT`, `THREADS_TIMEOUT_MS`, `LLM_API_KEY`, `LLM_API_BASE_URL`, and `LLM_MODEL`. Numeric settings are parsed through `parseNumber()`, which falls back to defaults when values are missing or invalid.

`src/clients/threads-client.ts` owns all official Threads HTTP interaction. It also defines the fixed field list requested from the API and converts the remote payload into the internal `ThreadPost` shape.

The tool files in `src/tools/` own MCP contract details:

- input schema validation via `zod`
- invocation of shared client and analysis helpers
- packaging results into both `content` and `structuredContent`

The analysis files in `src/analysis/` own local computation and post-search transformation. They do not know about MCP transport and, except for the optional classifier fallback in `src/analysis/classifier.ts`, they do not call external services.

## Server Bootstrap Flow

`src/server.ts` follows this startup order:

1. call `loadConfig()`
2. create `McpServer({ name: "threads-mcp-v1", version: "0.1.0" })`
3. create `ThreadsClient` with access token, base URL, and timeout from config
4. create `llmClassifier` via `createOpenAiCompatibleLlmClassifier()`
5. register all MCP tools against the shared server instance
6. connect the server to `new StdioServerTransport()`

Fatal startup errors are handled only at the top level. `main().catch(...)` logs `"[threads-mcp-v1] fatal error"` to stderr and exits with status `1`.

## MCP Tool Registration

The server currently registers four tools and nothing else:

- `threads_search_posts`
- `threads_classify_posts`
- `threads_extract_keywords`
- `threads_discover`

Each tool returns a JSON string in `content[0].text` and mirrors the same object in `structuredContent`. The architecture currently assumes consumers can work with structured JSON output rather than prose formatting.

## Request and Data Flow

### Search Input Normalization

`src/analysis/time.ts` normalizes search inputs before any Threads request is made.

Important behavior in `normalizeSearchInput()`:

- accepts either `keyword` or `query`, with `keyword` taking precedence
- derives `searchType` from explicit input, then from `query` text (`recent` or `top`), and defaults to `"TOP"`
- parses `since` and `until` from ISO strings or numeric timestamps when they are valid
- silently treats unparseable `since` or `until` values as unset
- supports `relativeTime` only in `Xm`, `Xh`, `Xd`, or `Xw` form
- caps result limits to `1..100`
- throws when no keyword is provided or when `since > until`

After the API returns results, `filterPostsByTimeRange()` applies local time filtering again. This means time boundaries are enforced both in the outgoing request when present and in local post filtering after normalization.

### Threads API Client Flow

`ThreadsClient.searchPosts()` performs the complete remote fetch path:

1. require `THREADS_ACCESS_TOKEN`
2. build `keyword_search` URL relative to the configured base URL
3. set query params `q`, `search_type`, `fields`, and `limit`
4. optionally include `since` and `until`
5. send `fetch()` with `Authorization: Bearer ...`
6. apply `AbortSignal.timeout(timeoutMs)` to the request
7. throw on non-2xx responses with status code and body text
8. normalize response items into internal `ThreadPost` objects
9. sort returned posts with `sortPostsBySearchType()`

Normalization currently fills missing data defensively:

- missing `text` becomes `""`
- missing `timestamp` becomes `new Date().toISOString()`
- missing `username` falls back to `owner.username`, then `"unknown"`
- missing `permalink` becomes `""`

The raw API object is preserved on `ThreadPost.raw` for downstream inspection.

## Tool Pipelines

### `threads_search_posts`

`src/tools/threads-search-posts.ts` is the thin MCP wrapper around search:

1. validate MCP input with `zod`
2. normalize search parameters with `normalizeSearchInput()`
3. call `threadsClient.searchPosts()`
4. apply `filterPostsByTimeRange()`
5. return normalized input metadata plus `posts`

This tool does not classify, rank, or summarize results.

### `threads_classify_posts`

`src/tools/threads-classify-posts.ts` accepts caller-supplied post objects through a tool-specific `zod` schema and performs classification only.

`src/analysis/classifier.ts` implements a two-stage pipeline:

1. rule-based scoring against `DEFAULT_TAXONOMY`
2. optional LLM fallback when rule confidence is below `0.65`

Rule-based classification counts taxonomy term matches per category, picks the best score, and computes confidence from match count and score gap. If nothing matches, the post defaults to category `"life"` with confidence `0.2`.

The LLM fallback is optional and only exists when `LLM_API_KEY` is configured. The classifier calls `${LLM_API_BASE_URL}/chat/completions`, sends a JSON-schema-constrained response request, and returns `null` for non-OK HTTP responses and for response-shape or JSON parsing failures. In those recoverable cases, the rule result remains in use. Thrown transport errors such as a failing `fetch()` are not swallowed by the current implementation and can still fail the overall classification call.

The tool returns:

- `classifications`
- `categories` from `summarizeCategories()`

### `threads_extract_keywords`

`src/tools/threads-extract-keywords.ts` accepts caller-supplied posts through a tool-specific `zod` schema and runs `extractKeywordsFromPosts()`.

The keyword extraction logic:

- lowercases all text
- tokenizes with `/[a-z0-9][a-z0-9+#.-]*/g`
- removes a fixed English stop-word set
- ignores one-character tokens
- counts repeated tokens across posts
- stores up to three sample post IDs per keyword
- scores keywords as `count * (1 + samplePostIds.length * 0.2)`

The default limit is `10`; the tool schema allows callers to request up to `50`.

### `threads_discover`

`src/tools/threads-discover.ts` is the only orchestration tool. It combines the other architectural building blocks into one workflow:

1. normalize search input
2. fetch posts from Threads
3. filter posts by time range
4. classify filtered posts
5. extract up to 15 keywords
6. rank posts with `rankPostsForDiscover()`
7. summarize categories
8. build a human-readable `summary`

`rankPostsForDiscover()` blends three signals:

- official result order from Threads
- recency for `"RECENT"` searches
- local boosts from classification confidence and top keyword hits

The ranked output extends each post with:

- `rankScore`
- attached `classification` when available

## Shared Types and Internal Contracts

`src/types.ts` centralizes the shared data contracts used across the system:

- search input and normalized search input
- `ThreadPost`
- classification, keyword, category, and ranked-post result shapes
- `DiscoverResult`
- taxonomy and LLM classifier function types

The architecture currently relies on these shared TypeScript types rather than runtime schema reuse between every layer. Runtime validation exists at the MCP tool boundary through `zod`, but internal function contracts are primarily enforced by TypeScript.

## Environment and Runtime Model

The runtime is environment-driven and stateless.

Current npm script behavior from `package.json`:

- `npm run dev` starts `src/server.ts` with `node --env-file=.env --import tsx`
- `npm run start` starts `dist/server.js` with `node --env-file=.env`
- `npm run build` compiles TypeScript to `dist/`
- `npm test` runs the Node test runner over `src/**/*.test.ts`

Because `.env` loading is done by the Node CLI flags in `package.json`, `src/config.ts` does not load dotenv itself. Direct execution outside those scripts must supply environment variables another way.

## Error Handling Boundaries

The current design keeps error handling simple:

- invalid MCP input is rejected at the tool schema or normalization layer
- missing keywords throw before any API call
- `since > until` throws before any API call
- unparseable `since` or `until` values are currently ignored rather than rejected
- missing `THREADS_ACCESS_TOKEN` throws in the client immediately before network access
- non-success Threads API responses throw with status code and response body
- recoverable OpenAI-compatible fallback failures degrade to rule-based classification, but thrown transport errors are not currently caught inside the fallback path
- fatal bootstrap errors terminate the process from `main().catch(...)`

There is no retry, circuit-breaker, backoff, or partial-result recovery layer.

## Testing Boundaries

Current automated tests exist only for the local analysis modules:

- `src/analysis/classifier.test.ts`
- `src/analysis/keywords.test.ts`
- `src/analysis/ranking.test.ts`
- `src/analysis/time.test.ts`

There are currently no automated tests for:

- `src/server.ts` bootstrap and tool registration
- `src/clients/threads-client.ts` HTTP behavior
- end-to-end MCP stdio request handling
- live Threads API integration
- optional LLM fallback integration

This means the most stable coverage is around local analysis behavior, not around external integrations or transport wiring.

## Known Architectural Tradeoffs

- The official Threads API keeps the project compliant with platform rules, but the system is constrained to the search data and fields that endpoint exposes.
- The runtime is stateless and simple to run, but repeated queries recompute classification, keyword extraction, and ranking every time.
- `threads_classify_posts` and `threads_extract_keywords` accept caller-supplied posts through tool-specific `zod` schemas, which keeps those tools composable but still relies on callers providing data compatible with the fields the downstream analysis expects.
- The optional LLM fallback adds flexibility for low-confidence classifications, but it introduces another external dependency path only when `LLM_API_KEY` is present.
- Stdio transport is correct for MCP integration, but it makes the local process appear silent except when startup fails.
