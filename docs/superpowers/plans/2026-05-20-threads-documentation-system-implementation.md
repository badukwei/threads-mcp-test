# Threads Documentation System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the approved project-specific documentation system for `threads-mcp-v1`, including long-term docs, hard agent rules, feature-spec and commit-log process docs, and operational checklists.

**Architecture:** The implementation is documentation-first and rules-driven. First establish the docs index and project-spec baseline, then write the hard rules and workflow contract, then fill in technical architecture and verification policy, and finally add documentation-governance and checklist artifacts so future work is gated by written process.

**Tech Stack:** Markdown, Git, existing TypeScript MCP project structure, existing npm scripts (`build`, `test`, `dev`, `start`)

---

## File Structure

### Existing files to modify

- `README.md`
  - Keep the repo overview accurate and point to the new docs entry point.
- `docs/README.md`
  - Replace the current minimal index with the approved reading-path design.
- `docs/architecture.md`
  - Replace the current lightweight draft with the approved complete architecture doc.
- `docs/development.md`
  - Existing draft file; migrate content into `docs/development-workflow.md`, then remove this file.
- `docs/project-history.md`
  - Existing draft file; either remove it or fold its valid content into the new docs set if still useful.

### New long-term docs to create

- `docs/project-spec.md`
- `docs/agent-rules.md`
- `docs/development-workflow.md`
- `docs/testing-and-release.md`
- `docs/documentation-policy.md`

### New change-driven docs and checklists to create

- `docs/checklists/commit-checklist.md`
- `docs/checklists/feature-spec-checklist.md`
- `docs/checklists/verification-checklist.md`

### Existing approved spec to preserve

- `docs/superpowers/specs/2026-05-20-threads-doc-system-design.md`

## Task 1: Rebuild the docs entry points and project baseline

**Files:**
- Modify: `README.md`
- Modify: `docs/README.md`
- Create: `docs/project-spec.md`

- [ ] **Step 1: Capture the current project facts that must anchor the new docs**

Run:

```bash
sed -n '1,260p' README.md
sed -n '1,260p' src/server.ts
sed -n '1,260p' src/config.ts
find src -maxdepth 3 -type f | sort
```

Expected:

- repo purpose is official Threads discovery only
- tools include search, classify, extract keywords, discover
- `.env` is auto-loaded through npm scripts
- current module layout matches the source tree

- [ ] **Step 2: Rewrite `docs/README.md` as the transitional docs entry point**

Task 1 exception:

- because Task 1 creates only `docs/project-spec.md` and later tasks create the rest of the approved documentation set, `docs/README.md` is allowed to be transitional in Task 1
- it must be truthful about what exists today
- it may point to the approved future document structure
- it must not pretend that later-task documents already exist
- the final authoritative docs map will be normalized in Task 6 after the referenced docs are created

Write this file content:

```md
# Documentation Map

This repository uses a rules-first documentation system.

This file is the entry point for the documentation that exists today, plus the approved documentation structure that follow-up tasks will add.

## Current docs

### Read first

1. [project-spec.md](./project-spec.md)
2. [architecture.md](./architecture.md)
3. [development.md](./development.md)
4. [project-history.md](./project-history.md)

### Current long-term docs

- [project-spec.md](./project-spec.md)
- [architecture.md](./architecture.md)
- [development.md](./development.md)
- [project-history.md](./project-history.md)

## Approved follow-up docs

The approved documentation design for this repository lives here:

- [superpowers/specs/2026-05-20-threads-doc-system-design.md](./superpowers/specs/2026-05-20-threads-doc-system-design.md)

Follow-up tasks are expected to add or replace the docs below:

### Planned reading order for AI / agents

1. [agent-rules.md](./agent-rules.md)
2. [project-spec.md](./project-spec.md)
3. [development-workflow.md](./development-workflow.md)
4. [architecture.md](./architecture.md)
5. [testing-and-release.md](./testing-and-release.md)
6. [documentation-policy.md](./documentation-policy.md)

### Planned reading order for human maintainers

1. [project-spec.md](./project-spec.md)
2. [development-workflow.md](./development-workflow.md)
3. [architecture.md](./architecture.md)
4. [testing-and-release.md](./testing-and-release.md)
5. [agent-rules.md](./agent-rules.md)
6. [documentation-policy.md](./documentation-policy.md)

### Planned long-term docs

- [project-spec.md](./project-spec.md)
- [agent-rules.md](./agent-rules.md)
- [development-workflow.md](./development-workflow.md)
- [architecture.md](./architecture.md)
- [testing-and-release.md](./testing-and-release.md)
- [documentation-policy.md](./documentation-policy.md)

### Planned change-driven docs

- `docs/features/` for pre-implementation feature specs
- `docs/logs/` for pre-commit development logs
- [checklists/commit-checklist.md](./checklists/commit-checklist.md)
- [checklists/feature-spec-checklist.md](./checklists/feature-spec-checklist.md)
- [checklists/verification-checklist.md](./checklists/verification-checklist.md)
```

