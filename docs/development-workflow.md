# Development Workflow

## Overview

This document defines the standard change process for `threads-mcp-v1`.

Until `docs/development.md` is removed, this file overrides it for workflow and process guidance. Treat `docs/development.md` as a legacy draft if the two documents differ.

It is repo-specific. It assumes the current codebase:

- is a stdio MCP server
- starts from `src/server.ts`
- loads runtime config from environment variables in `src/config.ts`
- exposes four tools registered in `src/server.ts`
- uses the official Threads keyword search API through `src/clients/threads-client.ts`
- keeps analysis logic in pure helpers under `src/analysis/`
- keeps shared data shapes in `src/types.ts`

Use this workflow when changing code, scripts, or project documentation.

## Documentation Rollout Fallback Rule

During the approved documentation-system rollout, some referenced long-term docs or change-driven artifact locations may not exist yet.

If a required artifact such as `docs/testing-and-release.md`, `docs/documentation-policy.md`, `docs/features/`, or `docs/logs/` is missing, contributors must do exactly one of the following:

1. create the missing artifact as part of the approved rollout task that owns it
2. fall back to the approved rollout spec and implementation plan for that missing area, and say explicitly that the fallback was used

Do not silently skip the gate, invent a substitute source of truth, or treat the rollout fallback as approval for unrelated product or code changes.

The rollout fallback ends when both of the following are true:

1. the referenced long-term docs and required artifact locations exist in the repository
2. the explicit transitional-rollout note has been removed from `docs/README.md`

## Before You Change Anything

1. Read `docs/README.md`.
2. Read `docs/agent-rules.md`.
3. Read the source-of-truth docs that match the task.
4. Inspect the current worktree so you do not overwrite someone else’s edits.
5. Decide whether the change is documentation-only, internal-only, or externally visible.

If the change affects feature behavior, tool behavior, architecture, workflow, or externally visible setup, create or confirm an approved feature spec in `docs/features/` before implementation.

Spec-required changes in this repository include:

- new features
- externally visible behavior changes
- MCP tool additions, removals, renames, input-schema changes, or output-shape changes
- environment variable name or default changes
- workflow or repository-process changes that alter contributor gates or required artifacts
- structural or architectural changes that change module responsibilities, startup flow, or project boundaries

Trivial wording fixes, formatting cleanups, and other docs-only clarifications that do not change behavior, process, architecture, or scope do not require a feature spec.

For this repository today, the approved documentation-system spec and implementation plan are the authority for creating the missing documentation set. They are not a blanket substitute for future feature specs.

## Local Setup

Prerequisites:

- Node.js 20.6 or newer
- npm
- a valid Threads user access token with keyword-search permission

Why this minimum is concrete:

- the npm scripts use `node --env-file`, which requires modern Node support
- the repo uses Node's built-in test runner via `node --test`
- the repo currently targets `@types/node` 22.x in development dependencies, so Node 20.6+ is the practical minimum and Node 22.x is the closest explicitly targeted Node API surface reflected in the repo metadata

Install dependencies:

```bash
npm install
```

Create local environment config:

```bash
cp .env.example .env
```

Fill in at least:

```env
THREADS_ACCESS_TOKEN=your_real_token
```

Optional values currently supported by the repo:

```env
THREADS_API_BASE_URL=https://graph.threads.net
THREADS_DEFAULT_LIMIT=25
THREADS_TIMEOUT_MS=15000
LLM_API_KEY=
LLM_API_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4o-mini
```

## Environment and Startup Model

The repository does not use a separate config loader package.

Current behavior:

- `npm run dev` runs `node --env-file=.env --import tsx src/server.ts`
- `npm run start` runs `node --env-file=.env dist/server.js`
- `src/config.ts` reads values from `process.env` and applies defaults

Implications:

- `.env` is loaded automatically only through the npm scripts
- running `node`, `tsx`, or `dist/server.js` manually may bypass the expected env-file setup
- changing env names or defaults is an API-surface change for this repo
- `npm run start` depends on `dist/server.js`, so it is only meaningful after `npm run build`

## Core Commands

Install:

```bash
npm install
```

Build:

```bash
npm run build
```

Run tests:

```bash
npm test
```

Run in development:

```bash
npm run dev
```

Run compiled server:

```bash
npm run start
```

Expected runtime behavior:

