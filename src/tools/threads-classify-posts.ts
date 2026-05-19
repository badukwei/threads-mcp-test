import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import { classifyPosts, summarizeCategories } from "../analysis/classifier.js";
import type { LlmClassifier, ThreadPost } from "../types.js";

const postSchema = z.object({
  id: z.string(),
  text: z.string(),
  timestamp: z.string(),
  username: z.string(),
  permalink: z.string(),
  searchType: z.enum(["TOP", "RECENT"]),
  sourceQuery: z.string(),
  mediaType: z.string().optional(),
  mediaProductType: z.string().optional(),
  topicTag: z.string().nullable().optional(),
  isVerified: z.boolean().optional()
});

function toToolResult<T extends object>(data: T) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
    structuredContent: data as Record<string, unknown>
  };
}

export function registerThreadsClassifyPostsTool(server: McpServer, dependencies: {
  llmClassifier?: LlmClassifier;
}) {
  server.registerTool(
    "threads_classify_posts",
    {
      title: "Threads Classify Posts",
      description: "Classify Threads posts with rule-based taxonomy and optional LLM fallback.",
      inputSchema: {
        posts: z.array(postSchema)
      }
    },
    async ({ posts }) => {
      const results = await classifyPosts(posts as ThreadPost[], {
        llmClassifier: dependencies.llmClassifier
      });

      return toToolResult({
        classifications: results,
        categories: summarizeCategories(results)
      });
    }
  );
}
