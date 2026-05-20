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

- requires valid Threads user access token for real API access
- limited by data returned from the official Threads search endpoint
- classification quality is bounded by the built-in taxonomy unless optional LLM fallback is configured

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
