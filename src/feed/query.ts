import type { FeedRoster } from "./item";

export function tagsFromSearch(value: string | string[] | undefined): string[] {
  const list = Array.isArray(value) ? value : value ? [value] : [];
  const seen = new Set<string>();
  const tags: string[] = [];

  for (const raw of list) {
    const name = raw.trim();
    if (!name || seen.has(name)) continue;
    seen.add(name);
    tags.push(name);
  }

  return tags;
}

export function fromTopicsSearch(value: string | string[] | undefined): boolean {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw === "topics";
}

export function topicsHref(roster: FeedRoster): string {
  return roster === "games" ? "/topics" : `/topics?feed=${roster}`;
}

export function feedHref(roster: FeedRoster, tags: readonly string[] = [], fromTopics = false): string {
  const params = new URLSearchParams();
  if (roster !== "games") params.set("feed", roster);
  for (const tag of tagsFromSearch([...tags])) params.append("tag", tag);
  if (fromTopics) params.set("from", "topics");
  const query = params.toString();
  return query ? `/?${query}` : "/";
}
