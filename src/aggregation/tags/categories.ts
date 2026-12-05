import type { FeedTag } from "../../feed/item.ts";
import type { RawFeedItem } from "../sources/feed.ts";

const TAG_LIMIT = 8;

export function categoryNames(raw: RawFeedItem): string[] {
  const names: string[] = [];
  const seen = new Set<string>();
  for (const name of flatten(raw.categories).concat(flatten(raw.rawCategories))) {
    const clean = name.replace(/\s+/g, " ").trim();
    const key = clean.toLowerCase();
    if (!clean || seen.has(key)) continue;
    seen.add(key);
    names.push(clean);
  }
  return names;
}

export function withoutSharedCategories(groups: string[][]): string[][] {
  if (groups.length === 0) return groups;
  const counts = new Map<string, number>();
  for (const names of groups) {
    for (const key of new Set(names.map((name) => name.toLowerCase()))) {
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  const shared = new Set([...counts].filter(([, count]) => count === groups.length).map(([key]) => key));
  return groups.map((names) => names.filter((name) => !shared.has(name.toLowerCase())));
}

export function categoryTags(names: string[]): FeedTag[] {
  return names.slice(0, TAG_LIMIT).map((name) => ({ kind: "topic", name }));
}

function flatten(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap((entry) => flatten(entry));
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (typeof record._ === "string") return [record._];
    const attributes = record.$;
    if (attributes && typeof attributes === "object") {
      const term = (attributes as Record<string, unknown>).term;
      if (typeof term === "string") return [term];
    }
  }
  return [];
}
