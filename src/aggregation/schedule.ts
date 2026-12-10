import { buildFeed } from "./build-feed.ts";
import { buildOriginals } from "./originals.ts";
import { catalogIsDue, nextCatalogRefresh, refreshCatalog } from "./catalog.ts";

const FEED_INTERVAL_MS = 30 * 60 * 1000;

const nextCatalog = await nextCatalogRefresh();
console.log("Aggregating every 30 minutes.");
console.log(
  nextCatalog
    ? `Game catalog refreshes after ${nextCatalog.toLocaleString()}.`
    : "Game catalog will refresh on this pull.",
);

while (true) {
  const started = Date.now();
  console.log(`Pull started ${new Date(started).toLocaleString()}`);

  try {
    if (await catalogIsDue(started)) {
      console.log("Refreshing the game catalog.");
      await refreshCatalog();
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown error";
    console.log(`Catalog refresh failed: ${message}`);
  }

  try {
    await buildFeed();
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown error";
    console.log(`Pull failed: ${message}`);
  }

  try {
    await buildOriginals();
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown error";
    console.log(`Originals pull failed: ${message}`);
  }

  const wait = Math.max(0, FEED_INTERVAL_MS - (Date.now() - started));
  console.log(`Next pull ${new Date(Date.now() + wait).toLocaleString()}`);
  await new Promise((resolve) => setTimeout(resolve, wait));
}
