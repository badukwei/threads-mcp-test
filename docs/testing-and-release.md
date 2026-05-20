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
