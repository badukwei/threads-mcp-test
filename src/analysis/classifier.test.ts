import test from "node:test";
import assert from "node:assert/strict";

import { classifyPosts } from "./classifier.js";
import type { ThreadPost } from "../types.js";

const posts: ThreadPost[] = [
  {
    id: "p1",
    text: "Building AI agents with MCP and embeddings",
    timestamp: "2026-05-18T09:00:00.000Z",
    username: "alice",
    permalink: "https://www.threads.net/@alice/post/1",
    searchType: "TOP",
    sourceQuery: "ai"
  },
  {
    id: "p2",
    text: "A clean frontend setup with React and TypeScript",
    timestamp: "2026-05-18T10:00:00.000Z",
    username: "bob",
    permalink: "https://www.threads.net/@bob/post/2",
    searchType: "TOP",
    sourceQuery: "frontend"
  }
];

test("classifyPosts assigns rule-based categories from taxonomy matches", async () => {
  const results = await classifyPosts(posts);

  assert.equal(results[0]?.category, "ai");
  assert.equal(results[0]?.method, "rule");
  assert.equal(results[1]?.category, "frontend");
});
