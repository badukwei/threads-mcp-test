import type { NormalizedSearchInput, ThreadPost } from "../types.js";
import { sortPostsBySearchType } from "../analysis/time.js";

const DEFAULT_FIELDS = [
  "id",
  "media_product_type",
  "media_type",
  "media_url",
  "gif_url",
  "permalink",
  "owner",
  "username",
  "text",
  "timestamp",
  "shortcode",
  "thumbnail_url",
  "children",
  "is_quote_post",
  "quoted_post",
  "reposted_post",
  "has_replies",
  "alt_text",
  "link_attachment_url",
  "topic_tag",
  "is_verified",
  "profile_picture_url"
].join(",");

interface ThreadsClientOptions {
  accessToken?: string;
  baseUrl: string;
  timeoutMs: number;
  fields?: string;
  fetchImpl?: typeof fetch;
}

interface ThreadsApiResponse {
  data?: ThreadsApiPost[];
}

interface ThreadsApiPost {
  id: string;
  text?: string;
  timestamp?: string;
  username?: string;
  permalink?: string;
  media_type?: string;
  media_product_type?: string;
  topic_tag?: string | null;
  is_verified?: boolean;
  owner?: {
    username?: string;
  };
  [key: string]: unknown;
}

function buildBaseUrl(baseUrl: string): URL {
  return new URL(baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`);
}

export class ThreadsClient {
  private readonly accessToken?: string;
  private readonly baseUrl: URL;
  private readonly timeoutMs: number;
  private readonly fields: string;
  private readonly fetchImpl: typeof fetch;

  constructor(options: ThreadsClientOptions) {
    this.accessToken = options.accessToken;
    this.baseUrl = buildBaseUrl(options.baseUrl);
    this.timeoutMs = options.timeoutMs;
    this.fields = options.fields ?? DEFAULT_FIELDS;
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  async searchPosts(input: NormalizedSearchInput): Promise<ThreadPost[]> {
    if (!this.accessToken) {
      throw new Error("THREADS_ACCESS_TOKEN is required to call the official Threads API.");
    }

    const url = new URL("keyword_search", this.baseUrl);
    url.searchParams.set("q", input.keyword);
    url.searchParams.set("search_type", input.searchType);
    url.searchParams.set("fields", this.fields);
    url.searchParams.set("limit", String(input.limit));

    if (input.since) {
      url.searchParams.set("since", input.since.toISOString());
    }

    if (input.until) {
      url.searchParams.set("until", input.until.toISOString());
    }

    const response = await this.fetchImpl(url, {
      headers: {
        authorization: `Bearer ${this.accessToken}`
      },
      signal: AbortSignal.timeout(this.timeoutMs)
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`Threads API request failed: ${response.status} ${body}`);
    }

    const payload = (await response.json()) as ThreadsApiResponse;
    const posts = (payload.data ?? []).map((post) => this.normalizePost(post, input));
    return sortPostsBySearchType(posts, input.searchType);
  }

  private normalizePost(raw: ThreadsApiPost, input: NormalizedSearchInput): ThreadPost {
    return {
      id: raw.id,
      text: raw.text ?? "",
      timestamp: raw.timestamp ?? new Date().toISOString(),
      username: raw.username ?? raw.owner?.username ?? "unknown",
      permalink: raw.permalink ?? "",
      searchType: input.searchType,
      sourceQuery: input.keyword,
      mediaType: raw.media_type,
      mediaProductType: raw.media_product_type,
      topicTag: raw.topic_tag,
      isVerified: raw.is_verified,
      raw
    };
  }
}
