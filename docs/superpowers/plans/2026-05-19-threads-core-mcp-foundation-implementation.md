# Threads MCP v1 Phase 1 — Core MCP Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` to implement this plan **task-by-task**. Steps use checkbox (`- [ ]`) syntax for tracking.  
> **Status in this repo:** Phase 1 is **already shipped** — checkboxes below are `[x]` for historical replay. If you are greenfielding a clone, reset them to `[ ]` and execute in order.

**Goal:** Ship `docs/project-roadmap.md` **Phase 1: Core MCP server foundation** — TypeScript stdio MCP server, official Threads `keyword_search` client, four tools (`threads_search_posts`, `threads_classify_posts`, `threads_extract_keywords`, `threads_discover`), and **pure** analysis unit tests (no live Threads in CI).

**Architecture:** One Node process: `McpServer` + `StdioServerTransport`. `ThreadsClient` is the **only** module that calls Threads HTTP. `src/tools/*` own MCP + `zod` schemas. `src/analysis/*` owns local transforms (optional OpenAI-compatible HTTP only inside classifier when configured).

**Tech Stack:** Node.js 22+, TypeScript 5.x, `"type": "module"`, `@modelcontextprotocol/sdk`, `zod`, native `fetch`, `tsx`, Node **built-in** test runner (`node --test`).

---

## File structure (end state)

```
threads-mcp-v1/
├── package.json
├── tsconfig.json
├── README.md
├── .env                    # local only; not committed (see .gitignore)
└── src/
    ├── server.ts           # composition root + stdio
    ├── config.ts           # loadConfig(), env defaults
    ├── types.ts            # ThreadPost, SearchInput, DiscoverResult, …
    ├── clients/
    │   └── threads-client.ts
    ├── tools/
    │   ├── threads-search-posts.ts
    │   ├── threads-classify-posts.ts
    │   ├── threads-extract-keywords.ts
    │   └── threads-discover.ts
    ├── analysis/
    │   ├── time.ts
    │   ├── classifier.ts
    │   ├── keywords.ts
    │   ├── ranking.ts
    │   ├── time.test.ts
    │   ├── classifier.test.ts
    │   ├── keywords.test.ts
    │   └── ranking.test.ts
    └── taxonomy/
        └── default-taxonomy.ts
```

Emit layout after `npm run build`:

```
dist/
└── **/*.js                 # mirrors src/, .js extension for ESM imports
```

---

## MCP tools reference (host-facing)

These are the **only** tools registered on the server (names must match exactly).

| Tool name | Role |
|-----------|------|
| `threads_search_posts` | Normalize args → `keyword_search` → posts JSON |
| `threads_classify_posts` | Rule / optional LLM labels for in-memory posts |
| `threads_extract_keywords` | Aggregate keywords from post text |
| `threads_discover` | Search + classify + keywords + ranking pipeline |

**Response convention:** each tool returns JSON in `content[0].text` and the **same object** in `structuredContent`.

---

## Environment variables (runtime)

| Variable | Required | Purpose |
|----------|----------|---------|
| `THREADS_ACCESS_TOKEN` | For real search | Bearer token for Threads API |
| `THREADS_API_BASE_URL` | No | Override API base (default in `config.ts`) |
| `THREADS_DEFAULT_LIMIT` | No | Default page size hint |
| `THREADS_TIMEOUT_MS` | No | `fetch` abort timeout |
| `LLM_API_KEY` | No | Optional classifier fallback |
| `LLM_API_BASE_URL` | No | OpenAI-compatible base URL |
| `LLM_MODEL` | No | Model id for fallback |

Local run (Phase 2+ documented in README): `npm run dev` / `npm run start` use `node --env-file=.env`.

---

## Threads HTTP reference (`keyword_search`)

All search traffic goes through `ThreadsClient.searchPosts()`:

| Concern | Implementation |
|---------|----------------|
| Method | `GET` |
| Path | `{baseUrl}/keyword_search` (exact path per Meta docs / your `baseUrl`) |
| Query | `q`, `search_type`, `fields`, `limit`, optional `since`, `until` |
| Auth | `Authorization: Bearer ${THREADS_ACCESS_TOKEN}` |
| Timeout | `AbortSignal.timeout(timeoutMs)` |
| Normalize | Map API posts → `ThreadPost`; keep `raw`; defensive defaults |

`fields` is a comma-separated allowlist (see `DEFAULT_FIELDS` in `src/clients/threads-client.ts`).

---

### Task 1: Scaffold npm, TypeScript, and minimal stdio MCP server

**Files:**

- Create / modify: `package.json`, `tsconfig.json`, `src/server.ts`

- [x] **Step 1: Initialize package from repo root**

```bash
cd /path/to/threads-mcp-v1
npm init -y
```

Edit `package.json`:

- set `"name": "threads-mcp-v1"`, `"version": "0.1.0"`, `"type": "module"`
- set `"main": "dist/server.js"`
- add scripts (see Step 4)

