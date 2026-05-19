import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import { classifyPosts, summarizeCategories } from "../analysis/classifier.js";
import { extractKeywordsFromPosts } from "../analysis/keywords.js";
import { rankPostsForDiscover } from "../analysis/ranking.js";
import { filterPostsByTimeRange, normalizeSearchInput } from "../analysis/time.js";
import type { ThreadsClient } from "../clients/threads-client.js";
import type { AppConfig } from "../config.js";
import type { DiscoverResult, LlmClassifier } from "../types.js";

function toToolResult<T extends object>(data: T) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
    structuredContent: data as Record<string, unknown>
  };
}

function buildSummary(result: DiscoverResult): string {
  const topCategories = result.categories
    .slice(0, 3)
    .map((entry) => `${entry.category} (${entry.count})`)
    .join(", ");
  const topKeywords = result.keywords
    .slice(0, 5)
    .map((entry) => entry.keyword)
    .join(", ");

  return [
    `Found ${result.posts.length} posts for "${result.appliedFilters.keyword}" (${result.appliedFilters.searchType}).`,
    topCategories ? `Top categories: ${topCategories}.` : "No category signal detected.",
    topKeywords ? `Top keywords: ${topKeywords}.` : "No keywords extracted."
  ].join(" ");
}

export function registerThreadsDiscoverTool(server: McpServer, dependencies: {
  config: AppConfig;
  threadsClient: ThreadsClient;
  llmClassifier?: LlmClassifier;
}) {
  server.registerTool(
    "threads_discover",
    {
      title: "Threads Discover",
      description: "Search, filter, classify, extract keywords, and rank public Threads posts.",
      inputSchema: {
        query: z.string().optional(),
        keyword: z.string().optional(),
        searchType: z.enum(["TOP", "RECENT"]).optional(),
        relativeTime: z.string().optional(),
        since: z.string().optional(),
        until: z.string().optional(),
        limit: z.number().int().positive().max(100).optional()
      }
    },
    async (input) => {
      const normalized = normalizeSearchInput(input, new Date(), dependencies.config.threadsDefaultLimit);
      const posts = await dependencies.threadsClient.searchPosts(normalized);
      const filteredPosts = filterPostsByTimeRange(posts, normalized.since, normalized.until);
      const classifications = await classifyPosts(filteredPosts, {
        llmClassifier: dependencies.llmClassifier
      });
      const keywords = extractKeywordsFromPosts(filteredPosts, { limit: 15 });
      const rankedPosts = rankPostsForDiscover(filteredPosts, classifications, keywords);
      const categories = summarizeCategories(classifications);

      const result: DiscoverResult = {
        posts: rankedPosts,
        categories,
        keywords,
        appliedFilters: {
          keyword: normalized.keyword,
          searchType: normalized.searchType,
          since: normalized.since?.toISOString(),
          until: normalized.until?.toISOString(),
          limit: normalized.limit
        },
        summary: ""
      };

      result.summary = buildSummary(result);
      return toToolResult(result);
    }
  );
}
