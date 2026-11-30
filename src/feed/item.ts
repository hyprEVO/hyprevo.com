export type FeedKind = "article" | "video";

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
