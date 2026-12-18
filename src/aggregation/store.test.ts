import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { FeedItem } from "../feed/item.ts";
import { merge } from "./store.ts";

function item(url: string, title: string, tags?: FeedItem["tags"]): FeedItem {
  return {
    id: url,
    kind: "article",
    title,
    sourceName: "Source",
    url,
    publishedAt: "2026-12-01T00:00:00.000Z",
    author: "",
    excerpt: "",
    ...(tags ? { tags } : {}),
  };
}

describe("merge", () => {
  it("adds a new url and updates one already stored", () => {
    const result = merge(
      [item("https://example.com/old", "Old title")],
      [item("https://example.com/old", "New title"), item("https://example.com/new", "Fresh")],
    );

    assert.equal(result.added, 1);
    assert.equal(result.updated, 1);
    assert.equal(result.items.find((entry) => entry.url === "https://example.com/old")?.title, "New title");
    assert.equal(result.items.find((entry) => entry.url === "https://example.com/new")?.title, "Fresh");
  });

  it("copies stored tags onto the incoming item", () => {
    const result = merge(
      [item("https://example.com/story", "Stored", [{ kind: "game", name: "Hades" }])],
      [item("https://example.com/story", "Incoming", [{ kind: "topic", name: "News" }])],
    );

    assert.deepEqual(result.items[0]?.tags, [{ kind: "game", name: "Hades" }]);
    assert.equal(result.items[0]?.title, "Incoming");
  });

  it("skips an incoming item with no url and counts a repeated url once", () => {
    const result = merge(
      [],
      [item("", "Missing"), item("https://example.com/story", "First"), item("https://example.com/story", "Second")],
    );

    assert.equal(result.added, 1);
    assert.equal(result.updated, 0);
    assert.equal(result.items.length, 1);
    assert.equal(result.items[0]?.title, "Second");
  });
});
