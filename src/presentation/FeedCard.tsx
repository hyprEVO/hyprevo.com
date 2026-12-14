"use client";

import { useState } from "react";
import type { FeedItem, FeedKind } from "../feed/item";

const FALLBACK_SRC = "/fallback.jpg";

export function CoverImage({ src, loading = "lazy" }: { src?: string; loading?: "lazy" | "eager" }) {
  const [failedSrc, setFailedSrc] = useState<string | undefined>();
  const missing = !src || failedSrc === src;

  return (
    <img
      src={missing ? FALLBACK_SRC : src}
      alt=""
      loading={loading}
      decoding="async"
      onError={() => {
        if (src && failedSrc !== src) setFailedSrc(src);
      }}
    />
  );
}

export function FeedCard({
  item,
  tags,
  compact = false,
  onOpen,
}: {
  item: FeedItem;
  tags?: string[];
  compact?: boolean;
  onOpen: () => void;
}) {
  const date = formatDate(item.publishedAt);
  const names = tags ?? item.tags?.map((tag) => tag.name);

  return (
    <article className={compact ? "card card-compact" : "card"}>
      <button type="button" className="card-open" onClick={onOpen}>
        <p className="meta">
          <span className="source">{item.sourceName}</span>
          <KindLabel kind={item.kind} />
        </p>
        <h2>{item.title}</h2>
        <Byline author={item.kind === "video" ? "" : item.author} date={date} />
        <CoverImage src={item.imageUrl} />
        {!compact && names && names.length > 0 ? <Tags names={names} /> : null}
        {!compact ? (
          <span className="btn btn-link card-preview">
            <PreviewIcon />
            Preview
          </span>
        ) : null}
      </button>
    </article>
  );
}

function PreviewIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function sourceAction(kind: FeedKind): string {
  if (kind === "video") return "Watch video";
  return "Read full article";
}

export function Tags({ names, onSelect }: { names: string[]; onSelect?: (name: string) => void }) {
  return (
    <span className="tags">
      {names.map((name) =>
        onSelect ? (
          <button type="button" className="tag" key={name} onClick={() => onSelect(name)}>
            <span className="tag-hash">#</span>
            {name}
          </button>
        ) : (
          <span className="tag" key={name}>
            <span className="tag-hash">#</span>
            {name}
          </span>
        ),
      )}
    </span>
  );
}

export function Byline({ author, date }: { author: string; date: string }) {
  if (!author && !date) return null;
  return (
    <p className="date">
      {author ? <span className="author">{author}</span> : null}
      {date ? <span>{date}</span> : null}
    </p>
  );
}

export function formatDate(value: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString();
}

export function KindLabel({ kind }: { kind: FeedKind }) {
  return (
    <span className="kind">
      <KindIcon kind={kind} />
      {kind}
    </span>
  );
}

export function KindIcon({ kind }: { kind: FeedKind }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {kind === "article" && (
        <>
          <path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
          <path d="M14 3v5h5" />
          <path d="M9 13h6" />
          <path d="M9 17h6" />
        </>
      )}
      {kind === "video" && (
        <>
          <rect x="3" y="6" width="18" height="12" rx="2" />
          <path d="M10 9.5v5l4.5-2.5z" />
        </>
      )}
    </svg>
  );
}
