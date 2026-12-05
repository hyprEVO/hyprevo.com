import Parser from "rss-parser";
import type { FeedKind } from "../../feed/item.ts";

export type FeedSource = {
  id: string;
  name: string;
  kind: FeedKind;
  feedUrl: string;
};

export type RawFeedItem = {
  title?: string;
  link?: string;
  guid?: string;
  isoDate?: string;
  pubDate?: string;
  creator?: string;
  author?: string;
  contentSnippet?: string;
  content?: string;
  "content:encoded"?: string;
  summary?: string;
  enclosure?: { url?: string };
  categories?: unknown;
  rawCategories?: unknown;
  mediaThumbnail?: unknown;
  mediaContent?: unknown;
  mediaGroup?: unknown;
};

const parser = new Parser({
  customFields: {
    item: [
      ["media:thumbnail", "mediaThumbnail"],
      ["media:content", "mediaContent"],
      ["media:group", "mediaGroup"],
      ["category", "rawCategories", { keepArray: true }],
    ],
  },
});

export async function collectFeed(source: FeedSource, timeoutMs: number): Promise<RawFeedItem[]> {
  const response = await fetch(source.feedUrl, {
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, */*",
      "User-Agent": "hyprevo/0.1",
    },
  });

  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`);
  }

  const xml = await response.text();
  const parsed = await parser.parseString(xml);
  return parsed.items as RawFeedItem[];
}
