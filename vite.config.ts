import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { feedFileName, feedRosters, isFeedRoster, originalsFileName } from "./src/feed/files.ts";
import type { FeedItem, FeedRoster } from "./src/feed/item.ts";

function serveFeed(): Plugin {
  const attach = (middlewares: { use: (path: string, handler: (request: NodeRequest, response: NodeResponse) => Promise<void>) => void }) => {
    for (const roster of feedRosters) {
      middlewares.use(`/${feedFileName(roster)}`, async (_request, response) => {
        const items = await readFeed(roster);
        const list = items.map(({ excerpt: _excerpt, ...item }) => item);
        sendJson(response, 200, list);
      });
    }

    middlewares.use(`/${originalsFileName}`, async (_request, response) => {
      sendJson(response, 200, await readOriginals());
    });

    middlewares.use("/feed/excerpt", async (request, response) => {
      const roster = queryValue(request.url, "roster");
      const id = queryValue(request.url, "id");
      if (!isFeedRoster(roster) || !id) {
        sendJson(response, 400, { excerpt: "" });
        return;
      }
      const items = await readFeed(roster);
      const item = items.find((entry) => entry.id === id);
      if (!item) {
        sendJson(response, 404, { excerpt: "" });
        return;
      }
      sendJson(response, 200, { excerpt: item.excerpt });
    });
  };

  return {
    name: "serve-feed",
    configureServer(server) {
      attach(server.middlewares);
    },
    configurePreviewServer(server) {
      attach(server.middlewares);
    },
  };
}

async function readOriginals(): Promise<unknown> {
  try {
    const text = await readFile(resolve("data", originalsFileName), "utf8");
    const parsed: unknown = JSON.parse(text);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT") return [];
    throw error;
  }
}

async function readFeed(roster: FeedRoster): Promise<FeedItem[]> {
  try {
    const text = await readFile(resolve("data", feedFileName(roster)), "utf8");
    const parsed: unknown = JSON.parse(text);
    if (!Array.isArray(parsed)) throw new Error(`${feedFileName(roster)} is not a list`);
    return parsed as FeedItem[];
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT") return [];
    throw error;
  }
}

function queryValue(requestUrl: string | undefined, key: string): string | null {
  if (!requestUrl) return null;
  const queryAt = requestUrl.indexOf("?");
  if (queryAt < 0) return null;
  const value = new URLSearchParams(requestUrl.slice(queryAt)).get(key);
  return value?.trim() ? value : null;
}

function sendJson(response: NodeResponse, status: number, body: unknown) {
  response.statusCode = status;
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader("Cache-Control", "no-store");
  response.end(JSON.stringify(body));
}

type NodeRequest = {
  url?: string;
};

type NodeResponse = {
  statusCode: number;
  setHeader: (name: string, value: string) => void;
  end: (body: string) => void;
};

export default defineConfig({
  plugins: [react(), serveFeed()],
  server: { port: 4321 },
});