- [x] **Step 2: Install dependencies**

```bash
npm install @modelcontextprotocol/sdk zod
npm install -D typescript tsx @types/node
```

- [x] **Step 3: Add `tsconfig.json`**

Use NodeNext ESM settings aligned with the shipped repo:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "outDir": "dist",
    "rootDir": "src",
    "strict": true,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "declaration": true,
    "sourceMap": true
  },
  "include": ["src/**/*.ts"]
}
```

- [x] **Step 4: Add npm scripts to `package.json`**

```json
{
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "dev": "node --env-file=.env --import tsx src/server.ts",
    "start": "node --env-file=.env dist/server.js",
    "test": "node --import tsx --test src/**/*.test.ts"
  }
}
```

*(Exact `dev` / `start` flags can be finalized when `.env` exists; Phase 1 minimum is `build` + composable `test`.)*

- [x] **Step 5: Create minimal `src/server.ts`**

Skeleton that must compile and stay until tools are registered:

```ts
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

async function main() {
  const server = new McpServer({
    name: "threads-mcp-v1",
    version: "0.1.0"
  });
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("[threads-mcp-v1] fatal error", error);
  process.exit(1);
});
```

- [x] **Step 6: Verify TypeScript emits**

```bash
npm run build
```

Expected: `dist/server.js` exists, exit code `0`.

- [x] **Step 7 (optional): Commit**

Only when the maintainer explicitly requests a commit:

```bash
git add package.json tsconfig.json src/server.ts
git commit -m "$(cat <<'EOF'
feat: scaffold TypeScript MCP stdio server

