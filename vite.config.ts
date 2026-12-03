import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import type { FeedItem } from "./src/feed/item.ts";

const feedPath = resolve("data/feed.json");

function serveFeed(): Plugin {
  const attach = (middlewares: { use: (path: string, handler: (request: NodeRequest, response: NodeResponse) => Promise<void>) => void }) => {
    middlewares.use("/feed.json", async (_request, response) => {
      const items = await readFeed();
      const list = items.map(({ excerpt: _excerpt, ...item }) => item);
      sendJson(response, 200, list);
    });

    middlewares.use("/feed/excerpt", async (request, response) => {
      const id = excerptId(request.url);
      if (!id) {
        sendJson(response, 400, { excerpt: "" });
        return;
      }
      const items = await readFeed();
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

async function readFeed(): Promise<FeedItem[]> {
  const text = await readFile(feedPath, "utf8");
  const parsed: unknown = JSON.parse(text);
  if (!Array.isArray(parsed)) throw new Error("feed.json is not a list");
  return parsed as FeedItem[];
}

function excerptId(requestUrl: string | undefined): string | null {
  if (!requestUrl) return null;
  const queryAt = requestUrl.indexOf("?");
  if (queryAt < 0) return null;
  const id = new URLSearchParams(requestUrl.slice(queryAt)).get("id");
  return id?.trim() ? id : null;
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
