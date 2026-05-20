# Agent Rules

## Purpose

This document defines the hard operating rules for AI and agent contributors working in `threads-mcp-v1`.

These rules exist to stop undocumented scope changes, weak verification, and casual edits to a repository that is intentionally small and narrowly scoped.

## Rule Priority

Apply instructions in this order:

1. direct user or project-owner instruction
2. this file
3. the rest of the project documentation
4. local habits or default agent behavior

If a lower-level note conflicts with this file, follow this file until the project owner updates it explicitly.

## Documentation Rollout Fallback Rule

During the approved documentation-system rollout, some referenced long-term docs or change-driven artifact locations may not exist yet.

If a required artifact such as `docs/testing-and-release.md`, `docs/documentation-policy.md`, `docs/features/`, or `docs/logs/` is missing, contributors must do exactly one of the following:

1. create the missing artifact as part of the approved rollout task that owns it
2. fall back to the approved rollout spec and implementation plan for that missing area, and say explicitly that the fallback was used

Do not silently skip the gate, invent a substitute source of truth, or treat the rollout fallback as approval for unrelated product or code changes.

The rollout fallback ends when both of the following are true:

1. the referenced long-term docs and required artifact locations exist in the repository
2. the explicit transitional-rollout note has been removed from `docs/README.md`

## Hard Gates

Agents must not proceed past any of the following gates until the condition is satisfied:

1. Read `docs/README.md` before making any meaningful change.
2. Read this file before editing code, scripts, or long-term docs.
3. Read the most relevant source-of-truth docs for the task before editing.
4. Do not implement a spec-required change without an approved feature spec in `docs/features/`.
5. Do not claim success, completion, or readiness without fresh verification evidence for the exact change made.
6. Do not create a commit without a matching development log in `docs/logs/`.
7. Do not change project scope implicitly through refactoring, convenience helpers, or “small” tool behavior tweaks.

The current documentation-system rollout is a special case:

- work explicitly authorized by `docs/superpowers/specs/2026-05-20-threads-doc-system-design.md`
- and `docs/superpowers/plans/2026-05-20-threads-documentation-system-implementation.md`

counts as approved scope for creating the documentation system itself. Do not use that exception for unrelated product or code changes.

## Required Reading Order Before Any Change

### Always

1. `docs/README.md`
2. `docs/agent-rules.md`

### Then read by task type

- Scope or product behavior: `docs/project-spec.md`
- Day-to-day implementation process: `docs/development-workflow.md`
- Internal module boundaries and runtime flow: `docs/architecture.md`
- Verification expectations: `docs/testing-and-release.md`
- Documentation ownership or update policy: `docs/documentation-policy.md`

If one of these repo docs or artifact locations is missing during the approved documentation rollout, apply the documentation rollout fallback rule in this file instead of guessing.

Do not rely on `README.md` alone for behavior, workflow, or architecture decisions.

## Allowed Change Scope

Agents may change only what is needed for the approved task within the current repository scope:

- TypeScript source under `src/`
- tests under `src/**/*.test.ts`
- documentation under `docs/`
- setup and build scripts already defined in `package.json`

Changes must stay inside the current project boundary:

- official Threads keyword-search discovery only
- stdio MCP server only
- in-memory analysis only
- optional OpenAI-compatible fallback only for low-confidence classification

Docs-only work that is part of the approved documentation rollout may create the missing long-term docs and checklists, but must stay truthful to the current repository state.

## When a Feature Spec Is Required

The following changes require an approved feature spec in `docs/features/` before implementation:

- any new feature
- any externally visible behavior change
- any MCP tool addition, removal, rename, input-schema change, or output-shape change
- any environment variable name or default change
- any workflow or repository-process change that alters contributor gates or required artifacts
- any structural or architectural change that changes module responsibilities, startup flow, or project boundaries

Trivial wording fixes, formatting cleanups, and other docs-only clarifications that do not change behavior, process, architecture, or scope do not require a feature spec.

## Forbidden Actions

Agents must not:

- add scraping or unofficial Threads access
- add posting, publishing, or account-management features
- add persistence, background workers, or HTTP server behavior without an approved spec
- rename tools, environment variables, or externally visible behavior without updating the required docs
- commit secrets, real tokens, or copied `.env` values
- describe unimplemented workflow, coverage, or release automation as if it already exists
- skip required verification because a change “looks safe”
- make unrelated cleanup edits in files touched only for context
- overwrite or revert work that appears to come from another person unless explicitly instructed

