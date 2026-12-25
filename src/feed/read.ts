import "server-only";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { feedFileName, originalsFileName, topicsFileName } from "./files";
import type { FeedItem, FeedRoster } from "./item";
import { isTopicSky, type TopicSky } from "./topics";

export async function readRoster(roster: FeedRoster): Promise<FeedItem[]> {
  const items = await readFeedItems(feedFileName(roster));
  return items.map(withoutExcerpt);
}

export async function readTopicSky(roster: FeedRoster): Promise<TopicSky> {
  const fileName = topicsFileName(roster);
  try {
    const text = await readFile(resolve("data", fileName), "utf8");
    const parsed: unknown = JSON.parse(text);
    if (!isTopicSky(parsed)) throw new Error(`${fileName} is not a topic sky`);
    return parsed;
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT") {
      return { nodes: [], links: [] };
    }
    throw error;
  }
}

export async function readRosterItem(roster: FeedRoster, id: string): Promise<FeedItem | undefined> {
  const items = await readFeedItems(feedFileName(roster));
  return items.find((item) => item.id === id);
}

export async function readShowItems(id: string): Promise<FeedItem[]> {
  const parsed = await readJson(originalsFileName);
  if (!Array.isArray(parsed)) return [];
  const show = parsed.find((entry) => isShowFeed(entry) && entry.id === id);
  return show && isShowFeed(show) ? show.items : [];
}

function withoutExcerpt(item: FeedItem): FeedItem {
  const { excerpt: _excerpt, ...listed } = item;
  return listed as FeedItem;
}

async function readFeedItems(fileName: string): Promise<FeedItem[]> {
  const parsed = await readJson(fileName);
  if (!Array.isArray(parsed)) throw new Error(`${fileName} is not a list`);
  return parsed as FeedItem[];
}

async function readJson(fileName: string): Promise<unknown> {
  try {
    const text = await readFile(resolve("data", fileName), "utf8");
    return JSON.parse(text) as unknown;
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT") return [];
    throw error;
  }
}

function isShowFeed(value: unknown): value is { id: string; items: FeedItem[] } {
  if (!value || typeof value !== "object") return false;
  const entry = value as { id?: unknown; items?: unknown };
  return typeof entry.id === "string" && Array.isArray(entry.items);
}
