"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { FeedItem, FeedRoster } from "../feed/item";
import { feedHref } from "../feed/query";
import { FeedSelect, PageHeader } from "./App";
import { FeedCard } from "./FeedCard";
import { Preview } from "./Preview";
import { TopicSky } from "./TopicSky";
import type { TopicSky as TopicSkyData } from "./topics";

const shows = [
  { id: "rapid-fire", title: "Rapid Fire", line: "Quick gaming discussion topics", image: "/shows/rapid-fire.jpg" },
  { id: "deep-dive", title: "Deep Dive", line: "Long form gameplay commentaries", image: "/shows/deep-dive.jpg" },
  { id: "in-rotation", title: "In Rotation", line: "What are we playing?", image: "/shows/in-rotation.jpg" },
  { id: "name-that-game", title: "Name That Game", line: "Test your game knowledge", image: "/shows/name-that-game.jpg" },
  { id: "hyprevo-presents", title: "hyprEVO Presents", line: "Step into the lifestyle", image: "/shows/hyprevo-presents.jpg" },
];

export function OriginalsPage({
  showId,
  items = [],
  failed = false,
}: {
  showId?: string;
  items?: FeedItem[];
  failed?: boolean;
}) {
  const show = shows.find((entry) => entry.id === showId);
  if (!show) return <OriginalsIndex />;
  return <ShowPage show={show} items={items} failed={failed} />;
}

function OriginalsIndex() {
  return (
    <main>
      <PageHeader divided />
      <section className="shows" aria-labelledby="originals-title">
        <h1 id="originals-title">Original Shows</h1>
        <ShowRow />
      </section>
    </main>
  );
}

function ShowPage({ show, items, failed }: { show: (typeof shows)[number]; items: FeedItem[]; failed: boolean }) {
  const [previewId, setPreviewId] = useState<string | null>(null);
  const previewIndex = items.findIndex((item) => item.id === previewId);
  const preview = previewIndex >= 0 ? items[previewIndex] : undefined;

  useEffect(() => {
    if (previewId !== null && previewIndex < 0) setPreviewId(null);
  }, [previewId, previewIndex]);

  return (
    <main>
      <PageHeader divided />
      <div className="content">
        <section className="shows is-show" aria-labelledby="originals-title">
          <p className="show-back">
            <a href="/originals">Original Shows</a>
          </p>
          <h1 id="originals-title">{show.title}</h1>
          <p className="show-line">{show.line}</p>
        </section>
        <div className="feed">
          {failed ? <p className="status">Could not read this show.</p> : null}
          {!failed && items.length === 0 ? <p className="empty">No videos yet.</p> : null}
          {items.map((item) => (
            <FeedCard key={item.id} item={item} onOpen={() => setPreviewId(item.id)} />
          ))}
        </div>
      </div>
      <section className="shows show-switch" aria-labelledby="other-shows-title">
        <p className="show-switch-label" id="other-shows-title">
          View our other shows as well
        </p>
        <ShowRow currentId={show.id} />
      </section>
      {preview ? (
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

export function ShowLoading() {
  return (
    <main>
      <PageHeader divided />
      <div className="content">
        <div className="feed is-loading" aria-busy="true">
          <div className="feed-loading" role="status">
            <span className="spinner" aria-hidden="true">
              <span className="spinner-ring" />
              <img src="/icon.svg" alt="" />
            </span>
            <span className="sr-only">Loading videos</span>
          </div>
        </div>
      </div>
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

export function TopicsPage({
  roster,
  sky,
  failed = false,
}: {
  roster: FeedRoster;
  sky: TopicSkyData;
  failed?: boolean;
}) {
  const router = useRouter();

  function chooseRoster(next: FeedRoster) {
    if (next === roster) return;
    router.push(next === "games" ? "/topics" : `/topics?feed=${next}`);
  }

  const openTag = useCallback(
    (name: string) => {
      router.push(feedHref(roster, [name], true));
    },
    [roster, router],
  );

  return (
    <main>
      <PageHeader divided />
      <section className="topics" aria-labelledby="topics-title">
        <div className="topics-head">
          <h1 id="topics-title">Topics</h1>
          <FeedSelect value={roster} onChange={chooseRoster} />
        </div>
        {failed ? (
          <p>Could not read the feed.</p>
        ) : sky.nodes.length === 0 ? (
          <p>No topics yet.</p>
        ) : (
          <>
            <p className="topics-hint">Larger spheres appear more often. A line means those tags showed up on the same stories.</p>
            <TopicSky key={roster} sky={sky} onSelect={openTag} />
          </>
        )}
      </section>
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
