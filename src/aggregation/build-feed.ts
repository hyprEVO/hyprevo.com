import { access, rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { feedFileName } from "../feed/files.ts";
import type { FeedItem, FeedKind, FeedRoster } from "../feed/item.ts";
import { normalize } from "./normalize.ts";
import { select } from "./select.ts";
import { collectFeed } from "./sources/feed.ts";
import { rosters } from "./sources/roster.ts";
import { merge, readStore, writeStore } from "./store.ts";

const TIMEOUT_MS = 20_000;
const DATA_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "../../data");
const LEGACY_PATH = resolve(DATA_DIR, "feed.json");

export async function buildFeed(): Promise<boolean> {
  const legacy = await readStore(LEGACY_PATH);
  const incoming = new Map<FeedRoster, FeedItem[]>(rosters.map((group) => [group.id, []]));
  const failures = new Map<FeedRoster, string[]>(rosters.map((group) => [group.id, []]));

  await Promise.all(
    rosters.flatMap((group) =>
      group.sources.map(async (source) => {
        try {
          const rawItems = await collectFeed(source, TIMEOUT_MS);
          const bucket = incoming.get(group.id);
          if (!bucket) return;
          for (const raw of rawItems) {
            const item = normalize(source, raw);
            if (item) bucket.push(storedItem(item));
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
    await writeStore(path, selected.items);
    written += 1;
    added += merged.added;
    updated += merged.updated;
    removed += merged.items.length - onRoster.length;
    capDropped += selected.capDropped;
    countItems(selected.items, summaries, group.name, kindCounts, (count) => {
      total += count;
    });
  }

  if (!legacyStillNeeded) await rm(LEGACY_PATH, { force: true });
  if (written === 0) return false;

  if (removed > 0) console.log(`Removed ${removed} from sources no longer on the roster`);
  console.log(`Added ${added}, updated ${updated}, dropped ${capDropped}`);
  console.log(`Store: ${total} items (${summaries.join(", ")}; ${kindCounts.article} articles, ${kindCounts.video} videos)`);
  for (const group of rosters) console.log(resolve(DATA_DIR, feedFileName(group.id)));
  return true;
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
  if (!ok) process.exitCode = 1;
}
