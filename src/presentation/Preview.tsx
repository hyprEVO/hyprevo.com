import { useEffect, useRef } from "react";
import type { FeedItem } from "../feed/item";
import { formatDate } from "./FeedCard";

export function Preview({
  item,
  hasPrevious,
  hasNext,
  onClose,
  onPrevious,
  onNext,
}: {
  item: FeedItem;
  hasPrevious: boolean;
  hasNext: boolean;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const overflow = document.body.style.overflow;
    dialogRef.current?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft" && hasPrevious) onPrevious();
      if (event.key === "ArrowRight" && hasNext) onNext();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [hasPrevious, hasNext, onClose, onPrevious, onNext]);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [item.id]);

  const date = formatDate(item.publishedAt);
  const videoId = item.kind === "video" ? youtubeId(item.url) : undefined;

  return (
    <div className="preview-backdrop" onClick={onClose}>
      <div
        className="preview"
        role="dialog"
        aria-modal="true"
        aria-labelledby="preview-title"
        tabIndex={-1}
        ref={dialogRef}
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="preview-close" onClick={onClose} aria-label="Close">
          <CloseIcon />
        </button>
        <div className="preview-body" ref={bodyRef}>
          <p className="meta">
            <span className="accent source">{item.sourceName}</span>
            <span className="accent kind">{item.kind}</span>
          </p>
          <h2 id="preview-title">{item.title}</h2>
          {date ? <p className="date">{date}</p> : null}
          {videoId ? (
            <iframe
              className="preview-player"
              src={`https://www.youtube.com/embed/${videoId}`}
              title={item.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : item.imageUrl ? (
            <img src={item.imageUrl} alt="" />
          ) : null}
          {item.excerpt ? <p className="preview-excerpt">{item.excerpt}</p> : null}
          <a className="btn btn-outline" href={item.url} target="_blank" rel="noopener noreferrer">
            Open source
          </a>
        </div>
        <div className="preview-navs">
          <button
            type="button"
            className="preview-nav prev"
            onClick={onPrevious}
            disabled={!hasPrevious}
            aria-label="Previous item"
          >
            <Chevron direction="left" />
            Previous item
          </button>
          <button
            type="button"
            className="preview-nav next"
            onClick={onNext}
            disabled={!hasNext}
            aria-label="Next item"
          >
            Next item
            <Chevron direction="right" />
          </button>
        </div>
      </div>
    </div>
  );
}

function youtubeId(url: string): string | undefined {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return undefined;
  }

  const host = parsed.hostname.replace(/^www\./, "");
  if (host === "youtu.be") {
    const id = parsed.pathname.slice(1).split("/")[0];
    return id || undefined;
  }
  if (host !== "youtube.com" && host !== "m.youtube.com") return undefined;
  if (parsed.pathname === "/watch") return parsed.searchParams.get("v") || undefined;
  const match = parsed.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/);
  return match?.[1];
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
