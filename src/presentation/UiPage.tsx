"use client";

import { useEffect } from "react";
import type { FeedItem } from "../feed/item";
import { FeedSelect, RefreshButton, SearchField, TypeFilters } from "./App";
import { Byline, FeedCard, KindLabel, Tags } from "./FeedCard";
import { ArrowIcon, CloseIcon, ExternalIcon } from "./Preview";
import { Nav } from "./Nav";

const frame =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="100%" height="100%" fill="#171717"/><text x="50%" y="50%" fill="#b8b8b8" font-family="sans-serif" font-size="20" text-anchor="middle" dominant-baseline="middle">16:9 image</text></svg>`,
  );

const sampleTags = ["Elden Ring Nightreign", "Elden Ring", "Xbox Series X/S", "RPG", "Microsoft", "PlayStation 5"];

const sideSamples: FeedItem[] = [
  {
    id: "ui-side-1",
    kind: "article",
    title: "A shorter card title for the sidebar",
    sourceName: "Source",
    url: "https://example.com",
    publishedAt: "2026-11-26T12:00:00.000Z",
    author: "Author Name",
    imageUrl: frame,
    excerpt: "",
  },
  {
    id: "ui-side-2",
    kind: "video",
    title: "Sidebar video title, two lines at most",
    sourceName: "Source",
    url: "https://example.com",
    publishedAt: "2026-11-25T12:00:00.000Z",
    author: "Author Name",
    imageUrl: frame,
    excerpt: "",
  },
  {
    id: "ui-side-3",
    kind: "article",
    title: "Another story that shares the first tag",
    sourceName: "Source",
    url: "https://example.com",
    publishedAt: "2026-11-24T12:00:00.000Z",
    author: "Author Name",
    imageUrl: frame,
    excerpt: "",
  },
];

const sample: FeedItem = {
  id: "ui-sample",
  kind: "article",
  title: "Card title, Space Grotesk, three lines at most",
  sourceName: "Source",
  url: "https://example.com",
  publishedAt: "2026-11-27T12:00:00.000Z",
  author: "Author Name",
  imageUrl: frame,
  excerpt: "Excerpt sits in the preview only. It uses the muted text color.",
};

const colors: { name: string; value: string; note: string }[] = [
  { name: "Background", value: "#171717", note: "Page, preview navigation, and the text on a lime button" },
  { name: "Panel", value: "#1d1d1d", note: "Cards, preview, and dropdowns" },
  { name: "Text", value: "#ffffff", note: "Titles and body" },
  { name: "Muted", value: "#b8b8b8", note: "Dates, excerpts, and labels" },
  { name: "Accent", value: "#c1d94f", note: "Wordmark, source, icons, and buttons" },
];

export function UiPage() {
  useEffect(() => {
    const previous = document.title;
    document.title = "UI — hyprEVO";
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <main className="ui-doc">
      <p className="ui-back">
        <a href="/">Feed</a>
      </p>
      <h1>UI</h1>
      <p className="ui-note">Reference for this build. Open at /ui. It is not linked from the feed.</p>

      <section>
        <h2>Color</h2>
        <div className="swatches">
          {colors.map((color) => (
            <figure className="swatch" key={color.value + color.name}>
              <div className="swatch-chip" style={{ background: color.value }} />
              <figcaption>
                <span className="swatch-name">{color.name}</span>
                <span className="swatch-value">{color.value}</span>
                <span className="swatch-note">{color.note}</span>
              </figcaption>
            </figure>
          ))}
          <figure className="swatch">
            <div className="swatch-chip swatch-border" />
            <figcaption>
              <span className="swatch-name">Border</span>
              <span className="swatch-value">rgba(255, 255, 255, 0.08)</span>
              <span className="swatch-note">Resting edge on panels</span>
            </figcaption>
          </figure>
          <figure className="swatch">
            <div className="swatch-chip swatch-border is-hot" />
            <figcaption>
              <span className="swatch-name">Border hover</span>
              <span className="swatch-value">rgba(255, 255, 255, 0.35)</span>
              <span className="swatch-note">Hover and focus</span>
            </figcaption>
          </figure>
          <figure className="swatch">
            <div className="swatch-chip swatch-scrim" />
            <figcaption>
              <span className="swatch-name">Scrim</span>
              <span className="swatch-value">rgba(0, 0, 0, 0.72)</span>
              <span className="swatch-note">Behind the preview</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section>
        <h2>Type</h2>
        <div className="type-list">
          <p className="type-body">
            Manrope, 16px. Body copy, dates, and excerpts.
          </p>
          <p className="tagline">Space Grotesk, 13px, uppercase. Stay Ahead of the Game</p>
          <p className="type-card-title">Space Grotesk, 1rem, weight 600. Card title.</p>
          <p className="type-preview-title">Space Grotesk, 1.6rem, weight 600. Preview title.</p>
          <p className="meta">
            <KindLabel kind="article" />
          </p>
          <p className="date">Manrope, 0.8rem. Date.</p>
          <p className="type-nav">Space Grotesk, 0.68rem, uppercase. Previous item</p>
          <p className="type-cta">Space Grotesk, uppercase. Read full article</p>
        </div>
      </section>

      <section>
        <h2>Measures</h2>
        <ul className="measures">
          <li>Corner radius, 6px</li>
          <li>Card width, 320px</li>
          <li>Gap between cards, 2rem</li>
          <li>Card padding, 1.25rem</li>
          <li>Preview column, 640px</li>
          <li>Preview sidebar, 320px</li>
          <li>Preview padding, 1.5rem</li>
          <li>Wordmark max width, 280px</li>
          <li>Image, 16:9</li>
        </ul>
      </section>

      <section>
        <h2>Buttons</h2>
        <p className="ui-label">Rest</p>
        <div className="ui-buttons">
          <ButtonSample className="btn btn-solid" name="Solid" />
          <ButtonSample className="btn btn-ghost" name="Ghost" />
          <ButtonSample className="btn btn-outline" name="Outline" />
          <ButtonSample className="btn btn-link" name="Text" />
        </div>
        <p className="ui-label">Hover</p>
        <div className="ui-buttons is-hover">
          <ButtonSample className="btn btn-solid" name="Solid" />
          <ButtonSample className="btn btn-ghost" name="Ghost" />
          <ButtonSample className="btn btn-outline" name="Outline" />
          <ButtonSample className="btn btn-link" name="Text" />
        </div>
        <p className="ui-note">Cards use Text. The preview uses Outline.</p>
      </section>

      <section>
        <h2>Nav</h2>
        <div className="ui-row">
          <div>
            <p className="ui-label">Open</p>
            <Nav collapsed={false} preview current="/" />
          </div>
          <div>
            <p className="ui-label">Collapsed</p>
            <Nav collapsed preview current="/" />
          </div>
        </div>
      </section>

      <section>
        <h2>Header</h2>
        <div className="ui-panel">
          <img className="logo" src="/logotype.svg" alt="hyprEVO" />
          <p className="tagline">Stay Ahead of the Game</p>
        </div>
      </section>

      <section>
        <h2>Controls</h2>
        <div className="filters">
          <div className="filter-main">
            <TypeFilters
              selected={["article"]}
              onAll={() => undefined}
              onToggle={() => undefined}
            />
            <SearchField />
          </div>
          <div className="filter-tools">
            <FeedSelect />
            <RefreshButton />
          </div>
        </div>
        <p className="status">Could not read the feed.</p>
        <p className="empty">No results.</p>
      </section>

      <section>
        <h2>Card</h2>
        <div className="ui-row">
          <div>
            <p className="ui-label">Rest</p>
            <FeedCard item={sample} tags={sampleTags} onOpen={() => undefined} />
          </div>
          <div className="force-hover">
            <p className="ui-label">Hover</p>
            <FeedCard item={sample} tags={sampleTags} onOpen={() => undefined} />
          </div>
        </div>
      </section>

      <section>
        <h2>Preview</h2>
        <div className="preview ui-preview">
          <button type="button" className="preview-close" aria-label="Close">
            <CloseIcon />
          </button>
          <div className="preview-body">
            <p className="meta">
              <span className="source">Source</span>
              <KindLabel kind="article" />
            </p>
            <h2>Preview title, Space Grotesk</h2>
            <Byline author={sample.author} date="11/27/2026" />
            <Tags names={sampleTags} />
            <img src={frame} alt="" />
            <a className="btn btn-outline" href="https://example.com">
              Read full article
              <ExternalIcon />
            </a>
            <a className="btn btn-outline force-hover" href="https://example.com">
              Read full article hover
              <ExternalIcon />
            </a>
            <p className="preview-excerpt">{sample.excerpt}</p>
          </div>
          <aside className="preview-side">
            <span className="tag preview-side-tag">
              <span className="tag-hash">#</span>
              Elden Ring Nightreign
            </span>
            {sideSamples.map((item) => (
              <FeedCard key={item.id} item={item} compact onOpen={() => undefined} />
            ))}
          </aside>
          <div className="preview-navs">
            <button type="button" className="preview-nav prev" disabled>
              <ArrowIcon direction="left" />
              Previous item
            </button>
            <button type="button" className="preview-nav next">
              Next item
              <ArrowIcon direction="right" />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

function ButtonSample({ className, name }: { className: string; name: string }) {
  return (
    <div className="ui-button">
      <button type="button" className={className}>
        Open source
      </button>
      <span>{name}</span>
    </div>
  );
}

