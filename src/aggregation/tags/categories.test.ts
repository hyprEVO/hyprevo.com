import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { categoryNames, categoryTags, withoutSharedCategories } from "./categories.ts";

describe("categories", () => {
  it("reads category names and drops duplicates", () => {
    const names = categoryNames({
      categories: ["AI", "ai", { _: "Hardware" }, { $: { term: "Chips" } }],
      rawCategories: ["Hardware"],
    });

    assert.deepEqual(names, ["AI", "Hardware", "Chips"]);
  });

  it("removes a category that every item in the pull shares", () => {
    const groups = withoutSharedCategories([
      ["News", "AI"],
      ["News", "Chips"],
    ]);

    assert.deepEqual(groups, [["AI"], ["Chips"]]);
  });

  it("turns the first eight names into topic tags", () => {
    const names = Array.from({ length: 9 }, (_, index) => `Topic ${index + 1}`);
    const tags = categoryTags(names);

    assert.equal(tags.length, 8);
    assert.deepEqual(tags[0], { kind: "topic", name: "Topic 1" });
    assert.equal(tags.some((tag) => tag.name === "Topic 9"), false);
  });
});
