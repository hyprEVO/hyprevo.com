import type { FeedItem } from "../feed/item.ts";

export const SOURCE_LIMIT = 50;
export const FEED_LIMIT = 1000;

export function select(items: FeedItem[]): { items: FeedItem[]; capDropped: number } {
  const byUrl = new Map<string, FeedItem>();

  for (const item of items) {
    if (!item.title.trim() || !item.url.trim()) continue;
    byUrl.set(item.url, item);
  }

  const bySource = new Map<string, FeedItem[]>();
  for (const item of byUrl.values()) {
    // A brand can publish articles and videos. Each feed keeps its own 50.
    const key = `${item.sourceName}\0${item.kind}`;
    const group = bySource.get(key) ?? [];
    group.push(item);
    bySource.set(key, group);
  }

  const capped: FeedItem[] = [];
  let capDropped = 0;
  for (const group of bySource.values()) {
    group.sort(byNewest);
    capped.push(...group.slice(0, SOURCE_LIMIT));
    capDropped += Math.max(0, group.length - SOURCE_LIMIT);
  }

  capped.sort(byNewest);
  return {
    items: capped.slice(0, FEED_LIMIT),
    capDropped: capDropped + Math.max(0, capped.length - FEED_LIMIT),
  };
}

function byNewest(a: FeedItem, b: FeedItem): number {
  if (a.publishedAt === b.publishedAt) return 0;
  if (!a.publishedAt) return 1;
  if (!b.publishedAt) return -1;
  return b.publishedAt.localeCompare(a.publishedAt);
}
