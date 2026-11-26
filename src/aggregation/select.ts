import type { FeedItem } from "../feed/item.ts";

export const FEED_LIMIT = 500;

export function select(items: FeedItem[]): { items: FeedItem[]; capDropped: number } {
  const byUrl = new Map<string, FeedItem>();

  for (const item of items) {
    if (!item.title.trim() || !item.url.trim()) continue;
    byUrl.set(item.url, item);
  }

  const ordered = [...byUrl.values()].sort((a, b) => {
    if (a.publishedAt === b.publishedAt) return 0;
    if (!a.publishedAt) return 1;
    if (!b.publishedAt) return -1;
    return b.publishedAt.localeCompare(a.publishedAt);
  });

  return {
    items: ordered.slice(0, FEED_LIMIT),
    capDropped: Math.max(0, ordered.length - FEED_LIMIT),
  };
}
