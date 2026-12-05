export type FeedKind = "article" | "video";

export type FeedRoster = "games" | "ai" | "tech";

export type FeedItem = {
  id: string;
  kind: FeedKind;
  title: string;
  sourceName: string;
  url: string;
  publishedAt: string;
  author: string;
  imageUrl?: string;
  excerpt: string;
};
