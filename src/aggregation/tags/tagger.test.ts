import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { CatalogGame } from "../catalog.ts";
import { createTagger } from "./tagger.ts";

function game(overrides: Partial<CatalogGame> & Pick<CatalogGame, "id" | "name">): CatalogGame {
  return {
    aliases: [],
    platforms: [],
    genres: [],
    ...overrides,
  };
}

describe("createTagger", () => {
  it("tags a catalog game named in the title", () => {
    const tag = createTagger([game({ id: 1, name: "Hades", genres: ["Action", "Indie"] })]);
    const tags = tag("Hades gets a new update");

    assert.deepEqual(tags[0], { kind: "game", name: "Hades" });
    assert.equal(tags.some((entry) => entry.kind === "genre" && entry.name === "Action"), true);
    assert.equal(tags.some((entry) => entry.name === "Indie"), false);
  });

  it("does not tag a generic catalog title", () => {
    const tag = createTagger([game({ id: 2, name: "Control" })]);
    const tags = tag("Control returns to the store");

    assert.equal(tags.some((entry) => entry.kind === "game"), false);
  });

  it("adds the platform family for a named console", () => {
    const tag = createTagger([]);
    const tags = tag("PS5 gets a system update");

    assert.equal(tags.some((entry) => entry.kind === "platform" && entry.name === "PlayStation 5"), true);
    assert.equal(tags.some((entry) => entry.kind === "platform" && entry.name === "PlayStation"), true);
    assert.equal(tags.some((entry) => entry.kind === "manufacturer" && entry.name === "Sony"), true);
  });

  it("adds the source platform when the title does not name it", () => {
    const tag = createTagger([]);
    const tags = tag("A quiet week", "Xbox");

    assert.equal(tags.some((entry) => entry.kind === "platform" && entry.name === "Xbox"), true);
    assert.equal(tags.some((entry) => entry.kind === "manufacturer" && entry.name === "Microsoft"), true);
  });

  it("uses the series name when more than one game shares it", () => {
    const tag = createTagger([
      game({ id: 3, name: "The Legend of Zelda: Breath of the Wild", series: "Zelda" }),
      game({ id: 4, name: "The Legend of Zelda: Tears of the Kingdom", series: "Zelda" }),
    ]);
    const tags = tag("Zelda fans are still waiting");

    assert.deepEqual(tags[0], { kind: "game", name: "Zelda" });
  });
});
