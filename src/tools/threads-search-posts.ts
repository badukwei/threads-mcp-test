import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import { filterPostsByTimeRange, normalizeSearchInput } from "../analysis/time.js";
import type { AppConfig } from "../config.js";
import type { ThreadsClient } from "../clients/threads-client.js";

function toToolResult<T extends object>(data: T) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
    structuredContent: data as Record<string, unknown>
  };
}

export function registerThreadsSearchPostsTool(server: McpServer, dependencies: {
  config: AppConfig;
  threadsClient: ThreadsClient;
}) {
  server.registerTool(
    "threads_search_posts",
    {
      title: "Threads Search Posts",
      description: "Search public Threads posts using the official keyword_search endpoint.",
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
      const filtered = filterPostsByTimeRange(posts, normalized.since, normalized.until);
      return toToolResult({
        input: {
          keyword: normalized.keyword,
          searchType: normalized.searchType,
          since: normalized.since?.toISOString(),
          until: normalized.until?.toISOString(),
          limit: normalized.limit
        },
        posts: filtered
      });
    }
  );
}
