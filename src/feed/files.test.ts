import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { feedFileName, isFeedRoster, originalsFileName } from "./files.ts";

describe("feed files", () => {
  it("names the roster files and the originals file", () => {
    assert.equal(feedFileName("games"), "games.json");
    assert.equal(feedFileName("ai"), "ai.json");
    assert.equal(feedFileName("tech"), "tech.json");
    assert.equal(originalsFileName, "originals.json");
  });

  it("accepts only the three roster names", () => {
    assert.equal(isFeedRoster("games"), true);
    assert.equal(isFeedRoster("ai"), true);
    assert.equal(isFeedRoster("tech"), true);
    assert.equal(isFeedRoster("originals"), false);
    assert.equal(isFeedRoster(""), false);
    assert.equal(isFeedRoster(null), false);
  });
});
