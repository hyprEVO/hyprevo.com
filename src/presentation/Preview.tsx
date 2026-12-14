"use client";

import { useEffect, useRef, useState } from "react";
import type { FeedItem, FeedRoster } from "../feed/item";
import { Byline, CoverImage, FeedCard, formatDate, KindLabel, sourceAction, Tags } from "./FeedCard";

export function Preview({
  roster,
  item,
  hasPrevious,
  hasNext,
  onClose,
  onPrevious,
  onNext,
  onSelectTag,
  related,
  onOpenRelated,
}: {
  roster?: FeedRoster;
  item: FeedItem;
  hasPrevious: boolean;
  hasNext: boolean;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onSelectTag?: (name: string) => void;
  related: FeedItem[];
  onOpenRelated: (id: string) => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const sideRef = useRef<HTMLElement>(null);
  const [fetchedExcerpt, setFetchedExcerpt] = useState<string | null>(null);
  const [excerptFailed, setExcerptFailed] = useState(false);
  const excerpt = item.excerpt !== undefined ? item.excerpt : fetchedExcerpt;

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
    if (sideRef.current) sideRef.current.scrollTop = 0;
  }, [item.id]);

  useEffect(() => {
    if (item.excerpt !== undefined || !roster) return;
    const controller = new AbortController();
    setFetchedExcerpt(null);
    setExcerptFailed(false);
    fetch(`/feed/excerpt?roster=${roster}&id=${encodeURIComponent(item.id)}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json() as Promise<{ excerpt?: string }>;
      })
      .then((body) => setFetchedExcerpt(body.excerpt ?? ""))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setExcerptFailed(true);
      });
    return () => controller.abort();
  }, [item.excerpt, item.id, roster]);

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
            <span className="source">{item.sourceName}</span>
            <KindLabel kind={item.kind} />
          </p>
          <h2 id="preview-title">{item.title}</h2>
          <Byline author={item.kind === "video" ? "" : item.author} date={date} />
          {item.tags && item.tags.length > 0 ? (
            <Tags names={item.tags.map((tag) => tag.name)} onSelect={onSelectTag} />
          ) : null}
          {videoId ? (
            <iframe
              className="preview-player"
              src={`https://www.youtube.com/embed/${videoId}`}
              title={item.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <CoverImage src={item.imageUrl} loading="eager" />
          )}
          <a className="btn btn-outline" href={item.url} target="_blank" rel="noopener noreferrer">
            {sourceAction(item.kind)}
            <ExternalIcon />
          </a>
          {excerpt ? <Excerpt text={excerpt} /> : null}
          {excerpt === null && !excerptFailed ? (
            <p className="preview-excerpt" role="status">
              Loading excerpt
            </p>
          ) : null}
          {excerptFailed ? <p className="preview-excerpt">Could not load the excerpt.</p> : null}
        </div>
        {related.length > 0 ? (
          <aside className="preview-side" ref={sideRef}>
            {item.tags?.[0] ? (
              <span className="tag preview-side-tag">
                <span className="tag-hash">#</span>
                {item.tags[0].name}
              </span>
            ) : null}
            {related.map((relatedItem) => (
              <FeedCard key={relatedItem.id} item={relatedItem} compact onOpen={() => onOpenRelated(relatedItem.id)} />
            ))}
          </aside>
        ) : null}
        <div className="preview-navs">
          <button
            type="button"
            className="preview-nav prev"
            onClick={onPrevious}
            disabled={!hasPrevious}
            aria-label="Previous item"
          >
            <ArrowIcon direction="left" />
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
            <ArrowIcon direction="right" />
          </button>
        </div>
      </div>
    </div>
  );
}

function Excerpt({ text }: { text: string }) {
  const paragraphs = text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
  return (
    <div className="preview-excerpt">
      {paragraphs.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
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

export function ArrowIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {direction === "left" ? (
        <>
          <path d="M19 12H5" />
          <path d="M11 18 5 12l6-6" />
        </>
      ) : (
        <>
          <path d="M5 12h14" />
          <path d="M13 6l6 6-6 6" />
        </>
      )}
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 7l10 10" />
      <path d="M17 7 7 17" />
    </svg>
  );
}

export function ExternalIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14 5h5v5" />
      <path d="M19 5 10 14" />
      <path d="M19 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5" />
    </svg>
  );
}