- [ ] **Step 3: Write `docs/project-spec.md` from the approved structure**

Write this file content:

```md
# Project Spec

## Overview

`threads-mcp-v1` is a stdio-based MCP server for public Threads discovery using the official Threads API only.

## Project Goals

- expose official Threads keyword search through MCP
- provide lightweight classification and keyword extraction over returned posts
- provide a combined discovery workflow for search, filtering, ranking, and categorization

## Non-Goals

- posting or publishing to Threads
- account management
- scraping or unofficial APIs
- persistent storage

## Primary Use Cases

- search public Threads posts by keyword
- classify results into coarse topic buckets
- extract repeated keywords from result sets
- run a single discovery pipeline over recent or top results

## System Scope

The system covers MCP stdio server startup, official Threads API calls, in-memory analysis, and result shaping.

## Core Design Principles

- official API only
- stateless runtime
- explicit environment-driven configuration
- small modular tool handlers
- rule-based behavior first, optional LLM fallback second

## External Dependencies

- Threads API
- `@modelcontextprotocol/sdk`
- `zod`
- optional OpenAI-compatible API for classification fallback

## Runtime Model

The server starts through npm scripts, registers MCP tools, and waits on stdio. It does not expose HTTP endpoints and does not persist state.

## Architectural Constraints

- requires valid Threads user access token
- limited by data returned from official Threads search endpoint
- classification quality is bounded by rule-based taxonomy unless optional LLM fallback is configured

## Success Criteria

- contributors can identify project boundaries before editing
- agents can determine what the server does and does not do
- docs align with actual repo structure and scripts

## Current Limitations

- no live Threads integration tests
- no end-to-end MCP request tests
- no persistence layer
- no CI pipeline

## Future Evolution Boundaries

Future work may add richer discovery logic or stronger test coverage, but must not assume scraping, publishing, or account-management scope unless the project spec is explicitly updated first.
```

- [ ] **Step 4: Update top-level `README.md` to point to the new documentation contract**

Replace the current “Additional project documentation” section with:

```md
## Documentation

Project docs live under [docs/README.md](./docs/README.md).

If you are changing project behavior, architecture, workflow, or verification rules, read the docs index first instead of relying on this README alone.
```

- [ ] **Step 5: Verify Task 1 output**

Run:

```bash
sed -n '1,220p' docs/README.md
sed -n '1,260p' docs/project-spec.md
rg -n "Documentation" README.md
```

Expected:

- docs index truthfully distinguishes current docs from approved follow-up docs
- project spec matches current repo reality
- top-level README points to docs

- [ ] **Step 6: Commit Task 1**

Run:

```bash
git add README.md docs/README.md docs/project-spec.md
git commit -m "docs: establish docs entry points and project spec"
```

## Task 2: Write the hard rules and standard workflow contract

**Files:**
- Create: `docs/agent-rules.md`
- Create: `docs/development-workflow.md`

- [ ] **Step 1: Write `docs/agent-rules.md` with explicit hard gates**

Write this file content:

