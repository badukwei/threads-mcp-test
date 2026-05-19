import test from "node:test";
import assert from "node:assert/strict";

import { normalizeSearchInput } from "./time.js";

test("normalizeSearchInput prefers structured params over raw query text", () => {
  const result = normalizeSearchInput(
    {
      query: "old topic",
      keyword: "AI agents",
      searchType: "RECENT",
      limit: 10
    },
    new Date("2026-05-19T00:00:00.000Z")
  );

  assert.equal(result.keyword, "AI agents");
  assert.equal(result.searchType, "RECENT");
  assert.equal(result.limit, 10);
});

test("normalizeSearchInput converts relativeTime into since and until", () => {
  const now = new Date("2026-05-19T12:00:00.000Z");
  const result = normalizeSearchInput(
    {
      keyword: "frontend",
      relativeTime: "24h"
    },
    now
  );

  assert.equal(result.until?.toISOString(), now.toISOString());
  assert.equal(result.since?.toISOString(), "2026-05-18T12:00:00.000Z");
});
