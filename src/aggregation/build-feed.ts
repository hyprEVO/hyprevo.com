import { access, readFile, rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { feedFileName, topicsFileName } from "../feed/files.ts";
import type { FeedItem, FeedKind, FeedRoster, FeedTag } from "../feed/item.ts";
import type { CatalogGame } from "./catalog.ts";
import { normalize } from "./normalize.ts";
import { select } from "./select.ts";
import { buildOriginals } from "./originals.ts";
import { collectFeed } from "./sources/feed.ts";
import { rosters } from "./sources/roster.ts";
import { merge, readStore, writeStore } from "./store.ts";
import { topicSkyFromItems, writeTopicSky } from "./topics.ts";
import { categoryNames, categoryTags, withoutSharedCategories } from "./tags/categories.ts";
import { createTagger } from "./tags/tagger.ts";

const TIMEOUT_MS = 20_000;
const DATA_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "../../data");
const LEGACY_PATH = resolve(DATA_DIR, "feed.json");

export async function buildFeed(): Promise<boolean> {
  const tagTitle = await loadTagger();
  const legacy = await readStore(LEGACY_PATH);
  const incoming = new Map<FeedRoster, FeedItem[]>(rosters.map((group) => [group.id, []]));
  const categories = new Map<FeedRoster, Map<string, FeedTag[]>>(rosters.map((group) => [group.id, new Map()]));
  const failures = new Map<FeedRoster, string[]>(rosters.map((group) => [group.id, []]));

  await Promise.all(
    rosters.flatMap((group) =>
      group.sources.map(async (source) => {
        try {
          const rawItems = await collectFeed(source, TIMEOUT_MS);
          const bucket = incoming.get(group.id);
          if (!bucket) return;
          const pending: FeedItem[] = [];
          const names: string[][] = [];
          for (const raw of rawItems) {
            const item = normalize(source, raw);
            if (!item) continue;
            if (group.id === "games") {
              bucket.push(storedItem(item));
              continue;
            }
            pending.push(storedItem(item));
            names.push(categoryNames(raw));
          }
          const stripped = withoutSharedCategories(names);
          const rosterCategories = categories.get(group.id);
          for (const [index, item] of pending.entries()) {
            rosterCategories?.set(item.url, categoryTags(stripped[index] ?? []));
            bucket.push(item);
          }
        } catch (error) {
          failures.get(group.id)?.push(`${group.name} / ${source.name}: ${failureReason(error)}`);
        }
      }),
    ),
  );

  const summaries: string[] = [];
  const kindCounts: Record<FeedKind, number> = { article: 0, video: 0 };
  let total = 0;
  let added = 0;
  let updated = 0;
  let removed = 0;
  let capDropped = 0;
  let tagged = 0;
  let categorized = 0;
  let written = 0;
  let legacyStillNeeded = false;

  for (const group of rosters) {
    const path = resolve(DATA_DIR, feedFileName(group.id));
    const groupFailures = failures.get(group.id) ?? [];
    for (const failure of groupFailures) console.log(failure);

    if (groupFailures.length === group.sources.length) {
      console.log(`${group.name}: every source failed. File left unchanged.`);
      if (!(await fileExists(path))) legacyStillNeeded = true;
      countItems(await readIfPresent(path), summaries, group.name, kindCounts, (count) => {
        total += count;
      });
      continue;
    }

    const hadFile = await fileExists(path);
    const stored = hadFile
      ? await readStore(path)
      : legacy.filter((item) => itemRoster(item) === group.id);
    const merged = merge(stored.map(storedItem), incoming.get(group.id) ?? []);
    const names = new Set(group.sources.map((source) => source.name));
    const onRoster = merged.items.filter((item) => names.has(item.sourceName)).map(storedItem);
    const selected = select(onRoster);
    const withTags =
      group.id === "games"
        ? tagGames(selected.items, tagTitle)
        : applyCategoryTags(selected.items, categories.get(group.id));
    tagged += withTags.tagged;
    categorized += withTags.categorized;
    await writeStore(path, withTags.items);
    await writeTopicSky(resolve(DATA_DIR, topicsFileName(group.id)), topicSkyFromItems(withTags.items));
    written += 1;
    added += merged.added;
    updated += merged.updated;
    removed += merged.items.length - onRoster.length;
    capDropped += selected.capDropped;
    countItems(withTags.items, summaries, group.name, kindCounts, (count) => {
      total += count;
    });
  }

  if (!legacyStillNeeded) await rm(LEGACY_PATH, { force: true });
  if (written === 0) return false;

  if (removed > 0) console.log(`Removed ${removed} from sources no longer on the roster`);
  if (tagged > 0) console.log(`Tagged ${tagged}`);
  if (categorized > 0) console.log(`Categorized ${categorized}`);
  console.log(`Added ${added}, updated ${updated}, dropped ${capDropped}`);
  console.log(`Store: ${total} items (${summaries.join(", ")}; ${kindCounts.article} articles, ${kindCounts.video} videos)`);
  for (const group of rosters) {
    console.log(resolve(DATA_DIR, feedFileName(group.id)));
    console.log(resolve(DATA_DIR, topicsFileName(group.id)));
  }
  return true;
}