```md
# Agent Rules

## Purpose

This document defines mandatory operating rules for AI / agent contributors working in this repository.

## Rule Priority

If any lower-level note conflicts with this file, this file wins until the project owner updates it explicitly.

## Required Reading Order Before Any Change

1. `docs/README.md`
2. `docs/agent-rules.md`
3. Depending on the task:
   - `docs/project-spec.md`
   - `docs/development-workflow.md`
   - `docs/architecture.md`
   - `docs/testing-and-release.md`
   - `docs/documentation-policy.md`

## Allowed Change Scope

Agents may update code, tests, docs, and scripts only within the approved project scope.

## Forbidden Actions

- do not add scraping
- do not add publishing behavior
- do not change project scope implicitly
- do not commit secrets
- do not claim completion without fresh verification evidence
- do not start implementation for feature, behavior, or structural changes without a feature spec
- do not commit without a matching development log

## When Refactoring Is Allowed

Refactoring is allowed only when:

- it is required to implement the approved feature spec
- it reduces local complexity in files already being changed
- it does not silently expand project scope

## Documentation Update Rules

If a change affects behavior, architecture, workflow, verification rules, or documentation process, update the relevant long-term docs in the same change.

## Verification Requirements

Agents must follow `docs/testing-and-release.md` and cannot imply success without running the required checks for the change type.

## Git and Commit Rules

- every commit must have a corresponding file under `docs/logs/`
- each log must point to its related feature spec
- commits must not be created before the required verification has been recorded

## Rules For Environment and Secrets

- do not commit `.env`
- do not paste real tokens into docs or logs
- use placeholders when examples need secret-bearing fields

## Rules For API-Surface Changes

Changes to tool names, config names, or externally visible behavior require updates to:

- `docs/project-spec.md`
- `docs/architecture.md`
- `docs/development-workflow.md`
- top-level `README.md` if user-facing setup or behavior changes

## Rules For Tool Behavior Changes

Behavior changes require:

- approved feature spec
- verification plan
- matching development log

## Change Checklist For Agents

- read required docs
- create or confirm feature spec
- implement approved scope only
- run required verification
- write development log
- update long-term docs
- pass commit checklist
```

- [ ] **Step 2: Write `docs/development-workflow.md` as the executable process**

Write this file content:

```md
# Development Workflow

## Overview

This document defines the standard process for changing `threads-mcp-v1`.

## Local Setup

```bash
npm install
cp .env.example .env
```

Fill at least:

```env
THREADS_ACCESS_TOKEN=your_real_token
```

## Environment Setup

The npm scripts load `.env` automatically through Node `--env-file=.env`.

## Install and Build

```bash
npm run build
```

## Run in Dev Mode

```bash
npm run dev
```

## Run Compiled Server

```bash
npm run start
```

The process is a stdio MCP server and normally waits silently for input.

## Typical Change Workflow

1. Read the docs index and agent rules.
2. Determine whether the change affects feature behavior, structure, or workflow.
3. Create a feature spec in `docs/features/` if required.
4. Get approval for the feature spec.
5. Implement the change.
6. Run verification from `docs/testing-and-release.md`.
7. Write a development log in `docs/logs/`.
8. Update impacted long-term docs.
9. Pass `docs/checklists/commit-checklist.md`.
10. Commit.

## How To Add a New Tool

- update `src/tools/`
- register the tool in `src/server.ts`
- add or update tests if pure logic changes are introduced
- update architecture and project-spec docs if external behavior changes

## How To Modify Existing Tool Logic

- inspect the relevant tool file
- inspect supporting analysis or client files
- update docs if behavior changes
- verify with build, tests, and runtime startup as required

## How To Change Config or Env Behavior

- update `src/config.ts`
- update npm scripts if startup loading changes
- update setup docs and architecture docs

## Pre-Commit Workflow

- confirm feature spec exists if required
- confirm development log exists
- run required verification
- update long-term docs
- pass commit checklist

## Troubleshooting

- if dev/start appears silent, remember the stdio MCP server waits for input by design
- if token-based calls fail, confirm `.env` values and Threads API permissions

## Common Mistakes

- changing behavior without a feature spec
- committing without a development log
- treating README as the full spec
- claiming success without rerunning verification
```

- [ ] **Step 3: Verify Task 2 output**

Run:

```bash
sed -n '1,260p' docs/agent-rules.md
sed -n '1,260p' docs/development-workflow.md
rg -n "feature spec|development log|verification" docs/agent-rules.md docs/development-workflow.md
```

