import type { KeywordResult, ThreadPost } from "../types.js";

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "for",
  "from",
  "how",
  "i",
  "in",
  "is",
  "it",
  "of",
  "on",
  "or",
  "that",
  "the",
  "this",
  "to",
  "use",
  "with",
  "you",
  "your"
]);

function tokenize(text: string): string[] {
  const matches = text.toLowerCase().match(/[a-z0-9][a-z0-9+#.-]*/g);
  return matches ?? [];
}

export function extractKeywordsFromPosts(
  posts: ThreadPost[],
  options?: { limit?: number }
): KeywordResult[] {
  const limit = options?.limit ?? 10;
  const counts = new Map<string, { count: number; samplePostIds: string[] }>();

  for (const post of posts) {
    for (const token of tokenize(post.text)) {
      if (STOP_WORDS.has(token) || token.length < 2) {
        continue;
      }

      const existing = counts.get(token) ?? { count: 0, samplePostIds: [] };
      existing.count += 1;
      if (existing.samplePostIds.length < 3 && !existing.samplePostIds.includes(post.id)) {
        existing.samplePostIds.push(post.id);
      }
      counts.set(token, existing);
    }
  }

  return [...counts.entries()]
    .map(([keyword, value]) => ({
      keyword,
      count: value.count,
      samplePostIds: value.samplePostIds,
      score: Number((value.count * (1 + value.samplePostIds.length * 0.2)).toFixed(3))
    }))
    .sort((left, right) => right.score - left.score || right.count - left.count)
    .slice(0, limit);
}
