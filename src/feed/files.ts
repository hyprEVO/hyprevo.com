import type { FeedRoster } from "./item.ts";

const feedFiles = {
  games: "games.json",
  ai: "ai.json",
  tech: "tech.json",
} satisfies Record<FeedRoster, `${FeedRoster}.json`>;

export const feedRosters = Object.keys(feedFiles) as FeedRoster[];

export function feedFileName(roster: FeedRoster): string {
  return feedFiles[roster];
}

export function isFeedRoster(value: string | null): value is FeedRoster {
  return value !== null && Object.hasOwn(feedFiles, value);
}
