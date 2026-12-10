import { useEffect, useState } from "react";
import { originalsFileName } from "../feed/files";
import type { FeedItem } from "../feed/item";
import { PageHeader } from "./App";
import { FeedCard } from "./FeedCard";
import { Preview } from "./Preview";

const shows = [
  { id: "rapid-fire", title: "Rapid Fire", line: "Quick gaming discussion topics", image: "/shows/rapid-fire.jpg" },
  { id: "deep-dive", title: "Deep Dive", line: "Long form gameplay commentaries", image: "/shows/deep-dive.jpg" },
  { id: "in-rotation", title: "In Rotation", line: "What are we playing?", image: "/shows/in-rotation.jpg" },
  { id: "name-that-game", title: "Name That Game", line: "Test your game knowledge", image: "/shows/name-that-game.jpg" },
  { id: "hyprevo-presents", title: "hyprEVO Presents", line: "Step into the lifestyle", image: "/shows/hyprevo-presents.jpg" },
];

export function OriginalsPage() {
  const show = shows.find((entry) => entry.id === showIdFromPath());
  const [items, setItems] = useState<FeedItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [previewId, setPreviewId] = useState<string | null>(null);

  useEffect(() => {
    if (!show) return;
    const controller = new AbortController();
    setItems(null);
    setFailed(false);
    setPreviewId(null);
    fetch(`/${originalsFileName}`, { cache: "no-store", signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json() as Promise<unknown>;
      })
      .then((body) => setItems(videosFor(body, show.id)))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setFailed(true);
      });
    return () => controller.abort();
  }, [show]);

  const previewIndex = items?.findIndex((item) => item.id === previewId) ?? -1;
  const preview = previewIndex >= 0 && items ? items[previewIndex] : undefined;
  const loading = Boolean(show) && items === null && !failed;

  return (
    <main>
      <PageHeader divided />
      {show ? (
        <div className="content">
          <section className="shows is-show" aria-labelledby="originals-title">
            <p className="show-back">
              <a href="/originals">Original Shows</a>
            </p>
            <h1 id="originals-title">{show.title}</h1>
            <p className="show-line">{show.line}</p>
          </section>
          <div className={loading ? "feed is-loading" : "feed"} aria-busy={loading}>
            {loading ? (
              <div className="feed-loading" role="status">
                <span className="spinner" aria-hidden="true">
                  <span className="spinner-ring" />
                  <img src="/icon.svg" alt="" />
                </span>
                <span className="sr-only">Loading videos</span>
              </div>
            ) : null}
            {failed ? <p className="status">Could not read this show.</p> : null}
            {items && items.length === 0 ? <p className="empty">No videos yet.</p> : null}
            {items?.map((item) => (
              <FeedCard key={item.id} item={item} onOpen={() => setPreviewId(item.id)} />
            ))}
          </div>
        </div>
      ) : (
        <section className="shows" aria-labelledby="originals-title">
          <h1 id="originals-title">Original Shows</h1>
          <ShowRow />
        </section>
      )}
      {show ? (
        <section className="shows show-switch" aria-labelledby="other-shows-title">
          <p className="show-switch-label" id="other-shows-title">
            View our other shows as well
          </p>
          <ShowRow currentId={show.id} />
        </section>
      ) : null}
      {show && preview && items ? (
        <Preview
          item={preview}
          hasPrevious={previewIndex > 0}
          hasNext={previewIndex < items.length - 1}
          onClose={() => setPreviewId(null)}
          onPrevious={() => setPreviewId(items[previewIndex - 1].id)}
          onNext={() => setPreviewId(items[previewIndex + 1].id)}
          related={items.filter((item) => item.id !== preview.id).slice(0, 4)}
          onOpenRelated={setPreviewId}
        />
      ) : null}
    </main>
  );
}

function ShowRow({ currentId }: { currentId?: string }) {
  return (
    <div className="show-row">
      {shows.map((entry) => (
        <a
          className="show"
          key={entry.id}
          href={`/originals/${entry.id}`}
          aria-current={entry.id === currentId ? "page" : undefined}
        >
          <img src={entry.image} alt="" />
          <h2>{entry.title}</h2>
          <p>{entry.line}</p>
        </a>
      ))}
    </div>
  );
}

function showIdFromPath(): string | null {
  const path = window.location.pathname.replace(/\/$/, "") || "/";
  if (!path.startsWith("/originals/")) return null;
  const id = path.slice("/originals/".length);
  if (!id || id.includes("/")) return null;
  return shows.some((show) => show.id === id) ? id : null;
}

function videosFor(body: unknown, id: string): FeedItem[] {
  if (!Array.isArray(body)) return [];
  const show = body.find((entry) => isShowFeed(entry) && entry.id === id);
  return show && isShowFeed(show) ? show.items : [];
}

function isShowFeed(value: unknown): value is { id: string; items: FeedItem[] } {
  if (!value || typeof value !== "object") return false;
  const entry = value as { id?: unknown; items?: unknown };
  return typeof entry.id === "string" && Array.isArray(entry.items);
}

export function TopicsPage() {
  return (
    <main>
      <PageHeader divided />
      <div className="page">
        <h1>Topics</h1>
        <p>Hot topics will show up here.</p>
      </div>
    </main>
  );
}

export function AboutPage() {
  return (
    <main>
      <PageHeader divided />
      <div className="page about">
        <img src="/fallback.jpg" alt="" />
        <p>hyprEVO is an independent digital media platform exploring gaming, technology, artificial intelligence, and the culture surrounding them.</p>
<h2>Our roots</h2>
<p>hyprEVO began as a creative project among friends who shared an interest in gaming, digital media, and technology. Over the years, it has taken different forms, from original videos and gaming content to experiments in design, web development, and content discovery.</p>
<p>While the project has evolved, the curiosity and enthusiasm behind it remain the same.</p>
<h2>What we do</h2>
<p>Today, hyprEVO brings together news, videos, and perspectives from across gaming, AI, and technology in a single place to explore and discover.</p>
<p>Alongside curated content from around the web, hyprEVO is also a home for original content and creative experimentation.</p>
<p>The goal is simple: make it easier to discover interesting things, stay informed, and explore the subjects we enjoy.</p>
<h2>Looking ahead</h2>
<p>hyprEVO is an ongoing project, built with an interest in both the content we consume and the technology that connects us to it.</p>
<p>We'll continue to experiment, develop new features, and explore new ideas as the platform evolves.</p>
<p>Thank you for stopping by and remember to always stay ahead of the game.</p>
      </div>
    </main>
  );
}
