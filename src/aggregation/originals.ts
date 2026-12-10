import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { originalsFileName } from "../feed/files.ts";
import type { FeedItem } from "../feed/item.ts";
import { normalize } from "./normalize.ts";
import { collectFeed } from "./sources/feed.ts";
import { originalShows } from "./sources/originals.ts";

const TIMEOUT_MS = 20_000;
const DATA_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "../../data");

type OriginalShowFile = {
  id: string;
  items: FeedItem[];
};

export async function buildOriginals(): Promise<void> {
  const path = resolve(DATA_DIR, originalsFileName);
  const previous = new Map((await readOriginals(path)).map((show) => [show.id, show.items]));
  const next: OriginalShowFile[] = [];

  for (const show of originalShows) {
    try {
      const rawItems = await collectFeed(
        { id: show.id, name: "hyprEVO", kind: "video", feedUrl: show.feedUrl },
        TIMEOUT_MS,
      );
      const items = rawItems
        .flatMap((raw) => {
          const item = normalize({ id: show.id, name: "hyprEVO", kind: "video", feedUrl: show.feedUrl }, raw);
          return item ? [item] : [];
        })
        .sort((a, b) => comparePublished(a.publishedAt, b.publishedAt));
      next.push({ id: show.id, items });
      console.log(`${show.id}: ${items.length} videos`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "unknown error";
      const kept = previous.get(show.id) ?? [];
      next.push({ id: show.id, items: kept });
      console.log(`${show.id}: ${message}. Kept ${kept.length} stored videos.`);
    }
  }

  const temporary = `${path}.tmp`;
  await mkdir(dirname(path), { recursive: true });
  await writeFile(temporary, `${JSON.stringify(next, null, 2)}\n`, "utf8");
  await rename(temporary, path);
  console.log(path);
}

async function readOriginals(path: string): Promise<OriginalShowFile[]> {
  try {
    const text = await readFile(path, "utf8");
    const parsed: unknown = JSON.parse(text);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((entry) => {
      if (!entry || typeof entry !== "object") return [];
      const id = "id" in entry && typeof entry.id === "string" ? entry.id : "";
      const items = "items" in entry && Array.isArray(entry.items) ? (entry.items as FeedItem[]) : null;
      if (!id || !items) return [];
      return [{ id, items }];
    });
  } catch {
    return [];
  }
}

function comparePublished(a: string, b: string): number {
  if (a === b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  return b.localeCompare(a);
}

const entry = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : "";
if (import.meta.url === entry) {
  await buildOriginals();
}
