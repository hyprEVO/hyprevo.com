import type { FeedRoster } from "./item";

const feedFiles = {
  games: "games.json",
  ai: "ai.json",
  tech: "tech.json",
} satisfies Record<FeedRoster, `${FeedRoster}.json`>;

const topicFiles = {
  games: "topics-games.json",
  ai: "topics-ai.json",
  tech: "topics-tech.json",
} satisfies Record<FeedRoster, `topics-${FeedRoster}.json`>;

export const feedRosters = Object.keys(feedFiles) as FeedRoster[];

export const originalsFileName = "originals.json";

export function feedFileName(roster: FeedRoster): string {
  return feedFiles[roster];
}

export function topicsFileName(roster: FeedRoster): string {
  return topicFiles[roster];
}

export function isFeedRoster(value: string | null): value is FeedRoster {
  return value !== null && Object.hasOwn(feedFiles, value);
}