## When Refactoring Is Allowed

Refactoring is allowed only when at least one of these is true:

- it is required to implement an approved feature spec
- it reduces local complexity inside files already being changed
- it fixes a correctness or maintainability issue directly blocking the approved task

Refactoring is not allowed when it:

- expands project scope
- changes tool behavior without calling it a behavior change
- rewrites unrelated areas for style alone
- uses documentation work as cover for code or scope changes

## Documentation Update Rules

Update long-term docs in the same change when the work affects:

- project behavior or scope
- tool inputs or outputs
- architecture or module boundaries
- setup, scripts, or environment handling
- verification expectations
- documentation process or repository workflow

If the change is governed by a feature spec or development log, keep those documents aligned with what actually shipped.

## Verification Requirements

Agents must follow the current repo verification path for the change they made.

Minimum rule:

- no success claim without performing the relevant verification steps in the current session
- use the smallest complete verification set that proves the exact change
- follow the current verification matrix in `docs/development-workflow.md` until `docs/testing-and-release.md` exists
- once `docs/testing-and-release.md` exists, it becomes the verification source of truth

For docs-only tasks, direct repository and document inspection is an allowed verification step unless the approved plan requires command-based verification as well.

If a required verification step cannot be run, say so explicitly and do not imply completion.

## Git and Commit Rules

Before any commit:

1. ensure the change matches approved scope
2. ensure required docs are updated
3. ensure verification was rerun and recorded
4. ensure a matching development log exists in `docs/logs/`

Commit rules:

- one commit must map to one development log entry or a clearly related grouped log
- the log must reference the feature spec that authorized the change
- do not commit generated noise or unrelated worktree changes just to “keep things clean”

If the repository is in the middle of the approved documentation-system rollout and the required log location does not exist yet, create the log in the intended location before committing rather than skipping the log requirement.

If the current task explicitly forbids committing, follow the task instruction. The standing commit rules in this file still define the repository policy for tasks that do allow commits.

## Rules for Environment and Secrets

- never commit `.env`
- never paste live tokens into docs, issues, logs, tests, or examples
- use `.env.example`-style placeholders for setup documentation
- treat `THREADS_ACCESS_TOKEN` and `LLM_API_KEY` as secrets even when examples mention them by name

## Rules for API-Surface Changes

The following count as API-surface changes in this repo:

- MCP tool name changes
- MCP tool input-schema changes
- MCP tool output-shape changes
- environment variable name or default changes
- startup-script behavior changes

These changes require:

1. an approved feature spec
2. matching verification evidence
3. updates to every affected source-of-truth doc

At minimum, review updates to:

- `README.md`
- `docs/project-spec.md`
- `docs/development-workflow.md`
- `docs/architecture.md`
- `docs/testing-and-release.md`

## Rules for Tool Behavior Changes

Behavior changes include:

- new filters or search normalization rules
- changed classification rules or fallback behavior
- changed keyword extraction behavior
- changed ranking logic
- changed error behavior visible to tool callers

Required gates:

1. approved feature spec
2. implementation limited to approved scope
3. verification appropriate to the affected modules
4. development log written before commit
5. long-term docs updated if the external contract changed

## Concurrency and Shared-Repo Rules

This repository may be edited by more than one contributor at the same time.

Agents must:

- inspect the current worktree before editing
- avoid reverting unrelated changes
- narrow edits to owned files when working from a task allocation
- read existing uncommitted content in owned files before replacing it
- stop and ask for direction if concurrent edits conflict with the assigned task

## Agent Change Checklist

Before handing work off for commit, confirm all of the following:

1. I read the required docs for this task.
2. I stayed inside the current project scope.
3. I confirmed whether a feature spec was required.
4. I changed only the files needed for the approved task.
5. I updated long-term docs if behavior, workflow, or architecture changed.
6. I performed the required verification steps for this task, including commands where required.
7. I reported results based on fresh evidence, not assumption.
8. I preserved unrelated work from other contributors.
9. I confirmed that a matching development log is required before commit.