async function loadTagger(): Promise<((title: string, sourceName: string) => FeedTag[]) | undefined> {
  try {
    const text = await readFile(resolve(DATA_DIR, "catalog.json"), "utf8");
    const parsed = JSON.parse(text) as { games?: CatalogGame[] };
    if (!parsed.games?.length) {
      console.log("Game catalog is empty. Games stories left untagged.");
      return undefined;
    }
    return createTagger(parsed.games);
  } catch (error) {
    if (isNotFound(error)) {
      console.log("Game catalog is missing. Games stories left untagged.");
      return undefined;
    }
    throw error;
  }
}

function tagGames(
  items: FeedItem[],
  tagTitle: ((title: string, sourceName: string) => FeedTag[]) | undefined,
): { items: FeedItem[]; tagged: number; categorized: number } {
  if (!tagTitle) return { items, tagged: 0, categorized: 0 };
  let tagged = 0;
  const next = items.map((item) => {
    const tags = tagTitle(item.title, item.sourceName);
    if (!sameTags(item.tags, tags)) tagged += 1;
    return { ...item, tags };
  });
  return { items: next, tagged, categorized: 0 };
}

function sameTags(current: FeedTag[] | undefined, next: FeedTag[]): boolean {
  if (!current || current.length !== next.length) return false;
  return current.every((tag, index) => tag.kind === next[index]?.kind && tag.name === next[index]?.name);
}

function applyCategoryTags(
  items: FeedItem[],
  categories: Map<string, FeedTag[]> | undefined,
): { items: FeedItem[]; tagged: number; categorized: number } {
  if (!categories) return { items, tagged: 0, categorized: 0 };
  let categorized = 0;
  const next = items.map((item) => {
    const tags = categories.get(item.url);
    if (!tags) return item;
    if (tags.length === 0) {
      if (!item.tags) return item;
      const { tags: _tags, ...rest } = item;
      return rest;
    }
    categorized += 1;
    return { ...item, tags };
  });
  return { items: next, tagged: 0, categorized };
}

function isNotFound(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT";
}

function countItems(
  items: FeedItem[],
  summaries: string[],
  name: string,
  kindCounts: Record<FeedKind, number>,
  addTotal: (count: number) => void,
): void {
  summaries.push(`${name} ${items.length}`);
  addTotal(items.length);
  for (const item of items) kindCounts[item.kind] += 1;
}

async function readIfPresent(path: string): Promise<FeedItem[]> {
  return (await fileExists(path)) ? readStore(path) : [];
}

async function fileExists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

function itemRoster(item: FeedItem): FeedRoster {
  const roster = (item as { roster?: string }).roster;
  if (roster === "ai" || roster === "tech" || roster === "games") return roster;
  return "games";
}

function storedItem(item: FeedItem): FeedItem {
  const { roster: _roster, ...rest } = item as FeedItem & { roster?: string };
  return rest;
}

function failureReason(error: unknown): string {
  if (error instanceof Error && error.name === "TimeoutError") return "timed out";
  if (error instanceof Error) return error.message;
  return "unknown error";
}

const entry = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : "";
if (import.meta.url === entry) {
  const ok = await buildFeed();
  try {
    await buildOriginals();
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown error";
    console.log(`Originals pull failed: ${message}`);
  }
  if (!ok) process.exitCode = 1;
}
