import type {
  ClassificationResult,
  LlmClassifier,
  Taxonomy,
  ThreadPost
} from "../types.js";
import { DEFAULT_TAXONOMY } from "../taxonomy/default-taxonomy.js";

const LOW_CONFIDENCE_THRESHOLD = 0.65;

function countMatches(text: string, terms: string[]): string[] {
  const normalized = text.toLowerCase();
  return terms.filter((term) => normalized.includes(term.toLowerCase()));
}

function classifyOneRuleBased(post: ThreadPost, taxonomy: Taxonomy): ClassificationResult {
  const scores = Object.entries(taxonomy).map(([category, terms]) => {
    const matchedTerms = countMatches(post.text, terms);
    return { category, matchedTerms, score: matchedTerms.length };
  });

  scores.sort((left, right) => right.score - left.score);
  const best = scores[0];
  const second = scores[1];

  if (!best || best.score === 0) {
    return {
      postId: post.id,
      category: "life",
      confidence: 0.2,
      method: "rule",
      matchedTerms: []
    };
  }

  const scoreGap = best.score - (second?.score ?? 0);
  const confidence = Math.min(0.55 + best.score * 0.15 + scoreGap * 0.1, 0.95);

  return {
    postId: post.id,
    category: best.category,
    confidence,
    method: "rule",
    matchedTerms: best.matchedTerms
  };
}

export async function classifyPosts(
  posts: ThreadPost[],
  options?: {
    taxonomy?: Taxonomy;
    llmClassifier?: LlmClassifier;
  }
): Promise<ClassificationResult[]> {
  const taxonomy = options?.taxonomy ?? DEFAULT_TAXONOMY;
  const llmClassifier = options?.llmClassifier;
  const results: ClassificationResult[] = [];

  for (const post of posts) {
    const ruleResult = classifyOneRuleBased(post, taxonomy);

    if (llmClassifier && ruleResult.confidence < LOW_CONFIDENCE_THRESHOLD) {
      const llmResult = await llmClassifier({ post, taxonomy });
      if (llmResult) {
        results.push({
          postId: post.id,
          category: llmResult.category,
          confidence: llmResult.confidence,
          method: "llm",
          matchedTerms: ruleResult.matchedTerms
        });
        continue;
      }
    }

    results.push(ruleResult);
  }

  return results;
}

export function summarizeCategories(
  classifications: ClassificationResult[]
): Array<{
  category: string;
  count: number;
  avgConfidence: number;
  postIds: string[];
}> {
  const bucket = new Map<
    string,
    { count: number; totalConfidence: number; postIds: string[] }
  >();

  for (const classification of classifications) {
    const existing = bucket.get(classification.category) ?? {
      count: 0,
      totalConfidence: 0,
      postIds: []
    };

    existing.count += 1;
    existing.totalConfidence += classification.confidence;
    existing.postIds.push(classification.postId);
    bucket.set(classification.category, existing);
  }

  return [...bucket.entries()]
    .map(([category, value]) => ({
      category,
      count: value.count,
      avgConfidence: Number((value.totalConfidence / value.count).toFixed(3)),
      postIds: value.postIds
    }))
    .sort((left, right) => right.count - left.count || right.avgConfidence - left.avgConfidence);
}

export function createOpenAiCompatibleLlmClassifier(config: {
  apiKey?: string;
  apiBaseUrl?: string;
  model?: string;
}): LlmClassifier | undefined {
  if (!config.apiKey) {
    return undefined;
  }

  return async ({ post, taxonomy }) => {
    const response = await fetch(`${config.apiBaseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${config.apiKey}`
      },
      body: JSON.stringify({
        model: config.model,
        temperature: 0,
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "threads_post_classification",
            schema: {
              type: "object",
              additionalProperties: false,
              properties: {
                category: {
                  type: "string",
                  enum: Object.keys(taxonomy)
                },
                confidence: {
                  type: "number",
                  minimum: 0,
                  maximum: 1
                }
              },
              required: ["category", "confidence"]
            }
          }
        },
        messages: [
          {
            role: "system",
            content:
              "Classify the Threads post into one of the provided taxonomy categories. Return only valid JSON."
          },
          {
            role: "user",
            content: JSON.stringify({
              taxonomy,
              post: {
                id: post.id,
                text: post.text,
                username: post.username
              }
            })
          }
        ]
      })
    });

    if (!response.ok) {
      return null;
    }

    const payload = (await response.json()) as {
      choices?: Array<{
        message?: {
          content?: string;
        };
      }>;
    };

    const content = payload.choices?.[0]?.message?.content;
    if (!content) {
      return null;
    }

    try {
      const parsed = JSON.parse(content) as { category?: string; confidence?: number };
      if (!parsed.category || typeof parsed.confidence !== "number") {
        return null;
      }

      return {
        category: parsed.category,
        confidence: parsed.confidence
      };
    } catch {
      return null;
    }
  };
}
