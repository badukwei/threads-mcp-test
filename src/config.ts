export interface AppConfig {
  threadsAccessToken?: string;
  threadsApiBaseUrl: string;
  threadsDefaultLimit: number;
  threadsTimeoutMs: number;
  llmApiKey?: string;
  llmApiBaseUrl?: string;
  llmModel?: string;
}

function parseNumber(value: string | undefined, fallback: number): number {
  if (!value) {
    return fallback;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  return {
    threadsAccessToken: env.THREADS_ACCESS_TOKEN,
    threadsApiBaseUrl: env.THREADS_API_BASE_URL ?? "https://graph.threads.net",
    threadsDefaultLimit: parseNumber(env.THREADS_DEFAULT_LIMIT, 25),
    threadsTimeoutMs: parseNumber(env.THREADS_TIMEOUT_MS, 15_000),
    llmApiKey: env.LLM_API_KEY,
    llmApiBaseUrl: env.LLM_API_BASE_URL ?? "https://api.openai.com/v1",
    llmModel: env.LLM_MODEL ?? "gpt-4o-mini"
  };
}
