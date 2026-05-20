# Threads MCP v1

A minimal TypeScript + Node.js MCP server for public Threads discovery using the official Threads API only.

This v1 intentionally does not include:

- unofficial scraping
- posting / publishing
- account management tooling

## Included tools

- `threads_search_posts`
- `threads_classify_posts`
- `threads_extract_keywords`
- `threads_discover`

## What it uses

- Official Threads keyword search endpoint: `GET /keyword_search`
- Search modes: `TOP` and `RECENT`
- Public Threads post discovery

References:

- Meta docs: <https://developers.facebook.com/docs/threads/keyword-search>
- Official Meta Postman collection for Threads search:
  <https://www.postman.com/meta/threads/request/34203612-b3b2c12a-7ce6-4d86-a3c6-6d31e3b66ea1/search-for-threads-posts>
- MCP TypeScript SDK server docs:
  <https://ts.sdk.modelcontextprotocol.io/documents/server.html>

## Project structure

```text
src/
  server.ts
  config.ts
  types.ts
  clients/threads-client.ts
  tools/threads-search-posts.ts
  tools/threads-classify-posts.ts
  tools/threads-extract-keywords.ts
  tools/threads-discover.ts
  analysis/classifier.ts
  analysis/keywords.ts
  analysis/ranking.ts
  analysis/time.ts
  taxonomy/default-taxonomy.ts
```

## Documentation

Project docs live under [docs/README.md](./docs/README.md).

If you are changing project behavior, architecture, workflow, or verification rules, read the docs index first instead of relying on this README alone.

For the high-level project progression, start with [docs/project-roadmap.md](./docs/project-roadmap.md).

## Setup

```bash
npm install
cp .env.example .env
```

Required environment variables:

- `THREADS_ACCESS_TOKEN`

Optional:

- `THREADS_API_BASE_URL` default: `https://graph.threads.net`
- `THREADS_DEFAULT_LIMIT` default: `25`
- `THREADS_TIMEOUT_MS` default: `15000`
- `LLM_API_KEY`
- `LLM_API_BASE_URL` default: `https://api.openai.com/v1`
- `LLM_MODEL` default: `gpt-4o-mini`

## Run

Development:

```bash
npm run dev
```

Build:

```bash
npm run build
```

Start the compiled stdio server:

```bash
npm start
```

## Tool behavior

### `threads_search_posts`

Supports both raw `query` and structured params.

Structured params take precedence:

- `query`
- `keyword`
- `searchType`
- `relativeTime`
- `since`
- `until`
- `limit`

Internally, relative time is normalized into `since` / `until`.

### `threads_classify_posts`

Two-stage classification:

1. Rule-based taxonomy
2. Optional LLM fallback for low-confidence results

Built-in taxonomy:

- `ai`
- `frontend`
- `career`
- `startup`
- `product`
- `life`

If no LLM key is configured, the tool still works with rule-based classification only.

### `threads_extract_keywords`

Extracts repeated keywords from posts and returns:

- `keyword`
- `score`
- `count`
- `samplePostIds`

### `threads_discover`

Pipeline:

1. search
2. time filter
3. classify
4. extract keywords
5. simple client-side rank

Returns:

- `posts`
- `categories`
- `keywords`
- `appliedFilters`
- `summary`

## Ranking rules

- `threads_search_posts`
  - `TOP`: preserves official API result order
  - `RECENT`: sorts by timestamp descending
- `threads_discover`
  - applies a simple client-side score on top of search order, freshness, category confidence, and keyword signal

## Notes

- The Threads API requires a valid user access token with the keyword search permission.
- This server sends authenticated requests to the official Threads API over `Bearer` auth.
- The LLM fallback is implemented as an OpenAI-compatible adapter so it can be replaced without changing the rest of the classifier pipeline.
