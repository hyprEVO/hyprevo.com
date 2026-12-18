import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { normalize } from "./normalize.ts";
import type { FeedSource } from "./sources/feed.ts";

const source: FeedSource = {
  id: "example",
  name: "Example",
  kind: "article",
  feedUrl: "https://www.example.com/rss",
};

describe("normalize", () => {
  it("canonicalizes the url and decodes the title", () => {
    const item = normalize(source, {
      title: "Hello &amp; world",
      link: "https://WWW.Example.com/story/?utm_source=newsletter&b=2&a=1#comments",
      isoDate: "2026-12-01T12:00:00.000Z",
      creator: "Ada",
      contentSnippet: "Short summary",
    });

    assert.ok(item);
    assert.equal(item.url, "https://example.com/story?a=1&b=2");
    assert.equal(item.id, item.url);
    assert.equal(item.title, "Hello & world");
    assert.equal(item.author, "Ada");
    assert.equal(item.publishedAt, "2026-12-01T12:00:00.000Z");
    assert.equal(item.sourceName, "Example");
    assert.equal(item.kind, "article");
  });

  it("resolves a relative link against the feed url", () => {
    const item = normalize(source, { title: "Relative", link: "/story/" });
    assert.equal(item?.url, "https://example.com/story");
  });

  it("drops an item with no title or no usable link", () => {
    assert.equal(normalize(source, { link: "https://example.com/story" }), undefined);
    assert.equal(normalize(source, { title: "No link" }), undefined);
    assert.equal(normalize(source, { title: "Bad link", link: "javascript:alert(1)" }), undefined);
  });

  it("prefers the article body over a shorter snippet and strips its tags", () => {
    const long = "A".repeat(320);
    const item = normalize(source, {
      title: "Long article",
      link: "https://example.com/long",
      contentSnippet: "Short summary",
      "content:encoded": `<p>Hello &amp; <strong>there</strong></p><p>${long}</p>`,
    });

    assert.equal(item?.excerpt, `Hello & there\n${long}`);
  });

  it("keeps a short snippet as the excerpt", () => {
    const item = normalize(source, {
      title: "Short",
      link: "https://example.com/short",
      contentSnippet: "A short summary",
    });

    assert.equal(item?.excerpt, "A short summary");
  });

  it("takes the image from the enclosure", () => {
    const item = normalize(source, {
      title: "With image",
      link: "https://example.com/image",
      enclosure: { url: "https://cdn.example.com/cover.jpg" },
    });

    assert.equal(item?.imageUrl, "https://cdn.example.com/cover.jpg");
  });
});
