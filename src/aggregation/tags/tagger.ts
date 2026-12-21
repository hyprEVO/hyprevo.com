import type { FeedTag } from "../../feed/item.ts";
import type { CatalogGame } from "../catalog.ts";
import { events, manufacturers, platforms, type NamedList } from "./lists.ts";

const TAG_LIMIT = 8;
const MIN_CATALOG_NEEDLE = 3;
const MIN_SUBTITLE_NEEDLE = 8;

const GENERIC_TITLES = new Set(["control", "prey", "inside", "journey", "dune", "everything"]);

const PLATFORM_FAMILY: Record<string, FeedTag[]> = {
  "PlayStation 5": [
    { kind: "platform", name: "PlayStation" },
    { kind: "manufacturer", name: "Sony" },
  ],
  "PlayStation 4": [
    { kind: "platform", name: "PlayStation" },
    { kind: "manufacturer", name: "Sony" },
  ],
  PlayStation: [{ kind: "manufacturer", name: "Sony" }],
  "Xbox Series X/S": [
    { kind: "platform", name: "Xbox" },
    { kind: "manufacturer", name: "Microsoft" },
  ],
  Xbox: [{ kind: "manufacturer", name: "Microsoft" }],
  "Nintendo Switch 2": [{ kind: "manufacturer", name: "Nintendo" }],
  "Nintendo Switch": [{ kind: "manufacturer", name: "Nintendo" }],
  "Steam Deck": [{ kind: "manufacturer", name: "Valve" }],
};

const SOURCE_TAGS: Record<string, FeedTag[]> = {
  PlayStation: [
    { kind: "platform", name: "PlayStation" },
    { kind: "manufacturer", name: "Sony" },
  ],
  Xbox: [
    { kind: "platform", name: "Xbox" },
    { kind: "manufacturer", name: "Microsoft" },
  ],
  "Nintendo of America": [{ kind: "manufacturer", name: "Nintendo" }],
};

type Needle = {
  name: string;
  needle: string;
  game?: CatalogGame;
};

type Hit = Needle & {
  start: number;
  end: number;
};

export function createTagger(games: CatalogGame[]): (title: string, sourceName?: string) => FeedTag[] {
  const uniqueSubtitles = uniqueSubtitleNeedles(games);
  const gameNeedles = games.flatMap((game) => gameNeedlesFor(game, uniqueSubtitles));
  const seriesNeedles = seriesNeedlesFor(games);
  const seriesCounts = countSeries(games);
  const platformNeedles = listNeedles(platforms);
  const manufacturerNeedles = listNeedles(manufacturers);
  const eventNeedles = listNeedles(events);
  const ambiguousNeedles = ambiguousSubtitleNeedles(games);

  return (title, sourceName = "") =>
    tagTitle(normalize(title), sourceName, {
      gameNeedles,
      seriesNeedles,
      platformNeedles,
      manufacturerNeedles,
      eventNeedles,
      ambiguousNeedles,
      seriesCounts,
    });
}

function tagTitle(
  title: string,
  sourceName: string,
  lists: {
    gameNeedles: Needle[];
    seriesNeedles: Needle[];
    platformNeedles: Needle[];
    manufacturerNeedles: Needle[];
    eventNeedles: Needle[];
    ambiguousNeedles: Needle[];
    seriesCounts: Map<string, number>;
  },
): FeedTag[] {
  const tags: FeedTag[] = [];
  const reserved = [
    ...accepted(title, lists.platformNeedles),
    ...accepted(title, lists.eventNeedles),
    ...accepted(title, lists.manufacturerNeedles),
    ...accepted(title, lists.ambiguousNeedles),
  ];
  const game = bestGame(title, lists.gameNeedles, reserved, lists.seriesCounts);

  if (game) {
    tags.push({ kind: "game", name: game.name });
    if (game.series && !same(game.series, game.name)) tags.push({ kind: "series", name: game.series });
    if (game.studio && usableCatalogNeedle(normalize(game.studio)) && boundedHit(title, normalize(game.studio))) {
      tags.push({ kind: "studio", name: game.studio });
    }
  } else {
    const shared = matchNames(title, lists.seriesNeedles, reserved, 1)[0];
    if (shared) tags.push({ kind: "game", name: shared });
  }

  const matchedPlatforms = matchNames(title, lists.platformNeedles, [], 2);
  for (const name of matchedPlatforms) tags.push({ kind: "platform", name });
  for (const name of matchedPlatforms) {
    for (const tag of PLATFORM_FAMILY[name] ?? []) pushUnique(tags, tag);
  }
  for (const tag of SOURCE_TAGS[sourceName] ?? []) pushUnique(tags, tag);
  for (const genre of (game?.genres ?? []).map(genreName).filter((genre) => genre.toLowerCase() !== "indie").slice(0, 2)) {
    pushUnique(tags, { kind: "genre", name: genre });
  }
  for (const name of matchNames(title, lists.eventNeedles, [], 1)) pushUnique(tags, { kind: "event", name });
  for (const name of matchNames(title, lists.manufacturerNeedles, [], 2)) {
    pushUnique(tags, { kind: "manufacturer", name });
  }

  return tags.slice(0, TAG_LIMIT);
}

function pushUnique(tags: FeedTag[], tag: FeedTag) {
  if (tags.some((existing) => same(existing.name, tag.name))) return;
  tags.push(tag);
}

function genreName(genre: string): string {
  if (genre.toLowerCase() === "role-playing (rpg)") return "RPG";
  return genre;
}

