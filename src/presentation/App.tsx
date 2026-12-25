"use client";

import { useEffect, useId, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FeedItem, FeedKind, FeedRoster } from "../feed/item";
import { feedHref, topicsHref } from "../feed/query";
import { FeedCard, KindIcon } from "./FeedCard";
import { Preview } from "./Preview";

const feedKinds = [
  { value: "article", label: "Articles" },
  { value: "video", label: "Videos" },
] as const satisfies readonly { value: FeedKind; label: string }[];

const feedRosters = [
  { value: "games", label: "Games" },
  { value: "ai", label: "AI" },
  { value: "tech", label: "Tech" },
] as const satisfies readonly { value: FeedRoster; label: string }[];

export function App({
  roster,
  items,
  tags = [],
  fromTopics = false,
  failed = false,
}: {
  roster: FeedRoster;
  items: FeedItem[];
  tags?: string[];
  fromTopics?: boolean;
  failed?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const initialKinds = feedKinds.map((option) => option.value);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<FeedKind[]>(initialKinds);
  const [shownSelected, setShownSelected] = useState<FeedKind[]>(initialKinds);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [shownQuery, setShownQuery] = useState("");
  const [tagFilters, setTagFilters] = useState<string[]>(tags);
  const [shownTagFilters, setShownTagFilters] = useState<string[]>(tags);
  const [seenRoster, setSeenRoster] = useState(roster);
  const [seenTags, setSeenTags] = useState(tags.join("\0"));
  const tagKey = tags.join("\0");

  if (roster !== seenRoster) {
    setSeenRoster(roster);
    setQuery("");
    setShownQuery("");
    setPreviewId(null);
    setLoading(false);
  }

  if (tagKey !== seenTags) {
    setSeenTags(tagKey);
    setTagFilters(tags);
    setShownTagFilters(tags);
  }

  useEffect(() => {
    if (!loading) return;
    let frames = 0;
    let frame = 0;
    const tick = () => {
      frames += 1;
      if (frames < 2) {
        frame = requestAnimationFrame(tick);
        return;
      }
      setShownSelected(selected);
      setShownTagFilters(tagFilters);
      setShownQuery(query);
      setLoading(false);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [loading, selected, tagFilters, query]);

  function choose(next: FeedKind[]) {
    setSelected(next);
    if (!sameKinds(next, shownSelected)) setLoading(true);
  }

  function chooseRoster(next: FeedRoster) {
    if (next === roster) return;
    setLoading(true);
    const href = feedHref(next);
    startTransition(() => {
      router.push(href);
    });
  }

  function refresh() {
    startTransition(() => {
      router.refresh();
    });
  }

  function replaceTags(next: string[]) {
    startTransition(() => {
      router.replace(feedHref(roster, next, fromTopics), { scroll: false });
    });
  }

  function selectTag(name: string) {
    setPreviewId(null);
    const next = tagFilters.includes(name) ? tagFilters : [...tagFilters, name];
    setTagFilters(next);
    setShownTagFilters(next);
    replaceTags(next);
  }

  function removeTag(name: string) {
    const next = tagFilters.filter((tag) => tag !== name);
    setTagFilters(next);
    setLoading(true);
    replaceTags(next);
  }

  function submitSearch(value: string) {
    setQuery(value);
    setShownQuery(value);
  }

  function clearSearch() {
    setQuery("");
    if (shownQuery) setLoading(true);
  }

  const visible = items
    .filter((item) => shownSelected.includes(item.kind) && matchesFeed(item, shownQuery, shownTagFilters))
    .sort((a, b) => comparePublished(a.publishedAt, b.publishedAt));
  const previewIndex = visible.findIndex((item) => item.id === previewId);
  const preview = previewIndex >= 0 ? visible[previewIndex] : undefined;

  useEffect(() => {
    if (previewId !== null && previewIndex < 0) setPreviewId(null);
  }, [previewId, previewIndex]);

  return (
    <main>
      <PageHeader />
      <div className="content">
        <section className="filters" aria-label="Filters">
          <div className="filter-main">
            <TypeFilters
              selected={selected}
              onAll={() => choose(feedKinds.map((option) => option.value))}
              onToggle={(kind) => choose(selected.length === 1 && selected[0] === kind ? [] : [kind])}
            />
            <SearchField key={roster} onSubmit={submitSearch} onClear={clearSearch} />
            {tagFilters.length > 0 ? (
              <div className="filter-tags">
                {tagFilters.map((name) => (
                  <button
                    key={name}
                    type="button"
                    className="tag filter-tag"
                    aria-label={`Remove ${name}`}
                    onClick={() => removeTag(name)}
                  >
                    <span className="tag-hash">#</span>
                    {name}
                    <ClearIcon />
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <div className="filter-tools">
            <FeedSelect value={roster} onChange={chooseRoster} />
            <RefreshButton busy={pending} onClick={refresh} />
          </div>
          {fromTopics ? (
            <Link className="topics-back" href={topicsHref(roster)}>
              <BackIcon />
              Back to Topics
            </Link>
          ) : null}
        </section>
        {failed ? <p className="status">Could not read the feed.</p> : null}
        <div className={loading || pending ? "feed is-loading" : "feed"} aria-busy={loading || pending}>
          {loading || pending ? (
            <div className="feed-loading" role="status">
              <span className="spinner" aria-hidden="true">
                <span className="spinner-ring" />
                <img src="/icon.svg" alt="" />
              </span>
              <span className="sr-only">Loading feed</span>
            </div>
          ) : null}
          {!failed && !loading && !pending && visible.length === 0 ? (
            <p className="empty">No results.</p>
          ) : (
            visible.map((item) => (
              <FeedCard key={item.id} item={item} onOpen={() => setPreviewId(item.id)} />
            ))
          )}
        </div>
      </div>
      {preview ? (
        <Preview
          roster={roster}
          item={preview}
          hasPrevious={previewIndex > 0}
          hasNext={previewIndex < visible.length - 1}
          onClose={() => setPreviewId(null)}
          onPrevious={() => setPreviewId(visible[previewIndex - 1].id)}
          onNext={() => setPreviewId(visible[previewIndex + 1].id)}
          onSelectTag={selectTag}
          related={relatedByTopTag(visible, preview, 4)}
          onOpenRelated={setPreviewId}
        />
      ) : null}
    </main>
  );
}

export function PageHeader({ divided = false }: { divided?: boolean }) {
  return (
    <header className={divided ? "is-divided" : undefined}>
      <img className="logo" src="/logotype.svg" alt="hyprEVO" />
      <p className="tagline">Stay Ahead of the Game</p>
    </header>
  );
}

export function TypeFilters({
  selected,
  onAll,
  onToggle,
}: {
  selected: readonly FeedKind[];
  onAll: () => void;
  onToggle: (kind: FeedKind) => void;
}) {
  const allOn = feedKinds.every((option) => selected.includes(option.value));
  return (
    <div className="filter-kinds" role="group" aria-label="Filter">
      <button type="button" className="filter-kind" aria-pressed={allOn} onClick={onAll}>
        <AllIcon />
        All types
      </button>
      {feedKinds.map((option) => (
        <button
          key={option.value}
          type="button"
          className="filter-kind"
          aria-pressed={!allOn && selected.includes(option.value)}
          onClick={() => onToggle(option.value)}
        >
          <KindIcon kind={option.value} />
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function FeedSelect({ value, onChange }: { value?: FeedRoster; onChange?: (roster: FeedRoster) => void }) {
  return (
    <label className="feed-picker">
      Feed
      <select
        {...(value === undefined ? { defaultValue: "games" } : { value })}
        onChange={(event) => onChange?.(event.target.value as FeedRoster)}
      >
        {feedRosters.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function SearchField({
  onSubmit,
  onClear,
}: {
  onSubmit?: (value: string) => void;
  onClear?: () => void;
} = {}) {
  const [text, setText] = useState("");
  const inputId = useId();

  return (
    <form
      className="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.(text);
      }}
    >
      <SearchIcon />
      <label className="sr-only" htmlFor={inputId}>
        Search
      </label>
      <input
        id={inputId}
        type="search"
        value={text}
        placeholder="Search"
        onChange={(event) => setText(event.target.value)}
      />
      {text ? (
        <button
          type="button"
          className="search-clear"
          aria-label="Clear search"
          onClick={() => {
            setText("");
            onClear?.();
          }}
        >
          <ClearIcon />
        </button>
      ) : null}
      <button type="submit" className="search-submit" aria-label="Submit search">
        <SubmitIcon />
      </button>
    </form>
  );
}

export function RefreshButton({ busy = false, onClick }: { busy?: boolean; onClick?: () => void }) {
  return (
    <button type="button" className="filter-kind refresh" onClick={onClick} disabled={busy} aria-busy={busy}>
      <RefreshIcon />
      Refresh
    </button>
  );
}

function RefreshIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M21 12a9 9 0 1 1-2.64-6.36" />
      <path d="M21 3v6h-6" />
    </svg>
  );
}

function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M19 12H5" />
      <path d="M11 6l-6 6 6 6" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg className="search-mark" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}

function SubmitIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  );
}

function ClearIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 6l12 12" />
      <path d="M18 6L6 18" />
    </svg>
  );
}

function AllIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </svg>
  );
}

function sameKinds(a: readonly FeedKind[], b: readonly FeedKind[]): boolean {
  return a.length === b.length && a.every((kind, index) => kind === b[index]);
}

function relatedByTopTag(items: readonly FeedItem[], current: FeedItem, limit: number): FeedItem[] {
  const tag = current.tags?.[0]?.name;
  if (!tag) return [];
  const matches: FeedItem[] = [];
  for (const item of items) {
    if (item.id === current.id) continue;
    if (!item.tags?.some((entry) => entry.name === tag)) continue;
    matches.push(item);
    if (matches.length === limit) break;
  }
  return matches;
}

function matchesFeed(item: FeedItem, query: string, tags: readonly string[]): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length > 0) {
    const haystack = [item.title, item.sourceName, item.author, ...(item.tags ?? []).map((tag) => tag.name)]
      .join(" ")
      .toLowerCase();
    if (!words.every((word) => haystack.includes(word))) return false;
  }
  if (tags.length === 0) return true;
  const names = new Set((item.tags ?? []).map((tag) => tag.name));
  return tags.every((tag) => names.has(tag));
}

function comparePublished(a: string, b: string): number {
  if (a === b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  return b.localeCompare(a);
}
