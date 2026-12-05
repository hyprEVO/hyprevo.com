export type FeedKind = "article" | "video";

export type FeedRoster = "games" | "ai" | "tech";

export type FeedTagKind = "game" | "series" | "platform" | "manufacturer" | "studio" | "genre" | "event" | "topic";

export type FeedTag = {
  kind: FeedTagKind;
  name: string;
};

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
  tags?: FeedTag[];
};
