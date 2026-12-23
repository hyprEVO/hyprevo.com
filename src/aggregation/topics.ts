import { mkdir, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import type { FeedItem } from "../feed/item.ts";
import type { TopicLink, TopicSky } from "../feed/topics.ts";

const TOPIC_LIMIT = 21;
const LINK_LIMIT = 22;

export function topicSkyFromItems(items: FeedItem[]): TopicSky {
  const counts = new Map<string, number>();
  const itemTags: string[][] = [];

  for (const item of items) {
    const names = [...new Set((item.tags ?? []).map((tag) => tag.name).filter(Boolean))];
    if (names.length === 0) continue;
    itemTags.push(names);
    for (const name of names) counts.set(name, (counts.get(name) ?? 0) + 1);
  }

  const nodes = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, TOPIC_LIMIT)
    .map(([name, count]) => ({ name, count }));
  const allowed = new Set(nodes.map((node) => node.name));
  const linkCounts = new Map<string, TopicLink>();

  for (const names of itemTags) {
    const present = names.filter((name) => allowed.has(name)).sort((a, b) => a.localeCompare(b));
    for (let i = 0; i < present.length; i += 1) {
      for (let j = i + 1; j < present.length; j += 1) {
        const source = present[i];
        const target = present[j];
        const key = `${source}\0${target}`;
        const current = linkCounts.get(key);
        if (current) current.count += 1;
        else linkCounts.set(key, { source, target, count: 1 });
      }
    }
  }

  const links = [...linkCounts.values()]
    .filter((link) => link.count >= 2)
    .sort((a, b) => b.count - a.count || a.source.localeCompare(b.source) || a.target.localeCompare(b.target))
    .slice(0, LINK_LIMIT);

  return { nodes, links };
}

export async function writeTopicSky(filePath: string, sky: TopicSky): Promise<void> {
  const temporary = `${filePath}.tmp`;
  await mkdir(dirname(filePath), { recursive: true });
  await writeFile(temporary, `${JSON.stringify(sky, null, 2)}\n`, "utf8");
  await rename(temporary, filePath);
}
