import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import { createOpenAiCompatibleLlmClassifier } from "./analysis/classifier.js";
import { ThreadsClient } from "./clients/threads-client.js";
import { loadConfig } from "./config.js";
import { registerThreadsClassifyPostsTool } from "./tools/threads-classify-posts.js";
import { registerThreadsDiscoverTool } from "./tools/threads-discover.js";
import { registerThreadsExtractKeywordsTool } from "./tools/threads-extract-keywords.js";
import { registerThreadsSearchPostsTool } from "./tools/threads-search-posts.js";

async function main() {
  const config = loadConfig();
  const server = new McpServer({
    name: "threads-mcp-v1",
    version: "0.1.0"
  });

  const threadsClient = new ThreadsClient({
    accessToken: config.threadsAccessToken,
    baseUrl: config.threadsApiBaseUrl,
    timeoutMs: config.threadsTimeoutMs
  });

  const llmClassifier = createOpenAiCompatibleLlmClassifier({
    apiKey: config.llmApiKey,
    apiBaseUrl: config.llmApiBaseUrl,
    model: config.llmModel
  });

  registerThreadsSearchPostsTool(server, { config, threadsClient });
  registerThreadsClassifyPostsTool(server, { llmClassifier });
  registerThreadsExtractKeywordsTool(server);
  registerThreadsDiscoverTool(server, { config, threadsClient, llmClassifier });

  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("[threads-mcp-v1] fatal error", error);
  process.exit(1);
});
