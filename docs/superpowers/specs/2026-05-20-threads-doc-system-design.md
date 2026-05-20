# Threads MCP v1 Documentation System Design

## Overview

This document defines the documentation system for the current `threads-mcp-v1` project.

The goal is not to create generic MCP templates. The goal is to define a project-specific documentation structure and operating rules for this repository so that:

- AI / agent contributors have strict rules and cannot modify the project casually
- human engineers can understand the system without reverse-engineering the codebase every time
- every feature change is specified before implementation
- every commit is traceable through a development log and verification record

This design document is the approval gate for the documentation system itself. The long-term documents and change-driven documents described here should not be treated as complete until they are written as separate files after this spec is reviewed and approved.

## Primary Goal

The primary goal of the documentation system is:

- provide explicit operating constraints for AI / agent contributors so that they do not make undocumented or weakly verified changes

Secondary goals:

- reduce onboarding cost for human maintainers
- preserve design intent and current architectural boundaries
- create a repeatable development and verification process for this repository

## Scope

This documentation system applies only to the current repository:

- `threads-mcp-v1`

It governs:

- project-level design documentation
- AI / agent operating rules
- development workflow documentation
- testing and verification rules
- documentation maintenance rules
- feature-spec requirements before implementation
- commit-log requirements before commit

It does not attempt to define:

- a general-purpose MCP project standard
- a reusable org-wide documentation framework
- release automation or CI implementation details that do not yet exist

## Non-Goals

This design does not:

- invent functionality that is not present in the codebase
- describe unimplemented features as if they exist
- replace code review or verification with documentation alone
- require speculative documentation for every trivial wording change unless the change affects behavior, structure, workflow, or rules

## Audience

This documentation system is designed for all of the following:

- AI / agent contributors
- human engineers taking over the project
- the current project owner when returning later

Priority order:

1. AI / agent operational clarity
2. human maintainer readability

## Design Principles

The documentation system should follow these principles:

1. Rules and explanation must be separated.
   - Hard rules should not be buried inside architecture prose.
2. Design and operations must be separated.
   - System intent and system operation are different concerns.
3. Long-lived documents and change-driven documents must both exist.
   - Static project docs alone are not enough.
4. Feature work must be specified before code changes.
   - No implementation-first behavior for meaningful changes.
5. Commits must be traceable.
   - Every commit should have a corresponding development log.
6. Verification requirements must be explicit.
   - No implied completion without fresh evidence.
7. Documentation must have single sources of truth.
   - Duplication should be minimized and controlled.

## Documentation Model

The system uses two document layers.

### A. Long-Term Documents

These documents describe the standing rules and structure of the project.

1. `docs/project-spec.md`
2. `docs/agent-rules.md`
3. `docs/development-workflow.md`
4. `docs/architecture.md`
5. `docs/testing-and-release.md`
6. `docs/documentation-policy.md`
7. `docs/README.md`

### B. Change-Driven Documents

These documents are created as part of ongoing work.

1. `docs/features/`
2. `docs/logs/`
3. `docs/checklists/`

This spec itself is stored under:

- `docs/superpowers/specs/`

## Long-Term Documents

### `docs/project-spec.md`

Purpose:

- define what the project is, what it is for, and what its boundaries are

Required content:

- overview
- project goals
- non-goals
- primary use cases
- system scope
- core design principles
- external dependencies
- runtime model
- architectural constraints
- success criteria
- current limitations
- future evolution boundaries

Source-of-truth role:

- project goals, scope, non-goals, and design principles

### `docs/agent-rules.md`

Purpose:

- define mandatory rules for AI / agent contributors

Required content:

- purpose
- rule priority
- required reading order before any change
- allowed change scope
- forbidden actions
- when refactoring is allowed
- documentation update rules
- verification requirements
- git and commit rules
- rules for environment and secrets
- rules for API-surface changes
- rules for tool behavior changes
- change checklist for agents

Source-of-truth role:

- AI / agent behavioral rules and hard gates

### `docs/development-workflow.md`

Purpose:

- define the standard way to work in this repository

Required content:

- overview
- local setup
- environment setup
- install and build
- run in dev mode
- run compiled server
- typical change workflow
- how to add a new tool
- how to modify existing tool logic
- how to change config or env behavior
- pre-commit workflow
- troubleshooting
- common mistakes

Source-of-truth role:

- standard development and implementation process

### `docs/architecture.md`

Purpose:

- explain how the current codebase is organized and how data flows through it

Required content:

- overview
- source tree map
- module responsibilities
- server bootstrap flow
- MCP tool registration flow
- Threads API client flow
- classification pipeline
- keyword extraction pipeline
- discovery pipeline
- data shapes and shared types
- environment variable flow
- error handling strategy
- testing boundaries
- known architectural tradeoffs

Source-of-truth role:

- internal structure, module boundaries, runtime flow, and key tradeoffs

### `docs/testing-and-release.md`

Purpose:

- define how changes are verified and what gates exist before commit or release

Required content:

- overview
- verification philosophy
- minimum verification matrix
- build verification
- test verification
- runtime startup verification
- when manual verification is required
- when API-level verification is required
- pre-commit checks
- pre-release checks
- how to record verification results
- known gaps in current test coverage

Source-of-truth role:

- verification and release-preparation rules

### `docs/documentation-policy.md`

Purpose:

- define how project documentation is maintained

Required content:

- purpose
- documentation set
- source of truth rules
- when each file must be updated
- how to avoid duplication
- writing style rules
- language rules
- change logging rules
- review expectations
- documentation debt policy

Source-of-truth role:

- documentation governance rules

### `docs/README.md`

Purpose:

- provide a documentation index and reading entry point

Required content:

