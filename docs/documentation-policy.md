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
