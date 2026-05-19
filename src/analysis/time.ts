import type { NormalizedSearchInput, SearchInput, SearchType, ThreadPost } from "../types.js";

const RELATIVE_TIME_PATTERN = /^(\d+)\s*([mhdw])$/i;

function parseDateInput(value?: string): Date | undefined {
  if (!value) {
    return undefined;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return undefined;
  }

  if (/^\d+$/.test(trimmed)) {
    const numeric = Number(trimmed);
    const millis = trimmed.length <= 10 ? numeric * 1000 : numeric;
    const date = new Date(millis);
    if (!Number.isNaN(date.getTime())) {
      return date;
    }
  }

  const date = new Date(trimmed);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function parseRelativeTime(relativeTime: string, now: Date): { since: Date; until: Date } {
  const match = relativeTime.trim().match(RELATIVE_TIME_PATTERN);
  if (!match) {
    throw new Error(`Unsupported relativeTime value: ${relativeTime}`);
  }

  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers: Record<string, number> = {
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
    w: 7 * 24 * 60 * 60 * 1000
  };

  const delta = amount * multipliers[unit];
  return {
    since: new Date(now.getTime() - delta),
    until: now
  };
}

function parseSearchType(query?: string): SearchType | undefined {
  if (!query) {
    return undefined;
  }

  if (/\brecent\b/i.test(query)) {
    return "RECENT";
  }

  if (/\btop\b/i.test(query)) {
    return "TOP";
  }

  return undefined;
}

export function normalizeSearchInput(
  input: SearchInput,
  now: Date = new Date(),
  defaultLimit = 25
): NormalizedSearchInput {
  const keyword = input.keyword?.trim() || input.query?.trim();
  if (!keyword) {
    throw new Error("A keyword or query is required.");
  }

  const explicitSince = parseDateInput(input.since);
  const explicitUntil = parseDateInput(input.until);
  const relativeRange =
    !explicitSince && !explicitUntil && input.relativeTime
      ? parseRelativeTime(input.relativeTime, now)
      : undefined;

  const since = explicitSince ?? relativeRange?.since;
  const until = explicitUntil ?? relativeRange?.until;
  const limit = Math.max(1, Math.min(input.limit ?? defaultLimit, 100));
  const searchType = input.searchType ?? parseSearchType(input.query) ?? "TOP";

  if (since && until && since > until) {
    throw new Error("The since value must be earlier than until.");
  }

  return {
    query: input.query,
    keyword,
    searchType,
    since,
    until,
    limit
  };
}

export function filterPostsByTimeRange(
  posts: ThreadPost[],
  since?: Date,
  until?: Date
): ThreadPost[] {
  return posts.filter((post) => {
    const timestamp = new Date(post.timestamp).getTime();
    if (Number.isNaN(timestamp)) {
      return false;
    }

    if (since && timestamp < since.getTime()) {
      return false;
    }

    if (until && timestamp > until.getTime()) {
      return false;
    }

    return true;
  });
}

export function sortPostsBySearchType(posts: ThreadPost[], searchType: SearchType): ThreadPost[] {
  if (searchType === "TOP") {
    return [...posts];
  }

  return [...posts].sort((left, right) => {
    return new Date(right.timestamp).getTime() - new Date(left.timestamp).getTime();
  });
}
