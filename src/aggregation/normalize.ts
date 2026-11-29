import type { FeedItem } from "../feed/item.ts";
import type { FeedSource, RawFeedItem } from "./sources/feed.ts";

const EXCERPT_LIMIT = 280;

const TRACKING_PARAMS = new Set([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "utm_id",
  "fbclid",
  "gclid",
  "mc_cid",
  "mc_eid",
]);

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
};

export function normalize(source: FeedSource, raw: RawFeedItem): FeedItem | undefined {
  const url = canonicalUrl(itemLink(raw), source.feedUrl);
  const title = plainText(raw.title ?? "");
  if (!url || !title) return undefined;

  const imageUrl = imageFrom(raw);
  const item: FeedItem = {
    id: url,
    kind: source.kind,
    title,
    sourceName: source.name,
    url,
    publishedAt: publishedAt(raw),
    author: plainText(raw.creator ?? raw.author ?? ""),
    excerpt: excerptFrom(raw),
  };

  if (imageUrl) item.imageUrl = imageUrl;
  return item;
}

function canonicalUrl(raw: string | undefined, base: string): string | undefined {
  if (!raw?.trim()) return undefined;

  let url: URL;
  try {
    url = new URL(raw.trim(), base);
  } catch {
    return undefined;
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") return undefined;

  url.protocol = url.protocol.toLowerCase();
  url.hostname = url.hostname.toLowerCase().replace(/^www\./, "");
  if ((url.protocol === "https:" && url.port === "443") || (url.protocol === "http:" && url.port === "80")) {
    url.port = "";
  }

  for (const key of [...url.searchParams.keys()]) {
    if (TRACKING_PARAMS.has(key.toLowerCase())) url.searchParams.delete(key);
  }
  url.searchParams.sort();

  if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
    url.pathname = url.pathname.slice(0, -1);
  }

  url.hash = "";
  return url.toString();
}

function itemLink(raw: RawFeedItem): string | undefined {
  if (typeof raw.link === "string" && raw.link.trim()) return raw.link;
  if (typeof raw.guid === "string" && /^https?:\/\//i.test(raw.guid.trim())) return raw.guid;
  return undefined;
}

function publishedAt(raw: RawFeedItem): string {
  const candidate = raw.isoDate ?? raw.pubDate;
  if (!candidate) return "";
  const time = Date.parse(candidate);
  if (Number.isNaN(time)) return "";
  return new Date(time).toISOString();
}

function excerptFrom(raw: RawFeedItem): string {
  const current = currentExcerpt(raw);
  const longest = longestText(raw);
  if (collapsed(longest).length > collapsed(current).length) return longest;
  return current;
}

function currentExcerpt(raw: RawFeedItem): string {
  const text = plainText(raw.contentSnippet || raw.summary || raw.content || descriptionFrom(raw.mediaGroup) || "");
  if (text.length <= EXCERPT_LIMIT) return text;
  return `${text.slice(0, EXCERPT_LIMIT - 1).trimEnd()}…`;
}

function longestText(raw: RawFeedItem): string {
  const candidates = [
    raw["content:encoded"],
    raw.content,
    raw.summary,
    descriptionFrom(raw.mediaGroup),
    raw.contentSnippet,
  ];
  let best = "";
  let bestSize = 0;
  for (const candidate of candidates) {
    const text = articleText(stringField(candidate));
    const size = collapsed(text).length;
    if (size > bestSize) {
      best = text;
      bestSize = size;
    }
  }
  return best;
}

function collapsed(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function stringField(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "_" in value) {
    const text = (value as { _: unknown })._;
    if (typeof text === "string") return text;
  }
  return "";
}

function articleText(value: string): string {
  if (!value) return "";
  const decoded = decodeEntities(stripEmbedded(value));
  const withBreaks = decoded
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|li|blockquote|tr|figcaption)>/gi, "\n");
  return withBreaks
    .replace(/<[^>]+>/g, " ")
    .split("\n")
    .map((line) => line.replace(/[^\S\n]+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

function stripEmbedded(value: string): string {
  return value
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");
}

function imageFrom(raw: RawFeedItem): string | undefined {
  if (raw.enclosure?.url) return raw.enclosure.url;
  return (
    nestedUrl(raw.mediaThumbnail) ??
    nestedUrl(raw.mediaContent) ??
    nestedUrl(raw.mediaGroup) ??
    firstImageSrc(raw.content)
  );
}

function descriptionFrom(value: unknown): string {
  if (!value || typeof value !== "object") return "";
  const record = value as Record<string, unknown>;
  return textFrom(record["media:description"] ?? record.mediaDescription ?? record.description);
}

function textFrom(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    for (const entry of value) {
      const text = textFrom(entry);
      if (text) return text;
    }
    return "";
  }
  if (value && typeof value === "object" && "_" in value) {
    const text = (value as { _: unknown })._;
    return typeof text === "string" ? text : "";
  }
  return "";
}

function nestedUrl(value: unknown): string | undefined {
  if (!value) return undefined;
  if (typeof value === "string" && /^https?:\/\//i.test(value)) return value;
  if (Array.isArray(value)) {
    for (const entry of value) {
      const found = nestedUrl(entry);
      if (found) return found;
    }
    return undefined;
  }
  if (typeof value !== "object") return undefined;

  const record = value as Record<string, unknown>;
  if (typeof record.url === "string") return record.url;
  const attributes = record.$;
  if (attributes && typeof attributes === "object") {
    const url = (attributes as Record<string, unknown>).url;
    if (typeof url === "string") return url;
  }

  return (
    nestedUrl(record["media:thumbnail"]) ??
    nestedUrl(record.mediaThumbnail) ??
    nestedUrl(record["media:content"]) ??
    nestedUrl(record.mediaContent)
  );
}

function firstImageSrc(html: string | undefined): string | undefined {
  if (!html) return undefined;
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match?.[1];
}

function plainText(value: string): string {
  return collapsed(articleText(value));
}

function decodeEntities(value: string): string {
  return value.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (entity, body: string) => {
    if (body.startsWith("#x") || body.startsWith("#X")) {
      const code = Number.parseInt(body.slice(2), 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : entity;
    }
    if (body.startsWith("#")) {
      const code = Number.parseInt(body.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : entity;
    }
    return NAMED_ENTITIES[body] ?? entity;
  });
}
