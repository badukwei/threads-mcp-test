import type { ClassificationResult, KeywordResult, RankedThreadPost, ThreadPost } from "../types.js";

export function rankPostsForDiscover(
  posts: ThreadPost[],
  classifications: ClassificationResult[],
  keywords: KeywordResult[]
): RankedThreadPost[] {
  const classificationByPostId = new Map(classifications.map((entry) => [entry.postId, entry]));
  const keywordSet = new Set(keywords.slice(0, 10).map((entry) => entry.keyword.toLowerCase()));
  const recentTimestamps = posts
    .map((post) => new Date(post.timestamp).getTime())
    .filter((value) => !Number.isNaN(value));
  const minTimestamp = Math.min(...recentTimestamps, Date.now());
  const maxTimestamp = Math.max(...recentTimestamps, Date.now());
  const span = Math.max(maxTimestamp - minTimestamp, 1);

  return [...posts]
    .map((post, index) => {
      const classification = classificationByPostId.get(post.id);
      const freshness =
        (new Date(post.timestamp).getTime() - minTimestamp) / span;
      const keywordHits = [...keywordSet].filter((keyword) =>
        post.text.toLowerCase().includes(keyword)
      ).length;
      const officialOrderBoost = posts.length - index;
      const searchBase =
        post.searchType === "TOP"
          ? officialOrderBoost / posts.length
          : freshness + officialOrderBoost / (posts.length * 10);
      const classificationBoost = classification?.confidence ?? 0;
      const keywordBoost = keywordHits * 0.08;
      const rankScore = Number((searchBase + classificationBoost + keywordBoost).toFixed(4));

      return {
        ...post,
        rankScore,
        classification
      };
    })
    .sort((left, right) => right.rankScore - left.rankScore);
}
