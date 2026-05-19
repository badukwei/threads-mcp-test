import test from "node:test";
import assert from "node:assert/strict";

import { rankPostsForDiscover } from "./ranking.js";
import type { ClassificationResult, ThreadPost } from "../types.js";

const posts: ThreadPost[] = [
  {
    id: "old",
    text: "older post",
    timestamp: "2026-05-18T09:00:00.000Z",
    username: "alice",
    permalink: "https://www.threads.net/@alice/post/1",
    searchType: "RECENT",
    sourceQuery: "career"
  },
  {
    id: "new",
    text: "newer post",
    timestamp: "2026-05-18T11:00:00.000Z",
    username: "bob",
    permalink: "https://www.threads.net/@bob/post/2",
    searchType: "RECENT",
    sourceQuery: "career"
  }
];

const classifications: ClassificationResult[] = [
  { postId: "old", category: "career", confidence: 0.6, method: "rule", matchedTerms: ["career"] },
  { postId: "new", category: "career", confidence: 0.9, method: "rule", matchedTerms: ["career"] }
];

test("rankPostsForDiscover keeps RECENT results sorted by freshness and score", () => {
  const ranked = rankPostsForDiscover(posts, classifications, []);

  assert.deepEqual(
    ranked.map((post) => post.id),
    ["new", "old"]
  );
});
