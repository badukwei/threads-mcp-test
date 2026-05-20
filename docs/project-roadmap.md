# Project Roadmap

## Progress

### Phase 1: Core MCP server foundation

- [x] Task 1: Initialize the TypeScript MCP server scaffold
- [x] Task 2: Add the official Threads keyword search client
- [x] Task 3: Expose `threads_search_posts`
- [x] Task 4: Add `threads_classify_posts`, `threads_extract_keywords`, and `threads_discover`
- [x] Task 5: Add pure analysis tests for classifier, keywords, ranking, and time helpers

### Phase 2: Runtime and developer setup

- [x] Task 1: Standardize `.env`-based runtime configuration
- [x] Task 2: Make `npm run dev` / `npm run start` load environment variables automatically
- [x] Task 3: Document the local setup and run commands in `README.md`

### Phase 3: Documentation system rollout

- [x] Task 1: Create `docs/project-spec.md` and the docs entry points
- [x] Task 2: Create `docs/agent-rules.md` and `docs/development-workflow.md`
- [x] Task 3: Create `docs/architecture.md`
- [x] Task 4: Create `docs/testing-and-release.md` and `docs/documentation-policy.md`
- [x] Task 5: Create `docs/checklists/*` and retire the obsolete draft docs
- [x] Task 6: Final verification and rollout review

### Phase 4: Reliability and integration hardening

- [ ] Task 1: Add live Threads integration tests for the keyword search client
- [ ] Task 2: Add end-to-end MCP stdio tests for the registered tools
- [ ] Task 3: Add explicit API contract coverage for Threads request construction
- [ ] Task 4: Add targeted tests for optional LLM fallback failure handling
- [ ] Task 5: Add CI checks for build and test verification

### Phase 5: Release and maintenance

- [ ] Task 1: Add a release checklist and handoff notes
- [ ] Task 2: Add versioning and changelog discipline
- [ ] Task 3: Revisit scope only through a new spec when new capabilities are proposed

## Current State

- The core MCP server is implemented and usable.
- The documentation system baseline is complete.
- The remaining work is integration hardening, CI, and release discipline.

## Reading Order

1. [project-roadmap.md](./project-roadmap.md)
2. [project-spec.md](./project-spec.md)
3. [agent-rules.md](./agent-rules.md)
4. [development-workflow.md](./development-workflow.md)
5. [architecture.md](./architecture.md)
6. [testing-and-release.md](./testing-and-release.md)
7. [documentation-policy.md](./documentation-policy.md)