Expected:

- hard rules are explicit
- workflow sequence matches the approved design
- feature spec and commit log gates appear in both docs

- [ ] **Step 4: Commit Task 2**

Run:

```bash
git add docs/agent-rules.md docs/development-workflow.md
git commit -m "docs: define agent rules and development workflow"
```

## Task 3: Replace the architecture doc with the approved complete version

**Files:**
- Modify: `docs/architecture.md`

- [ ] **Step 1: Re-read the code paths the architecture doc must describe**

Run:

```bash
sed -n '1,260p' src/server.ts
sed -n '1,260p' src/clients/threads-client.ts
sed -n '1,260p' src/tools/threads-search-posts.ts
sed -n '1,260p' src/tools/threads-classify-posts.ts
sed -n '1,260p' src/tools/threads-extract-keywords.ts
sed -n '1,260p' src/tools/threads-discover.ts
sed -n '1,260p' src/analysis/classifier.ts
sed -n '1,260p' src/analysis/keywords.ts
sed -n '1,260p' src/analysis/ranking.ts
sed -n '1,260p' src/analysis/time.ts
```

Expected:

- enough detail to describe bootstrap, tool registration, client flow, analysis pipeline, and current tradeoffs without guessing

- [ ] **Step 2: Rewrite `docs/architecture.md` with repo-specific technical detail**

Write this file content:

```md
# Architecture

## Overview

`threads-mcp-v1` is a stdio MCP server that wraps official Threads keyword search and applies in-memory analysis on returned post data.

## Source Tree Map

- `src/server.ts` bootstraps the MCP server
- `src/config.ts` loads environment-driven configuration
- `src/clients/threads-client.ts` wraps official Threads API calls
- `src/tools/` contains MCP tool handlers
- `src/analysis/` contains pure analysis helpers
- `src/taxonomy/default-taxonomy.ts` contains rule-based topic buckets
- `src/types.ts` defines shared data shapes

## Module Responsibilities

`server.ts` wires the system. The client owns external API interaction. Tool files own MCP-facing input/output behavior. Analysis modules own classification, keyword extraction, ranking, and time normalization.

## Server Bootstrap Flow

1. load config
2. create MCP server
3. create Threads client
4. create optional OpenAI-compatible classifier
5. register MCP tools
6. connect stdio transport

## MCP Tool Registration Flow

The server registers:

- `threads_search_posts`
- `threads_classify_posts`
- `threads_extract_keywords`
- `threads_discover`

## Threads API Client Flow

The client accepts access token, base URL, and timeout. It constructs authenticated requests to the official Threads API and normalizes search results for downstream analysis.

## Classification Pipeline

Classification is two-stage:

1. rule-based taxonomy matching
2. optional LLM fallback for low-confidence cases

## Keyword Extraction Pipeline

Keyword extraction operates entirely in memory over returned post text and emits repeated keywords, counts, scores, and sample post IDs.

## Discovery Pipeline

`threads_discover` orchestrates:

1. search
2. time filtering
3. classification
4. keyword extraction
5. simple client-side ranking

## Data Shapes and Shared Types

Shared result types are centralized in `src/types.ts` so the client, tools, and analysis helpers do not invent incompatible shapes independently.

## Environment Variable Flow

Configuration values originate from `process.env`, populated through Node `--env-file=.env` in npm scripts. `src/config.ts` normalizes defaults before the rest of the server is created.

## Error Handling Strategy

The entrypoint catches fatal startup errors and exits non-zero. Runtime tool behavior should surface API and validation failures clearly through MCP responses rather than hiding them.

## Testing Boundaries

Current automated tests cover pure analysis helpers. The project does not yet have live Threads integration tests or end-to-end MCP stdio tests.

## Known Architectural Tradeoffs

- stateless runtime keeps deployment simple but provides no caching
- official API only is compliant but limits data access
- optional LLM fallback improves flexibility but introduces external dependency only when configured
- stdio transport is correct for MCP but appears silent during local runs
```

- [ ] **Step 3: Verify Task 3 output**

Run:

```bash
sed -n '1,260p' docs/architecture.md
rg -n "threads_search_posts|threads_discover|stdio|LLM fallback" docs/architecture.md
```

