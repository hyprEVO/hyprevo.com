import { buildFeed } from "./build-feed.ts";

const FEED_INTERVAL_MS = 30 * 60 * 1000;

console.log("Aggregating every 30 minutes.");

while (true) {
  const started = Date.now();
  console.log(`Pull started ${new Date(started).toLocaleString()}`);

  try {
    await buildFeed();
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown error";
    console.log(`Pull failed: ${message}`);
  }

  const wait = Math.max(0, FEED_INTERVAL_MS - (Date.now() - started));
  console.log(`Next pull ${new Date(Date.now() + wait).toLocaleString()}`);
  await new Promise((resolve) => setTimeout(resolve, wait));
}
