# Threads MCP v1 Phase 1 — Design Spec

Date: 2026-05-19

## Overview

Retroactive spec for **Phase 1: Core MCP server foundation** (`docs/project-roadmap.md`). Delivers a **stdio MCP server** that:

- Calls the **official** Threads `keyword_search` API only (no scraping).
- Exposes **four MCP tools** for search, classify, keywords, and a bundled discover flow.
- Runs **in-memory analysis** (time normalization, taxonomy + optional LLM classify, keywords, ranking).
- Ships **pure unit tests** on analysis code (no live Threads / no MCP transport in CI for this phase).

Standing detail for the running system stays in `docs/project-spec.md` and `docs/architecture.md`; this file is the **Phase 1 slice** record.

---

## Architecture

```
Host (Claude Desktop, Cursor, etc.)
    │  stdio JSON-RPC (MCP)
    ▼
src/server.ts  →  McpServer + StdioServerTransport
    │
    ├── loadConfig() ─────────────────────────► process.env
    ├── ThreadsClient ───────────────────────► Threads HTTP (keyword_search)
    ├── createOpenAiCompatibleLlmClassifier() ► optional OpenAI-compatible HTTP
    │
    └── src/tools/*  →  zod validate → analysis / client → JSON content + structuredContent
```

| Layer | Path | Role |
|-------|------|------|
| Composition | `src/server.ts` | Config, client, optional classifier, register tools, stdio |
| Config | `src/config.ts` | Typed env + defaults |
| Remote Threads | `src/clients/threads-client.ts` | Only module that performs Threads `fetch` |
| MCP surface | `src/tools/*.ts` | Tool schemas, orchestration, response shape |
| Local logic | `src/analysis/*.ts` | Deterministic transforms (classifier may add optional HTTP) |
| Taxonomy | `src/taxonomy/default-taxonomy.ts` | Rule-based topic buckets |
| Types | `src/types.ts` | Shared DTOs / result types |

- **No HTTP server** in-process — MCP over stdio only.
- **No database** — stateless; all data is request-scoped.

---

## Data model (in-memory / TypeScript)

Phase 1 does not introduce SQL. Shapes below are the **contract** the server uses after normalization.

```ts
// Search input (tool args, before normalize)
interface SearchInput {
  query?: string;
  keyword?: string;
  searchType?: "TOP" | "RECENT";
  relativeTime?: string;
  since?: string;
  until?: string;
  limit?: number;
}

// After normalizeSearchInput() — drives Threads request + local filters
interface NormalizedSearchInput {
  query?: string;
  keyword: string;
  searchType: "TOP" | "RECENT";
  since?: Date;
  until?: Date;
  limit: number;
}

// One post returned to callers (defensive defaults + raw passthrough)
interface ThreadPost {
  id: string;
  text: string;
  timestamp: string;
  username: string;
  permalink: string;
  searchType: "TOP" | "RECENT";
  sourceQuery: string;
  mediaType?: string;
  mediaProductType?: string;
  topicTag?: string | null;
  isVerified?: boolean;
  raw?: unknown;
}

interface ClassificationResult {
  postId: string;
  category: string;
  confidence: number;
  method: "rule" | "llm";
  matchedTerms: string[];
}

interface KeywordResult {
  keyword: string;
  score: number;
  count: number;
  samplePostIds: string[];
}

interface CategorySummary {
  category: string;
  count: number;
  avgConfidence: number;
  postIds: string[];
}

interface RankedThreadPost extends ThreadPost {
  rankScore: number;
  classification?: ClassificationResult;
}

interface DiscoverResult {
  posts: RankedThreadPost[];
  categories: CategorySummary[];
  keywords: KeywordResult[];
  appliedFilters: {
    keyword: string;
    searchType: "TOP" | "RECENT";
    since?: string;
    until?: string;
    limit: number;
  };
  summary: string;
}
```

---

## MCP tools (public contract)

| Tool | Purpose |
|------|---------|
| `threads_search_posts` | Normalize search args → `ThreadsClient.searchPosts()` → ranked posts |
| `threads_classify_posts` | Classify in-memory posts (rules + optional LLM) |
| `threads_extract_keywords` | Keyword stats over post text set |
| `threads_discover` | Search + classify + keywords + ranking in one call |

