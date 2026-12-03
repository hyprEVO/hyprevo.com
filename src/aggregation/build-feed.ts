import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { FeedItem, FeedKind } from "../feed/item.ts";
import { normalize } from "./normalize.ts";
import { select } from "./select.ts";
import { collectFeed } from "./sources/feed.ts";
import { roster } from "./sources/roster.ts";
import { merge, readStore, writeStore } from "./store.ts";

const TIMEOUT_MS = 20_000;
const STORE_PATH = resolve(dirname(fileURLToPath(import.meta.url)), "../../data/feed.json");

export async function buildFeed(): Promise<boolean> {
  const stored = await readStore(STORE_PATH);
  const incoming: FeedItem[] = [];
  const failures: string[] = [];

  await Promise.all(
    roster.map(async (source) => {
      try {
        const rawItems = await collectFeed(source, TIMEOUT_MS);
        for (const raw of rawItems) {
          const item = normalize(source, raw);
          if (item) incoming.push(item);
        }
      } catch (error) {
        failures.push(`${source.name}: ${failureReason(error)}`);
      }
    }),
  );

  if (failures.length === roster.length) {
    console.log("Every source failed. Store left unchanged.");
    for (const failure of failures) console.log(failure);
    return false;
  }

  const merged = merge(stored, incoming);
  const names = new Set(roster.map((source) => source.name));
  const onRoster = merged.items.filter((item) => names.has(item.sourceName));
  const removed = merged.items.length - onRoster.length;
  const selected = select(onRoster);
  await writeStore(STORE_PATH, selected.items);

  for (const failure of failures) console.log(failure);
  if (removed > 0) console.log(`Removed ${removed} from sources no longer on the roster`);
  console.log(`Added ${merged.added}, updated ${merged.updated}, dropped ${selected.capDropped}`);
  console.log(`Store: ${selected.items.length} items (${kindSummary(selected.items)})`);
  console.log(STORE_PATH);
  return true;
}

function failureReason(error: unknown): string {
  if (error instanceof Error && error.name === "TimeoutError") return "timed out";
  if (error instanceof Error) return error.message;
  return "unknown error";
}

function kindSummary(items: FeedItem[]): string {
  const counts: Record<FeedKind, number> = { article: 0, video: 0 };
  for (const item of items) counts[item.kind] += 1;
  return `${counts.article} articles, ${counts.video} videos`;
}

const entry = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : "";
if (import.meta.url === entry) {
  const ok = await buildFeed();
  if (!ok) process.exitCode = 1;
}
