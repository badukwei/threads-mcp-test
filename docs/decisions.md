# Decisions & Changes

## Key Architecture Decisions

| Decision | Reason |
|---|---|
| Official Threads API only | Keeps the server compliant with platform rules and avoids scraping or unofficial endpoints. |
| Stdio MCP server instead of HTTP API | Matches the MCP integration model and keeps the process simple to run as a local tool. |
| Stateless runtime | Each request recomputes results from the official API and local analysis, so there is no persistence layer to manage. |
| Rule-based analysis first | Classification, keyword extraction, and ranking stay deterministic by default and remain usable without external model access. |
| Optional OpenAI-compatible fallback | Low-confidence classification can use an external model when configured, but the core workflow still works without it. |
| Node `--env-file=.env` in scripts | Local setup stays simple and the project does not need a separate dotenv dependency. |
| `project-roadmap.md` as the progress view | The repo needs a single place that shows the current implementation state at a glance. |
| `docs/README.md` as the docs entry point | Keeps the documentation system discoverable without overloading the root `README.md`. |

## Commit Log

| Commit | Description |
|---|---|
| `402ed7f` | feat: initialize Threads MCP v1 server |
| `b102049` | docs: add documentation system design spec |
| `0f0f544` | docs: establish task1 docs baseline |
| `d6b12f2` | docs: add agent rules and development workflow |
| `06523d9` | docs: finish architecture rollout |
| `752f939` | docs: add verification and documentation policy |
| `8881b3b` | docs: add operational checklists and clean draft docs |
| `9a23426` | docs: add project roadmap |

## Notable Fixes

- `package.json` now loads `.env` automatically through Node CLI flags, so local runs do not require manual shell export.
- `docs/README.md` was rewritten from a transitional index into the stable docs entry point.
- `docs/project-roadmap.md` was added so the project has one progress view instead of scattering phases across multiple docs.
- `docs/project-history.md` was removed after its useful rollout content was migrated into the remaining docs.
- `docs/checklists/*` now gate feature specs, commit logs, and verification before commits.

## Future Decisions

| Decision | Reason |
|---|---|
| Live Threads integration tests | Needed before the project can claim confidence in request construction and API behavior. |
| End-to-end MCP stdio tests | Needed to verify the tool contract from the client’s point of view. |
| CI build/test checks | Needed to keep the docs, code, and verification discipline from drifting. |
| Release and handoff checklist | Needed once the project starts being handed off or versioned more formally. |
| Scope expansion only through a new spec | Prevents the project from drifting into scraping, posting, or account management without explicit approval. |
