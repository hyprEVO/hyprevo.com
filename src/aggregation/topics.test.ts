import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { FeedItem } from "../feed/item.ts";
import { topicSkyFromItems } from "./topics.ts";

function item(url: string, tags?: FeedItem["tags"]): FeedItem {
  return {
    id: url,
    kind: "article",
    title: url,
    sourceName: "Source",
    url,
    publishedAt: "2026-12-01T00:00:00.000Z",
    author: "",
    excerpt: "",
    ...(tags ? { tags } : {}),
  };
}

describe("topic sky", () => {
  it("counts each tag once per item and keeps the strongest links", () => {
    const sky = topicSkyFromItems([
      item("https://example.com/one", [
        { kind: "platform", name: "PlayStation 5" },
        { kind: "manufacturer", name: "Sony" },
        { kind: "platform", name: "PlayStation 5" },
      ]),
      item("https://example.com/two", [
        { kind: "platform", name: "PlayStation 5" },
        { kind: "manufacturer", name: "Sony" },
      ]),
      item("https://example.com/three", [{ kind: "platform", name: "Xbox" }]),
      item("https://example.com/four", [
        { kind: "platform", name: "PlayStation 5" },
        { kind: "platform", name: "Xbox" },
      ]),
    ]);

    assert.deepEqual(sky.nodes, [
      { name: "PlayStation 5", count: 3 },
      { name: "Sony", count: 2 },
      { name: "Xbox", count: 2 },
    ]);
    assert.deepEqual(sky.links, [{ source: "PlayStation 5", target: "Sony", count: 2 }]);
  });

  it("returns an empty sky when no items have tags", () => {
    assert.deepEqual(topicSkyFromItems([item("https://example.com/empty", []), item("https://example.com/none")]), {
      nodes: [],
      links: [],
    });
  });
});
