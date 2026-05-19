export type SearchType = "TOP" | "RECENT";

export interface SearchInput {
  query?: string;
  keyword?: string;
  searchType?: SearchType;
  relativeTime?: string;
  since?: string;
  until?: string;
  limit?: number;
}

export interface NormalizedSearchInput {
  query?: string;
  keyword: string;
  searchType: SearchType;
  since?: Date;
  until?: Date;
  limit: number;
}

export interface ThreadPost {
  id: string;
  text: string;
  timestamp: string;
  username: string;
  permalink: string;
  searchType: SearchType;
  sourceQuery: string;
  mediaType?: string;
  mediaProductType?: string;
  topicTag?: string | null;
  isVerified?: boolean;
  raw?: unknown;
}

export interface ClassificationResult {
  postId: string;
  category: string;
  confidence: number;
  method: "rule" | "llm";
  matchedTerms: string[];
}

export interface KeywordResult {
  keyword: string;
  score: number;
  count: number;
  samplePostIds: string[];
}

export interface CategorySummary {
  category: string;
  count: number;
  avgConfidence: number;
  postIds: string[];
}

export interface RankedThreadPost extends ThreadPost {
  rankScore: number;
  classification?: ClassificationResult;
}

export interface DiscoverResult {
  posts: RankedThreadPost[];
  categories: CategorySummary[];
  keywords: KeywordResult[];
  appliedFilters: {
    keyword: string;
    searchType: SearchType;
    since?: string;
    until?: string;
    limit: number;
  };
  summary: string;
}

export type Taxonomy = Record<string, string[]>;

export type LlmClassifier = (input: {
  post: ThreadPost;
  taxonomy: Taxonomy;
}) => Promise<Pick<ClassificationResult, "category" | "confidence"> | null>;