Expected:

- architecture doc references the real tools and runtime behavior
- no generic or speculative claims appear

- [ ] **Step 4: Commit Task 3**

Run:

```bash
git add docs/architecture.md
git commit -m "docs: expand architecture documentation"
```

## Task 4: Write testing, release, and documentation-governance rules

**Files:**
- Create: `docs/testing-and-release.md`
- Create: `docs/documentation-policy.md`

- [ ] **Step 1: Write `docs/testing-and-release.md`**

Write this file content:

```md
# Testing and Release

## Overview

This document defines the verification and handoff gates for `threads-mcp-v1`.

## Verification Philosophy

No completion claim without fresh verification evidence.

## Minimum Verification Matrix

- docs-only change: verify affected docs and links
- startup/config/script change: build + startup verification
- analysis logic change: build + relevant tests + startup verification
- behavior change affecting tools: build + tests where applicable + startup verification + doc updates

## Build Verification

```bash
npm run build
```

## Test Verification

```bash
npm test
```

Run when pure logic in `src/analysis/` changes or when existing tests should cover the change.

## Runtime Startup Verification

```bash
npm run dev
```

or

```bash
npm run start
```

Successful startup means the process launches without immediate fatal error and waits as a stdio MCP server.

## When Manual Verification Is Required

Manual verification is required when behavior changes are not covered by existing tests or when docs and workflow rules are being changed.

## When API-Level Verification Is Required

If a change modifies the Threads client request construction or API-facing behavior, perform a targeted API-level check when credentials are available.

## Pre-Commit Checks

- feature spec exists if required
- development log exists
- long-term docs updated if needed
- required verification completed

## Pre-Release Checks

- build succeeds
- current docs match actual scripts and scope
- known gaps remain documented honestly

## How To Record Verification Results

Record verification in the matching `docs/logs/...md` file with exact commands and observed status.

## Known Gaps in Current Test Coverage

- no live Threads integration tests
- no end-to-end MCP stdio tests
- no CI automation
```

- [ ] **Step 2: Write `docs/documentation-policy.md`**

Write this file content:

```md
# Documentation Policy

## Purpose

This document defines how project documentation is maintained.

## Documentation Set

The authoritative docs are:

- `docs/project-spec.md`
- `docs/agent-rules.md`
- `docs/development-workflow.md`
- `docs/architecture.md`
- `docs/testing-and-release.md`
- `docs/documentation-policy.md`
- `docs/README.md`
- `docs/features/`
- `docs/logs/`
- `docs/checklists/`

## Source of Truth Rules

Each topic should have one authoritative home. Other docs may summarize or link, but should not duplicate full rule sets.

## When Each File Must Be Updated

- `project-spec.md`: project goals, scope, non-goals, boundaries, or design principles change
- `agent-rules.md`: agent operating rules or hard gates change
- `development-workflow.md`: setup, run, or change process changes
- `architecture.md`: module boundaries, runtime flow, or pipeline structure changes
- `testing-and-release.md`: verification gates or release expectations change
- `documentation-policy.md`: documentation governance changes

## How To Avoid Duplication

- summarize and link instead of copying full sections
- keep detailed rules only in their source-of-truth document

## Writing Style Rules

- write in Chinese-first prose with English technical identifiers preserved
- prefer direct, operational wording over abstract narrative
- do not claim functionality that does not exist

## Language Rules

- doc prose may be Chinese
- file names, commands, environment variables, tools, modules, and APIs stay in original technical form

## Change Logging Rules

- every meaningful change must have a feature spec if required
- every commit must have a matching development log

## Review Expectations

- docs should be reviewed alongside behavior and workflow changes
- spec changes should be approved before implementation when they alter process or scope

## Documentation Debt Policy

If code and docs diverge, the change is incomplete until the relevant docs are updated or an explicit temporary gap is recorded.
```

- [ ] **Step 3: Verify Task 4 output**

Run:

```bash
sed -n '1,260p' docs/testing-and-release.md
sed -n '1,260p' docs/documentation-policy.md
rg -n "feature spec|development log|source of truth|verification" docs/testing-and-release.md docs/documentation-policy.md
```

Expected:

