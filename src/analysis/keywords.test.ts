import test from "node:test";
import assert from "node:assert/strict";

import { extractKeywordsFromPosts } from "./keywords.js";
import type { ThreadPost } from "../types.js";

const posts: ThreadPost[] = [
  {
    id: "p1",
    text: "AI agents for product discovery",
    timestamp: "2026-05-18T09:00:00.000Z",
    username: "alice",
    permalink: "https://www.threads.net/@alice/post/1",
    searchType: "TOP",
    sourceQuery: "ai"
  },
  {
    id: "p2",
    text: "Product teams use AI agents for research",
    timestamp: "2026-05-18T10:00:00.000Z",
    username: "bob",
    permalink: "https://www.threads.net/@bob/post/2",
    searchType: "TOP",
    sourceQuery: "ai"
  }
];

test("extractKeywordsFromPosts returns counts, scores, and sample ids", () => {
  const results = extractKeywordsFromPosts(posts, { limit: 5 });
  const ai = results.find((entry) => entry.keyword === "ai");

  assert.ok(ai);
  assert.equal(ai?.count, 2);
  assert.deepEqual(ai?.samplePostIds, ["p1", "p2"]);
  assert.ok((ai?.score ?? 0) > 0);
});