EOF
)"
```

---

### Task 2: Shared types and `ThreadsClient` (`keyword_search`)

**Files:**

- Create: `src/types.ts`
- Create: `src/clients/threads-client.ts`
- Create: `src/config.ts` (minimal: enough for client construction; expand with `loadConfig()` as needed)

- [x] **Step 1: Define core types in `src/types.ts`**

Include at minimum:

- `SearchType`, `SearchInput`, `NormalizedSearchInput`
- `ThreadPost` (id, text, timestamp, username, permalink, search metadata, `raw`)
- downstream types used by tools (`ClassificationResult`, `KeywordResult`, `DiscoverResult`, …)

- [x] **Step 2: Implement `ThreadsClient`**

Constructor options pattern:

```ts
interface ThreadsClientOptions {
  accessToken?: string;
  baseUrl: string;
  timeoutMs: number;
  fields?: string;
  fetchImpl?: typeof fetch;
}
```

Requirements:

- Build `GET` with query params `q`, `search_type`, `fields`, `limit`, optional `since`/`until`
- Headers: `Authorization: Bearer …`, `Accept: application/json` (if required by API)
- Non-2xx → throw with status + body snippet
- On success → normalize each item to `ThreadPost`, attach `raw`
- Call `sortPostsBySearchType()` from `src/analysis/time.js` after mapping

- [x] **Step 3: Wire `loadConfig()`**

`src/config.ts` reads env vars with safe defaults (`parseNumber` for numeric strings). `src/server.ts` will call `loadConfig()` before constructing the client (Task 3+).

- [x] **Step 4: Compile**

```bash
npm run build
```

Expected: clean compile.

- [x] **Step 5 (optional): Commit**

```bash
git add src/types.ts src/clients/threads-client.ts src/config.ts
git commit -m "feat: add Threads keyword_search client and shared types"
```

---

### Task 3: Search normalization + `threads_search_posts` tool

**Files:**

- Create: `src/analysis/time.ts` (normalization + sort + post-filter helpers)
- Create: `src/tools/threads-search-posts.ts`
- Modify: `src/server.ts` (register tool; inject `config` + `threadsClient`)

- [x] **Step 1: Implement `normalizeSearchInput()`**

Behavior contract (must match `docs/architecture.md` + design spec):

- Accept `keyword` **or** `query`; `keyword` wins; missing both → throw
- `searchType` explicit or inferred from `query`; default `TOP`
- Parse `since` / `until` as ISO or epoch seconds/millis; invalid → ignore; `since > until` → throw
- `relativeTime`: only `Xm`, `Xh`, `Xd`, `Xw`
- Clamp `limit` to `1..100`
- Export `sortPostsBySearchType`, `filterPostsByTimeRange` as used by client/tools

- [x] **Step 2: Implement `registerThreadsSearchPostsTool`**

- `zod` schema mirrors MCP input (see existing `threads-search-posts.ts`)
- Handler: `normalizeSearchInput` → `threadsClient.searchPosts` → shape MCP result

- [x] **Step 3: Return dual JSON surfaces**

Set both:

- `content: [{ type: "text", text: JSON.stringify(payload) }]`
- `structuredContent: payload`

- [x] **Step 4: Register from `server.ts`**

```ts
registerThreadsSearchPostsTool(server, { config, threadsClient });
```

- [x] **Step 5: Build**

```bash
npm run build
```

- [x] **Step 6 (optional): Commit**

```bash
git add src/analysis/time.ts src/tools/threads-search-posts.ts src/server.ts
git commit -m "feat: add threads_search_posts MCP tool"
```

---

### Task 4: Taxonomy, classifier, keywords, ranking, remaining tools

**Files:**

- Create: `src/taxonomy/default-taxonomy.ts`
- Create: `src/analysis/classifier.ts` (+ optional OpenAI-compatible fetch path)
- Create: `src/analysis/keywords.ts`, `src/analysis/ranking.ts`
- Create: `src/tools/threads-classify-posts.ts`, `threads-extract-keywords.ts`, `threads-discover.ts`
- Modify: `src/server.ts` (construct `llmClassifier`, register three tools)

- [x] **Step 1: Add default taxonomy + rule classifier**

`default-taxonomy.ts` exports data consumed by `classifier.ts`. Rule path must be deterministic for tests.

- [x] **Step 2: Add `createOpenAiCompatibleLlmClassifier()`**

When `LLM_API_KEY` (and related) unset, classifier should still work for rule-only paths used in tests.

- [x] **Step 3: `registerThreadsClassifyPostsTool`**

Input: posts (or ids consistent with implementation). Output: `ClassificationResult[]` (or wrapped object matching current code).

- [x] **Step 4: `registerThreadsExtractKeywordsTool`**

Pure in-memory: no Threads HTTP.

- [x] **Step 5: `registerThreadsDiscoverTool`**

Compose: search → classify → keywords → ranking; return `DiscoverResult`-shaped payload.

- [x] **Step 6: Composition root wiring**

`src/server.ts` order:

1. `loadConfig()`
2. `new McpServer({ name: "threads-mcp-v1", version: "0.1.0" })`
3. `new ThreadsClient({ … })`
4. `createOpenAiCompatibleLlmClassifier({ … })`
5. register **all four** tools
6. `StdioServerTransport` + `connect`

- [x] **Step 7: Grep guard — four registrations**

```bash
grep -E 'registerThreads' src/server.ts
```

Expected: four distinct `registerThreads…` calls.

- [x] **Step 8: Build**

```bash
npm run build
```

- [x] **Step 9 (optional): Commit**

```bash
git add src/taxonomy src/analysis src/tools src/server.ts
git commit -m "feat: add classify, extract keywords, and discover MCP tools"
```

---

### Task 5: Pure analysis tests + stable `npm test`

**Files:**

- Create: `src/analysis/time.test.ts`
- Create: `src/analysis/classifier.test.ts`
- Create: `src/analysis/keywords.test.ts`
- Create: `src/analysis/ranking.test.ts`
- Ensure: `package.json` → `"test": "node --import tsx --test src/**/*.test.ts"`

- [x] **Step 1: `time.test.ts`**

Cover:

- keyword vs query precedence
- limit clamp
- invalid `since`/`until` ignored vs throws when range invalid
- `relativeTime` parsing
- `filterPostsByTimeRange` edge cases

- [x] **Step 2: `classifier.test.ts`**

Assert rule-based categories and confidence behavior without network.

- [x] **Step 3: `keywords.test.ts`**

Empty corpus, ties, stopword behavior (as implemented).

- [x] **Step 4: `ranking.test.ts`**

Ordering + stable tie-breaks.

- [x] **Step 5: Run full suite**

```bash
npm test
```

Expected: all files discovered, **0** failures.

- [x] **Step 6: Run build + test together (release sanity)**

```bash
npm run build && npm test
```

- [x] **Step 7 (optional): Commit**

```bash
git add src/analysis/*.test.ts package.json
git commit -m "test: add pure analysis unit tests for Phase 1"
```

---

## Manual smoke (optional, outside automated tests)

Requires valid `THREADS_ACCESS_TOKEN` in `.env`:

```bash
npm run dev
```

Attach an MCP host (e.g. Cursor MCP config) and invoke `threads_search_posts` with a small `limit`. Phase 1 plan does **not** require automating this in CI.

---

## Rollout notes

- Phase 1 **does not** include live Threads integration tests, MCP stdio E2E tests, or CI — see **Phase 4** in `docs/project-roadmap.md`.
- Design spec (Spots-style): `docs/superpowers/specs/2026-05-19-threads-core-mcp-foundation-design.md`

---

## Completion checklist (Phase 1)

- [x] Task 1: Initialize the TypeScript MCP server scaffold
- [x] Task 2: Add the official Threads keyword search client
- [x] Task 3: Expose `threads_search_posts`
- [x] Task 4: Add `threads_classify_posts`, `threads_extract_keywords`, and `threads_discover`
- [x] Task 5: Add pure analysis tests for classifier, keywords, ranking, and time helpers