- verification policy is actionable
- documentation governance maps each doc to a trigger condition

- [ ] **Step 4: Commit Task 4**

Run:

```bash
git add docs/testing-and-release.md docs/documentation-policy.md
git commit -m "docs: add verification and documentation policy"
```

## Task 5: Add checklists and retire obsolete draft docs

**Files:**
- Create: `docs/checklists/commit-checklist.md`
- Create: `docs/checklists/feature-spec-checklist.md`
- Create: `docs/checklists/verification-checklist.md`
- Delete: `docs/development.md`
- Delete: `docs/project-history.md`

- [ ] **Step 1: Write `docs/checklists/commit-checklist.md`**

Write this file content:

```md
# Commit Checklist

- [ ] feature spec exists when the change affects feature behavior, structure, or workflow
- [ ] feature spec has been approved
- [ ] development log exists for this commit
- [ ] development log links to the related feature spec
- [ ] required long-term docs are updated
- [ ] required verification has been run
- [ ] secrets are not included in staged changes
- [ ] commit scope matches documented change scope
```

- [ ] **Step 2: Write `docs/checklists/feature-spec-checklist.md`**

Write this file content:

```md
# Feature Spec Checklist

- [ ] problem or goal is stated clearly
- [ ] scope is explicit
- [ ] non-goals are explicit
- [ ] affected files or modules are named
- [ ] risks are called out
- [ ] verification plan is listed
- [ ] required doc updates are listed
- [ ] approval status is recorded
```

- [ ] **Step 3: Write `docs/checklists/verification-checklist.md`**

Write this file content:

```md
# Verification Checklist

- [ ] identified the minimum required verification for the change type
- [ ] ran `npm run build` when required
- [ ] ran `npm test` when required
- [ ] ran startup verification when required
- [ ] recorded verification commands and outcome in the development log
- [ ] did not claim completion before verification
```

- [ ] **Step 4: Remove obsolete draft docs after confirming their content is superseded**

Run:

```bash
sed -n '1,220p' docs/development.md
sed -n '1,220p' docs/project-history.md
```

Expected:

- any still-useful content has already been migrated or intentionally superseded by the new docs

Then run:

```bash
rm docs/development.md docs/project-history.md
```

- [ ] **Step 5: Verify Task 5 output**

Run:

```bash
find docs/checklists -maxdepth 1 -type f | sort
test ! -f docs/development.md && echo "docs/development.md removed"
test ! -f docs/project-history.md && echo "docs/project-history.md removed"
```

Expected:

- all three checklist files exist
- the two obsolete draft docs are gone

- [ ] **Step 6: Commit Task 5**

Run:

```bash
git add docs/checklists docs
git commit -m "docs: add operational checklists and clean draft docs"
```

## Task 6: Final verification and implementation handoff

**Files:**
- Review: `README.md`
- Review: `docs/README.md`
- Review: `docs/project-spec.md`
- Review: `docs/agent-rules.md`
- Review: `docs/development-workflow.md`
- Review: `docs/architecture.md`
- Review: `docs/testing-and-release.md`
- Review: `docs/documentation-policy.md`
- Review: `docs/checklists/*.md`

- [ ] **Step 1: Run final repo-wide documentation verification**

Run:

```bash
rg -n "TODO|TBD|implement later|fill in details|Similar to Task" docs README.md
npm run build
```

Expected:

- no placeholder planning text remains in the final docs
- build still succeeds after doc restructuring

- [ ] **Step 2: Review git diff for only intended documentation changes**

Run:

```bash
git diff --stat HEAD~5..HEAD
git status --short
```

Expected:

- only intended doc updates remain for the documentation-system implementation
- no accidental source-code or secret changes are present

- [ ] **Step 3: Write a final feature spec and commit-log usage note in the next development task**

Create the first real change-driven documents for the next feature after this documentation baseline is merged. Do not fabricate them for this plan itself unless the implementation work is explicitly being tracked as a feature under the new rules.

- [ ] **Step 4: Commit Task 6**

Run:

```bash
git commit --allow-empty -m "docs: verify documentation system rollout"
```

Expected:

- only create this empty commit if a verification checkpoint commit is desired by the project owner
```