- documentation map
- recommended reading paths
- for new human maintainers
- for AI / agents
- for feature work
- for behavior fixes
- for release preparation

Source-of-truth role:

- documentation navigation only

It should not become the source of truth for rules, architecture, or verification details.

## Change-Driven Documents

### `docs/features/`

Purpose:

- define a feature or behavior/structure change before implementation

This is a hard requirement for:

- feature changes
- behavior changes
- structural changes

Template shape:

- overview
- goal
- scope
- non-goals
- affected files
- design notes
- risks
- verification plan
- required doc updates
- approval status

Hard rule:

- no implementation may begin without a corresponding feature spec

Relationship rule:

- one feature spec may map to multiple commits

### `docs/logs/`

Purpose:

- record each commit-sized unit of work

Template shape:

- summary
- related feature spec
- changed files
- what changed
- why
- verification run
- doc updates
- remaining gaps

Hard rule:

- every commit must have a corresponding development log before the commit is made

Relationship rule:

- every development log must point back to its related feature spec
- multiple development logs may point to the same feature spec

### `docs/checklists/`

Purpose:

- make the process executable instead of memory-based

Required checklist files:

- `commit-checklist.md`
- `feature-spec-checklist.md`
- `verification-checklist.md`

Expected role:

- agents and humans should use these as operational gates rather than relying on recall

## Reading Order

### AI / Agent Reading Order

Before making changes, an AI / agent should read:

1. `docs/README.md`
2. `docs/agent-rules.md`
3. then, depending on the change:
   - behavior, scope, or design questions -> `docs/project-spec.md`
   - implementation process questions -> `docs/development-workflow.md`
   - structure or module questions -> `docs/architecture.md`
   - verification or commit gate questions -> `docs/testing-and-release.md`
   - document-update questions -> `docs/documentation-policy.md`

### Human Maintainer Reading Order

Recommended order:

1. `docs/README.md`
2. `docs/project-spec.md`
3. `docs/development-workflow.md`
4. `docs/architecture.md`
5. `docs/testing-and-release.md`
6. `docs/agent-rules.md`
7. `docs/documentation-policy.md`

## Source-of-Truth Rules

Each topic should have one authoritative home.

- `project-spec.md`
  - project goals, scope, non-goals, design principles
- `agent-rules.md`
  - agent hard rules and behavioral gates
- `development-workflow.md`
  - step-by-step development process
- `architecture.md`
  - module boundaries, data flow, and technical structure
- `testing-and-release.md`
  - verification and pre-commit / pre-release requirements
- `documentation-policy.md`
  - documentation maintenance rules
- `docs/README.md`
  - entry-point navigation only

Cross-document references are allowed.

Cross-document duplication is not the default.

Documents may summarize another document, but detailed rules should remain with their source of truth.

## Hard Rules To Encode

The final documentation system must encode the following as explicit hard rules.

1. No feature, behavior, or structural change may begin implementation without a feature spec in `docs/features/`.
2. A feature spec must be approved before implementation begins.
3. Every commit must have a corresponding development log in `docs/logs/` before the commit is created.
4. Every development log must reference the related feature spec.
5. Required verification must be run before claiming completion or preparing a commit.
6. If a change affects project scope, workflow, architecture, verification rules, or documentation rules, the relevant long-term documents must be updated in the same change.
7. AI / agents may not rely on `README.md` alone before making repository changes.
8. Secrets must not be committed, echoed into logs unnecessarily, or copied into documentation.
9. Agents may not claim that work is complete without fresh verification evidence.

## Standard Change Workflow

The documentation system should enforce this standard sequence:

1. Read `docs/README.md`
2. Read `docs/agent-rules.md`
3. Determine change type
4. Create a feature spec under `docs/features/`
5. Obtain approval for that spec
6. Implement the change
7. Run required verification
8. Write a development log under `docs/logs/`
9. Update affected long-term documents
10. Pass commit checklist
11. Create commit

## Relationship Model

The documentation relationship model should be:

- one feature spec -> many commits
- one commit -> one required development log
- many development logs -> may point to one feature spec

This avoids rewriting a feature spec for every small commit while preserving per-commit traceability.

## Expected Depth

The final documentation set should be complete enough that:

- an AI / agent can understand repository operating rules before editing
- a human engineer can run, inspect, and modify the project with low ambiguity
- project boundaries and tradeoffs are explicit
- verification requirements are actionable
- documentation maintenance becomes procedural, not optional

The documents should be written from the actual current codebase, not from hypothetical future functionality.

## Known Project Realities That Must Be Reflected Honestly

The long-term documents should explicitly note current gaps where relevant, such as:

- no live Threads API integration tests
- no end-to-end MCP request tests
- no persistence layer
- no formal release automation
- no changelog process
- no CI verification flow

These should be documented as current state, not hidden or described as solved.

## Success Criteria

This documentation-system design is successful if the resulting document set enables the following:

1. An AI / agent contributor can determine what it must read before acting.
2. An AI / agent contributor can determine whether it needs a feature spec before editing.
3. A maintainer can identify which document governs a specific topic.
4. A change can be traced from feature intent to commit-level execution.
5. Verification requirements are concrete enough to block casual or unverifiable completion claims.
6. Documentation files do not become redundant copies of one another.

## Implementation Order After Spec Approval

Once this spec is approved, the next implementation order should be:

1. `docs/README.md`
2. `docs/agent-rules.md`
3. `docs/project-spec.md`
4. `docs/development-workflow.md`
5. `docs/architecture.md`
6. `docs/testing-and-release.md`
7. `docs/documentation-policy.md`
8. `docs/checklists/commit-checklist.md`
9. `docs/checklists/feature-spec-checklist.md`
10. `docs/checklists/verification-checklist.md`

Feature specs and development logs should then be created for subsequent work under the new rules.