- `dev` and `start` launch a stdio MCP server
- a healthy process may appear quiet after startup
- “silent and waiting” is normal for this server
- fatal startup issues are printed to stderr and exit the process
- tool handlers are only exercised by MCP requests; a clean startup does not prove downstream Threads API behavior

## Repository Change Map

Use this map to identify where changes belong.

Change search input normalization or time filters:

- `src/tools/threads-search-posts.ts`
- `src/analysis/time.ts`
- possibly `src/clients/threads-client.ts`
- corresponding tests: `src/analysis/time.test.ts`

Change classification behavior:

- `src/tools/threads-classify-posts.ts`
- `src/analysis/classifier.ts`
- `src/taxonomy/default-taxonomy.ts`
- corresponding tests: `src/analysis/classifier.test.ts`

Change keyword extraction:

- `src/tools/threads-extract-keywords.ts`
- `src/analysis/keywords.ts`
- corresponding tests: `src/analysis/keywords.test.ts`

Change discovery orchestration or ranking:

- `src/tools/threads-discover.ts`
- `src/analysis/ranking.ts`
- supporting analysis modules as needed
- corresponding tests: `src/analysis/ranking.test.ts`

Change startup, tool registration, or dependency wiring:

- `src/server.ts`
- `src/config.ts`
- `package.json`
- and possibly `.env.example` plus setup docs if env behavior changed

Change external Threads request behavior:

- `src/clients/threads-client.ts`

## Standard Workflow

Follow this sequence unless the user explicitly narrows the task.

1. Confirm the task scope and which docs govern it.
2. Inspect the current code paths and worktree state.
3. Decide whether a feature spec is required.
4. If required, create or update the approved feature spec in `docs/features/` before code changes.
5. Make the smallest set of edits that satisfies the approved scope.
6. Update long-term docs in the same change if the behavior, workflow, or architecture changed.
7. Run the required verification commands for the exact change.
8. Review your own diff for accidental scope creep or inaccurate docs.
9. Write the matching development log in `docs/logs/` before commit.
10. Commit only after the documentation and verification gates are satisfied.

For docs tasks, replace implementation steps with direct document edits, but keep the same truthfulness, verification, and self-review gates.

## Workflow by Change Type

### Docs-only changes

Use this path when changing documentation without changing runtime behavior.

1. Verify the docs reflect current code and scripts.
2. Update only the necessary docs.
3. Run any plan-required verification commands.
4. Re-read the edited files to catch contradictions or stale statements.
5. If the docs describe commands, scripts, defaults, or file ownership, verify them against the repo before claiming accuracy.

### Pure analysis changes

This includes changes under `src/analysis/` or taxonomy updates that do not alter startup wiring.

1. Update the relevant helper module.
2. Update or add tests under `src/**/*.test.ts`.
3. Run `npm run build`.
4. Run `npm test`.
5. Update docs if the tool contract or behavior changed.

### Tool behavior changes

This includes search, classify, keyword, or discover behavior changes.

1. Read the relevant tool file and its supporting helper modules first.
2. Keep input-schema and output-shape changes explicit.
3. Update the tool wiring only if required.
4. Run `npm run build`.
5. Run `npm test`.
6. Run at least one startup check with `npm run dev` or `npm run start`.
7. Update `README.md` and long-term docs if external behavior changed.

If the change is isolated to tool handler formatting or wiring and no unit tests cover it directly, call out that limitation in your verification notes instead of pretending test coverage exists.

### Config or script changes

This includes `src/config.ts`, `.env.example`, or `package.json` script changes.

1. Treat env names, defaults, and script behavior as external contract.
2. Update setup documentation in the same change.
3. Run `npm run build`.
4. Run `npm test` if runtime code depends on the changed config behavior.
5. Run startup validation with the affected script commands.

## How To Add a New Tool

Adding a tool is not just adding a file under `src/tools/`.

Required process:

1. Write or confirm an approved feature spec because this changes the external MCP surface.
2. Define the tool’s purpose, boundaries, and expected inputs and outputs.
3. Implement the tool module under `src/tools/`.
4. Add any supporting logic under `src/analysis/`, `src/clients/`, `src/taxonomy/`, or `src/types.ts` as needed.
5. Register the tool in `src/server.ts`.
6. Add or update tests for the pure logic that the new tool depends on. If the tool introduces non-trivial normalization, ranking, or transformation logic, keep that logic in testable helpers rather than burying it entirely inside the MCP registration file.
7. Update `README.md`, `docs/project-spec.md`, `docs/architecture.md`, and this file if the new tool changes the repo contract.
8. Run full verification for a behavior change.

