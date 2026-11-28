import { useEffect } from "react";
import type { FeedItem } from "../feed/item";
import { FeedCard } from "./FeedCard";
import { Nav } from "./Nav";

const frame =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="100%" height="100%" fill="#171717"/><text x="50%" y="50%" fill="#b8b8b8" font-family="sans-serif" font-size="20" text-anchor="middle" dominant-baseline="middle">16:9 image</text></svg>`,
  );

const sample: FeedItem = {
  id: "ui-sample",
  kind: "article",
  title: "Card title, Space Grotesk, three lines at most",
  sourceName: "Source",
  url: "https://example.com",
  publishedAt: "2026-11-27T12:00:00.000Z",
  author: "",
  imageUrl: frame,
  excerpt: "Excerpt sits in the preview only. It uses the muted text color.",
};

const colors: { name: string; value: string; note: string }[] = [
  { name: "Background", value: "#171717", note: "Page, preview navigation, and the text on a lime button" },
  { name: "Panel", value: "#1d1d1d", note: "Cards, preview, and dropdowns" },
  { name: "Text", value: "#ffffff", note: "Titles and body" },
  { name: "Muted", value: "#b8b8b8", note: "Dates, excerpts, and labels" },
  { name: "Accent", value: "#c1d94f", note: "Wordmark, source, kind, icons, and buttons" },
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
          <p className="type-card-title">Space Grotesk, 1.35rem, weight 600. Card title.</p>
          <p className="type-preview-title">Space Grotesk, 1.6rem, weight 600. Preview title.</p>
          <p className="meta">
            <span className="accent">Space Grotesk, uppercase. Source and type.</span>
          </p>
          <p className="date">Manrope, 0.8rem. Date.</p>
          <p className="type-nav">Space Grotesk, 0.68rem, uppercase. Previous item</p>
          <p className="type-cta">Space Grotesk, uppercase. Open source</p>
        </div>
      </section>

      <section>
        <h2>Measures</h2>
        <ul className="measures">
          <li>Corner radius, 6px</li>
          <li>Card width, 320px</li>
          <li>Gap between cards, 2rem</li>
          <li>Card padding, 1.25rem</li>
          <li>Preview width, 640px</li>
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
        <div className="ui-row">
          <div>
            <p className="ui-label">Rest</p>
            <div className="filters">
              <label>
                Filter
                <select defaultValue="all">
                  <option value="all">All</option>
                  <option value="article">Article</option>
                  <option value="video">Video</option>
                </select>
              </label>
            </div>
          </div>
          <div className="force-hover">
            <p className="ui-label">Hover</p>
            <div className="filters">
              <label>
                Filter
                <select defaultValue="all">
                  <option value="all">All</option>
                </select>
              </label>
            </div>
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
            <FeedCard item={sample} onOpen={() => undefined} />
          </div>
          <div className="force-hover">
            <p className="ui-label">Hover</p>
            <FeedCard item={sample} onOpen={() => undefined} />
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
              <span className="accent source">Source</span>
              <span className="accent kind">article</span>
            </p>
            <h2>Preview title, Space Grotesk</h2>
            <p className="date">11/27/2026</p>
            <img src={frame} alt="" />
            <p className="preview-excerpt">{sample.excerpt}</p>
            <a className="btn btn-outline" href="https://example.com">
              Open source
            </a>
            <a className="btn btn-outline force-hover" href="https://example.com">
              Open source hover
            </a>
          </div>
          <div className="preview-navs">
            <button type="button" className="preview-nav prev" disabled>
              <Chevron direction="left" />
              Previous item
            </button>
            <button type="button" className="preview-nav next">
              Next item
              <Chevron direction="right" />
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

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={direction === "left" ? "M15 4 7 12l8 8" : "M9 4l8 8-8 8"} />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}
