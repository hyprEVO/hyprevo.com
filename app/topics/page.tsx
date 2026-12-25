import { isFeedRoster } from "../../src/feed/files";
import type { FeedRoster } from "../../src/feed/item";
import { readTopicSky } from "../../src/feed/read";
import { TopicsPage } from "../../src/presentation/Pages";

export const dynamic = "force-dynamic";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ feed?: string | string[] }>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.feed) ? params.feed[0] : params.feed;
  const candidate = raw ?? null;
  const roster: FeedRoster = isFeedRoster(candidate) ? candidate : "games";

  try {
    return <TopicsPage roster={roster} sky={await readTopicSky(roster)} />;
  } catch {
    return <TopicsPage roster={roster} sky={{ nodes: [], links: [] }} failed />;
  }
}
