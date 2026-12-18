import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { FeedItem } from "../feed/item.ts";
import { FEED_LIMIT, SOURCE_LIMIT, select } from "./select.ts";

function item(overrides: Partial<FeedItem> & Pick<FeedItem, "url" | "publishedAt">): FeedItem {
  return {
    id: overrides.url,
    kind: "article",
    title: overrides.title ?? overrides.url,
    sourceName: "Source",
    author: "",
    excerpt: "",
    ...overrides,
  };
}

describe("select", () => {
  it("drops items with a blank title or url", () => {
    const result = select([
      item({ url: "https://example.com/kept", publishedAt: "2026-12-02T00:00:00.000Z" }),
      item({ url: "https://example.com/blank-title", title: "  ", publishedAt: "2026-12-03T00:00:00.000Z" }),
      item({ url: "  ", title: "No url", publishedAt: "2026-12-04T00:00:00.000Z" }),
    ]);

    assert.deepEqual(
      result.items.map((entry) => entry.url),
      ["https://example.com/kept"],
    );
    assert.equal(result.capDropped, 0);
  });

  it("keeps the later item when two share a url", () => {
    const result = select([
      item({ url: "https://example.com/story", title: "First", publishedAt: "2026-12-01T00:00:00.000Z" }),
      item({ url: "https://example.com/story", title: "Second", publishedAt: "2026-12-02T00:00:00.000Z" }),
    ]);

    assert.equal(result.items.length, 1);
    assert.equal(result.items[0]?.title, "Second");
  });

  it("caps articles and videos from the same source separately", () => {
    const articles = Array.from({ length: SOURCE_LIMIT + 1 }, (_, index) =>
      item({
        url: `https://example.com/article/${index}`,
        kind: "article",
        publishedAt: `2026-12-01T00:${String(index).padStart(2, "0")}:00.000Z`,
      }),
    );
    const videos = Array.from({ length: SOURCE_LIMIT + 1 }, (_, index) =>
      item({
        url: `https://example.com/video/${index}`,
        kind: "video",
        publishedAt: `2026-12-02T00:${String(index).padStart(2, "0")}:00.000Z`,
      }),
    );

    const result = select([...articles, ...videos]);
    const keptArticles = result.items.filter((entry) => entry.kind === "article");
    const keptVideos = result.items.filter((entry) => entry.kind === "video");

    assert.equal(keptArticles.length, SOURCE_LIMIT);
    assert.equal(keptVideos.length, SOURCE_LIMIT);
    assert.equal(result.capDropped, 2);
    assert.equal(keptArticles.some((entry) => entry.url === "https://example.com/article/0"), false);
    assert.equal(keptVideos.some((entry) => entry.url === "https://example.com/video/0"), false);
  });

  it("keeps the newest items up to the feed limit", () => {
    const items = Array.from({ length: FEED_LIMIT + 1 }, (_, index) =>
      item({
        url: `https://example.com/${index}`,
        sourceName: `Source ${index}`,
        publishedAt: new Date(Date.UTC(2026, 0, 1, 0, index)).toISOString(),
      }),
    );

    const result = select(items);

    assert.equal(result.items.length, FEED_LIMIT);
    assert.equal(result.capDropped, 1);
    assert.equal(result.items[0]?.url, `https://example.com/${FEED_LIMIT}`);
    assert.equal(result.items.some((entry) => entry.url === "https://example.com/0"), false);
  });
});
