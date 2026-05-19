import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import { extractKeywordsFromPosts } from "../analysis/keywords.js";
import type { ThreadPost } from "../types.js";

const postSchema = z.object({
  id: z.string(),
  text: z.string(),
  timestamp: z.string(),
  username: z.string(),
  permalink: z.string(),
  searchType: z.enum(["TOP", "RECENT"]),
  sourceQuery: z.string()
});

function toToolResult<T extends object>(data: T) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
    structuredContent: data as Record<string, unknown>
  };
}

export function registerThreadsExtractKeywordsTool(server: McpServer) {
  server.registerTool(
    "threads_extract_keywords",
    {
      title: "Threads Extract Keywords",
      description: "Extract weighted keywords from a set of Threads posts.",
      inputSchema: {
        posts: z.array(postSchema),
        limit: z.number().int().positive().max(50).optional()
      }
    },
    async ({ posts, limit }) => {
      const keywords = extractKeywordsFromPosts(posts as ThreadPost[], { limit });
      return toToolResult({ keywords });
    }
  );
}