## How To Modify Existing Tool Logic

Use this path when editing one of:

- `src/tools/threads-search-posts.ts`
- `src/tools/threads-classify-posts.ts`
- `src/tools/threads-extract-keywords.ts`
- `src/tools/threads-discover.ts`

Process:

1. Read the tool file.
2. Read the helper modules it depends on.
3. Determine whether the change is internal or externally visible.
4. Keep normalization, ranking, classification, and keyword changes isolated to the right layer when possible.
5. Add or update tests for the changed logic if the logic is testable in isolation.
6. Update docs when callers would observe different behavior.
7. Run build, tests, and runtime validation as required.

Repo-specific boundary rule:

- prefer editing `src/analysis/*` for ranking, keyword, time-filter, or classification rules
- prefer editing `src/tools/*` for MCP schema, orchestration, and response shaping
- prefer editing `src/clients/threads-client.ts` for Threads request/response mapping
- prefer editing `src/config.ts` for env parsing and defaults

## How To Change Config or Env Behavior

Current config is owned by `src/config.ts` and consumed from `src/server.ts`.

When changing config behavior:

1. Update `src/config.ts`.
2. Update `.env.example` if a new variable or default needs to be documented.
3. Update `package.json` only if startup command behavior changes.
4. Update `README.md` and this workflow doc for setup changes.
5. Update architecture or testing docs if the verification path changes.
6. Run `npm run build`.
7. Run the affected startup command fresh.

## Verification Workflow

Pick the smallest complete command set that proves the change.

Until `docs/testing-and-release.md` exists, this section is the temporary verification source of truth for the repository. When that file is created, move the detailed matrix there and keep only high-level workflow references here.

Current repo commands:

```bash
npm run build
npm test
npm run dev
npm run start
```

Recommended matrix:

- docs-only task: verify the edited docs directly, plus any commands required by the approved plan
- pure logic change: `npm run build` and `npm test`
- server wiring change: `npm run build`, `npm test`, and `npm run dev` or `npm run start`
- env or script change: `npm run build` and the affected startup command
- compiled-startup check: run `npm run build` immediately before `npm run start`

Verification rules:

- rerun commands in the current session
- read the full output and exit code
- report failures exactly
- do not say a change is complete because a previous run once passed

When a verification command is intentionally skipped:

- state exactly why it was not needed for the current task
- state what evidence you used instead
- do not broaden that exception beyond the current task

## Pre-Commit Workflow

Before a commit exists, confirm all of the following:

1. feature spec created and approved if required
2. implementation matches approved scope
3. relevant long-term docs updated
4. verification rerun and results captured
5. development log written in `docs/logs/`
6. no unrelated concurrent edits were included by accident

If any item is missing, the change is not ready to commit.

## Troubleshooting

`npm run dev` or `npm run start` looks stuck:

- this is usually normal stdio-server behavior
- check whether the process is simply waiting for MCP input
- only treat it as failure if it exits or prints a fatal error

Threads API requests fail immediately:

- confirm `.env` exists
- confirm `THREADS_ACCESS_TOKEN` is set
- confirm the token has the required Threads permission

Build passes but runtime fails:

- check for missing `.env` values
- confirm the command was run through the npm scripts
- inspect recent changes in `src/server.ts`, `src/config.ts`, and `package.json`

`npm run start` fails because `dist/server.js` is missing:

- run `npm run build`
- confirm `tsconfig.json` still outputs to `dist/`
- confirm the failure is not caused by concurrent edits to `package.json`

Tests pass but behavior still changed:

- current tests cover pure logic only
- there are no live Threads integration tests or end-to-end MCP tests yet
- update docs and run startup validation when changing tool wiring or config

## Common Mistakes

- changing tool behavior without an approved feature spec
- updating README but not the source-of-truth docs
- treating quiet stdio startup as a hang
- changing env defaults without updating setup docs
- making search, classification, or ranking edits without checking the helper modules they depend on
- claiming completion without rerunning verification
- committing without a matching development log
