import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { FeedItem, FeedTag } from "../feed/item.ts";

export async function readStore(filePath: string): Promise<FeedItem[]> {
  try {
    const text = await readFile(filePath, "utf8");
    if (!text.trim()) return [];
    const parsed: unknown = JSON.parse(text);
    if (!Array.isArray(parsed)) throw new Error(`${filePath} is not a list`);
    return parsed as FeedItem[];
  } catch (error) {
    if (isNotFound(error)) return [];
    throw error;
  }
}

export function merge(stored: FeedItem[], incoming: FeedItem[]): { items: FeedItem[]; added: number; updated: number } {
  const items = new Map(stored.map((item) => [item.url, item]));
  const keptTags = new Map<string, FeedTag[]>(
    stored.flatMap((item) => (item.tags ? [[item.url, item.tags] as const] : [])),
  );
  let added = 0;
  let updated = 0;
  const seenIncoming = new Set<string>();

  for (const item of incoming) {
    if (!item.url) continue;
    const next = keepTags(keptTags, item);
    if (seenIncoming.has(item.url)) {
      items.set(item.url, next);
      continue;
    }
    seenIncoming.add(item.url);
    if (items.has(item.url)) updated += 1;
    else added += 1;
    items.set(item.url, next);
  }

  return { items: [...items.values()], added, updated };
}

function keepTags(keptTags: Map<string, FeedTag[]>, item: FeedItem): FeedItem {
  const tags = keptTags.get(item.url);
  if (!tags) return item;
  return { ...item, tags };
}

export async function writeStore(filePath: string, items: FeedItem[]): Promise<void> {
  const temporary = `${filePath}.tmp`;
  await mkdir(dirname(filePath), { recursive: true });
  await writeFile(temporary, `${JSON.stringify(items, null, 2)}\n`, "utf8");
  await rename(temporary, filePath);
}

function isNotFound(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT";
}
