import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

const feedPath = resolve("data/feed.json");

function serveFeed(): Plugin {
  const attach = (middlewares: { use: (path: string, handler: (request: unknown, response: NodeResponse) => Promise<void>) => void }) => {
    middlewares.use("/feed.json", async (_request, response) => {
      const body = await readFile(feedPath);
      response.setHeader("Content-Type", "application/json; charset=utf-8");
      response.end(body);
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

type NodeResponse = {
  setHeader: (name: string, value: string) => void;
  end: (body: Buffer) => void;
};

export default defineConfig({
  plugins: [react(), serveFeed()],
  server: { port: 4321 },
});
