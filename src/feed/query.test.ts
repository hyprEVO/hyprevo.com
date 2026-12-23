import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { feedHref, fromTopicsSearch, tagsFromSearch, topicsHref } from "./query.ts";

describe("feed query", () => {
  it("reads one tag or several tags from the search params", () => {
    assert.deepEqual(tagsFromSearch(undefined), []);
    assert.deepEqual(tagsFromSearch("  Shooter  "), ["Shooter"]);
    assert.deepEqual(tagsFromSearch(["Sony", "PlayStation 5", "Sony", ""]), ["Sony", "PlayStation 5"]);
  });

  it("builds a feed link with the roster and tag filters", () => {
    assert.equal(feedHref("games"), "/");
    assert.equal(feedHref("games", ["Grand Theft Auto VI"]), "/?tag=Grand+Theft+Auto+VI");
    assert.equal(feedHref("ai", ["OpenAI"]), "/?feed=ai&tag=OpenAI");
    assert.equal(feedHref("tech", ["PC", "GPU"]), "/?feed=tech&tag=PC&tag=GPU");
    assert.equal(feedHref("games", ["Shooter"], true), "/?tag=Shooter&from=topics");
    assert.equal(feedHref("ai", ["OpenAI"], true), "/?feed=ai&tag=OpenAI&from=topics");
  });

  it("reads a Topics visit and builds the matching Topics link", () => {
    assert.equal(fromTopicsSearch("topics"), true);
    assert.equal(fromTopicsSearch(["topics"]), true);
    assert.equal(fromTopicsSearch("feed"), false);
    assert.equal(fromTopicsSearch(undefined), false);
    assert.equal(topicsHref("games"), "/topics");
    assert.equal(topicsHref("ai"), "/topics?feed=ai");
    assert.equal(topicsHref("tech"), "/topics?feed=tech");
  });
});