function gameNeedlesFor(game: CatalogGame, uniqueSubtitles: Set<string>): Needle[] {
  return [game.name, ...game.aliases].flatMap((phrase) =>
    catalogPhrases(phrase).flatMap((part) => {
      const needle = normalize(part);
      if (!usableCatalogNeedle(needle)) return [];
      if (normalize(part) !== normalize(phrase) && !uniqueSubtitles.has(needle)) return [];
      return [{ name: game.name, needle, game }];
    }),
  );
}

function uniqueSubtitleNeedles(games: CatalogGame[]): Set<string> {
  const owners = new Map<string, Set<number>>();
  for (const game of games) {
    for (const phrase of [game.name, ...game.aliases]) {
      for (const part of catalogPhrases(phrase).slice(1)) {
        const needle = normalize(part);
        if (!usableCatalogNeedle(needle)) continue;
        const ids = owners.get(needle) ?? new Set<number>();
        ids.add(game.id);
        owners.set(needle, ids);
      }
    }
  }

  const unique = new Set<string>();
  for (const [needle, ids] of owners) {
    if (ids.size === 1) unique.add(needle);
  }
  return unique;
}

function ambiguousSubtitleNeedles(games: CatalogGame[]): Needle[] {
  const owners = new Map<string, Set<number>>();
  for (const game of games) {
    for (const phrase of [game.name, ...game.aliases]) {
      for (const part of catalogPhrases(phrase).slice(1)) {
        const needle = normalize(part);
        if (!usableCatalogNeedle(needle)) continue;
        const ids = owners.get(needle) ?? new Set<number>();
        ids.add(game.id);
        owners.set(needle, ids);
      }
    }
  }

  return [...owners.entries()]
    .filter(([, ids]) => ids.size > 1)
    .map(([needle]) => ({ name: needle, needle }));
}

function catalogPhrases(phrase: string): string[] {
  const splitAt = phrase.indexOf(":");
  if (splitAt < 0) return [phrase];
  const tail = phrase.slice(splitAt + 1).trim();
  if (tail.length < MIN_SUBTITLE_NEEDLE || !tail.includes(" ")) return [phrase];
  return [phrase, tail];
}

function seriesNeedlesFor(games: CatalogGame[]): Needle[] {
  const seen = new Set<string>();
  const needles: Needle[] = [];
  for (const game of games) {
    if (!game.series || same(game.series, game.name)) continue;
    const needle = normalize(game.series);
    if (!usableCatalogNeedle(needle) || seen.has(needle)) continue;
    seen.add(needle);
    needles.push({ name: game.series, needle });
  }
  return needles;
}

function listNeedles(list: NamedList[]): Needle[] {
  return list.flatMap((entry) =>
    entry.aliases.flatMap((alias) => {
      const needle = normalize(alias);
      if (!needle) return [];
      return [{ name: entry.name, needle }];
    }),
  );
}

function countSeries(games: CatalogGame[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const game of games) {
    if (!game.series) continue;
    const key = normalize(game.series);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

function bestGame(
  title: string,
  needles: Needle[],
  reserved: Hit[],
  seriesCounts: Map<string, number>,
): CatalogGame | undefined {
  const hits = hitsFor(title, needles)
    .filter((hit) => !inside(hit, reserved))
    .sort((a, b) => b.end - b.start - (a.end - a.start) || a.start - b.start);
  const top = hits[0];
  if (!top || (seriesCounts.get(top.needle) ?? 0) > 1) return undefined;
  const games = new Map<number, CatalogGame>();
  for (const hit of hits) {
    if (hit.start !== top.start || hit.end !== top.end || !hit.game) continue;
    games.set(hit.game.id, hit.game);
  }
  if (games.size !== 1) return undefined;
  return [...games.values()][0];
}

function matchNames(title: string, needles: Needle[], reserved: Hit[], limit: number): string[] {
  const names: string[] = [];
  for (const hit of accepted(title, needles).filter((hit) => !inside(hit, reserved))) {
    if (names.some((name) => same(name, hit.name))) continue;
    names.push(hit.name);
    if (names.length >= limit) break;
  }
  return names;
}

function hitsFor(title: string, needles: Needle[]): Hit[] {
  return needles.flatMap((needle) => {
    const span = boundedHit(title, needle.needle);
    return span ? [{ ...needle, ...span }] : [];
  });
}

function accepted(title: string, needles: Needle[]): Hit[] {
  const hits = hitsFor(title, needles);
  hits.sort((a, b) => b.end - b.start - (a.end - a.start) || a.start - b.start);

  const kept: Hit[] = [];
  for (const hit of hits) {
    const overlaps = kept.some((earlier) => hit.start < earlier.end && earlier.start < hit.end);
    if (!overlaps) kept.push(hit);
  }
  return kept;
}

function inside(hit: Hit, others: Hit[]): boolean {
  return others.some((other) => hit.start >= other.start && hit.end <= other.end);
}

function boundedHit(title: string, needle: string): { start: number; end: number } | undefined {
  if (!needle) return undefined;
  let from = 0;
  while (from <= title.length - needle.length) {
    const start = title.indexOf(needle, from);
    if (start < 0) return undefined;
    const end = start + needle.length;
    if (isBoundary(title[start - 1]) && isBoundary(title[end])) return { start, end };
    from = start + 1;
  }
  return undefined;
}

function usableCatalogNeedle(needle: string): boolean {
  if (needle.length < MIN_CATALOG_NEEDLE) return false;
  return !GENERIC_TITLES.has(needle);
}

function isBoundary(char: string | undefined): boolean {
  if (!char) return true;
  return !/[\p{L}\p{N}]/u.test(char);
}

function same(a: string, b: string): boolean {
  return normalize(a) === normalize(b);
}

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}
