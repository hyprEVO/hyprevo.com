import { isFeedRoster } from "../src/feed/files";
import type { FeedRoster } from "../src/feed/item";
import { readRoster } from "../src/feed/read";
import { App } from "../src/presentation/App";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ feed?: string | string[] }>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.feed) ? params.feed[0] : params.feed;
  const candidate = raw ?? null;
  const roster: FeedRoster = isFeedRoster(candidate) ? candidate : "games";

  try {
    const items = await readRoster(roster);
    return <App roster={roster} items={items} />;
  } catch {
    return <App roster={roster} items={[]} failed />;
  }
}