**Response shape (all four):** JSON string in `content[0].text`, same object in `structuredContent`.

---

## Runtime surface (no SPA)

| Surface | Description |
|---------|-------------|
| **stdio MCP** | Single process; host spawns `node …/server.js` (or `npm run dev`) |
| **Env** | `THREADS_*`, optional `LLM_*` — see `docs/architecture.md` |

There is **no** first-party web UI in this repo for Phase 1.

---

## Project structure

```
src/
  server.ts                 → bootstrap, register tools, stdio
  config.ts                 → loadConfig()
  types.ts                  → SearchInput, ThreadPost, DiscoverResult, …
  clients/
    threads-client.ts       → keyword_search HTTP + normalize
  tools/
    threads-search-posts.ts
    threads-classify-posts.ts
    threads-extract-keywords.ts
    threads-discover.ts
  analysis/
    time.ts                 → normalizeSearchInput, filterPostsByTimeRange
    classifier.ts           → rules + optional LLM
    keywords.ts
    ranking.ts
    *.test.ts               → pure tests (no network)
  taxonomy/
    default-taxonomy.ts
package.json                → build, dev, start, test
tsconfig.json               → emit dist/
```

---

## Tech stack

| Item | Choice |
|------|--------|
| Runtime | Node.js (ESM `"type": "module"`) |
| Language | TypeScript |
| MCP | `@modelcontextprotocol/sdk` (`McpServer`, `StdioServerTransport`) |
| Validation | `zod` |
| HTTP | `fetch` + `AbortSignal.timeout` |
| Tests | `node --test` + `tsx` import (`npm test`) |
| Build | `tsc` → `dist/` |

---

## Data flow

**Search (read path):**

```
MCP host → threads_search_posts
  → zod parse
  → normalizeSearchInput() (time.ts)
  → ThreadsClient.searchPosts()
  → Threads `keyword_search` HTTP API
  → sortPostsBySearchType + local time filter
  → JSON → content + structuredContent
```

**Discover (compose path):**

```
MCP host → threads_discover
  → search pipeline (as above)
  → classify / keywords / ranking (analysis/*.ts)
  → DiscoverResult JSON
```

**Classify-only (no Threads if posts supplied in-args):**

```
MCP host → threads_classify_posts
  → classifier (rules → optional LLM)
  → ClassificationResult[]
```

---

## Tool ↔ capability matrix

| Capability | Tool(s) | Touches Threads API? |
|------------|---------|----------------------|
| Keyword search | `threads_search_posts`, `threads_discover` | Yes |
| Classify posts | `threads_classify_posts`, `threads_discover` | No (unless LLM configured) |
| Keyword aggregation | `threads_extract_keywords`, `threads_discover` | No |
| End-to-end discovery | `threads_discover` | Yes (search leg) |

---

## Time / search rules (high signal)

`normalizeSearchInput()` (`src/analysis/time.ts`):

- `keyword` wins over `query`; missing keyword → error.
- `searchType` from input or inferred from `query`; default **`TOP`**.
- `since` / `until`: ISO or numeric epoch; invalid → ignored; `since > until` → error.
- `relativeTime`: `Xm` / `Xh` / `Xd` / `Xw` only.
- `limit` clamped **`1..100`**.
- After fetch: `filterPostsByTimeRange()` reapplies bounds locally.

---

## Out of scope (Phase 1)

- Authentication / multi-tenant isolation (open token in env; host responsibility).
- Live Threads integration tests, MCP E2E stdio tests, CI (Phase 4).
- Persistence, queues, cache, HTTP ingress.
- Posting to Threads, account APIs, scraping, unofficial APIs.
- Category dedupe / image uploads / maps embed (N/A product).

---

## Acceptance checklist (Phase 1)

- [x] `npm run build` clean.
- [x] Four tools registered from `src/server.ts`.
- [x] All Threads HTTP only in `threads-client.ts`.
- [x] `src/analysis/*.test.ts` covers classifier, keywords, ranking, time.

---

## Status

**Retrospective** — implementation already matches this spec; use for onboarding and phase boundaries, not as a pre-ship approval gate.
