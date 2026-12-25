import { isFeedRoster } from "../src/feed/files";
import type { FeedRoster } from "../src/feed/item";
import { fromTopicsSearch, tagsFromSearch } from "../src/feed/query";
import { readRoster } from "../src/feed/read";
import { App } from "../src/presentation/App";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ feed?: string | string[]; tag?: string | string[]; from?: string | string[] }>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.feed) ? params.feed[0] : params.feed;
  const candidate = raw ?? null;
  const roster: FeedRoster = isFeedRoster(candidate) ? candidate : "games";
  const tags = tagsFromSearch(params.tag);
  const fromTopics = fromTopicsSearch(params.from);

  try {
    const items = await readRoster(roster);
    return <App roster={roster} items={items} tags={tags} fromTopics={fromTopics} />;
  } catch {
    return <App roster={roster} items={[]} tags={tags} fromTopics={fromTopics} failed />;
  }
}
