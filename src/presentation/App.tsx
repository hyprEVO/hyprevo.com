import { useEffect, useRef, useState } from "react";
import { feedFileName } from "../feed/files";
import type { FeedItem, FeedKind, FeedRoster } from "../feed/item";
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

export function App() {
  const initialKinds = feedKinds.map((option) => option.value);
  const [items, setItems] = useState<FeedItem[]>([]);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<FeedKind[]>(initialKinds);
  const [shownSelected, setShownSelected] = useState<FeedKind[]>(initialKinds);
  const [roster, setRoster] = useState<FeedRoster>("games");
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const rosterRef = useRef(roster);
  const loadRef = useRef<AbortController | null>(null);
  rosterRef.current = roster;

  function reload(next: FeedRoster = rosterRef.current) {
    loadRef.current?.abort();
    const controller = new AbortController();
    loadRef.current = controller;
    setRefreshing(true);
    setFailed(false);
    fetch(`/${feedFileName(next)}`, { cache: "no-store", signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json() as Promise<FeedItem[]>;
      })
      .then((nextItems) => {
        setItems(nextItems);
        setReady(true);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setFailed(true);
        setLoading(false);
      })
      .finally(() => {
        if (controller.signal.aborted) return;
        setRefreshing(false);
      });
  }

  useEffect(() => {
    reload("games");
    return () => loadRef.current?.abort();
  }, []);

  useEffect(() => {
    if (!ready || !loading) return;
    let frames = 0;
    let frame = 0;
    const tick = () => {
      frames += 1;
      if (frames < 2) {
        frame = requestAnimationFrame(tick);
        return;
      }
      setShownSelected(selected);
      setLoading(false);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [ready, loading, selected]);

  function choose(next: FeedKind[]) {
    setSelected(next);
    if (!sameKinds(next, shownSelected)) setLoading(true);
  }

  function chooseRoster(next: FeedRoster) {
    rosterRef.current = next;
    setRoster(next);
    setLoading(true);
    reload(next);
  }

  const visible = items
    .filter((item) => shownSelected.includes(item.kind))
    .sort((a, b) => comparePublished(a.publishedAt, b.publishedAt));
  const previewIndex = visible.findIndex((item) => item.id === previewId);
  const preview = previewIndex >= 0 ? visible[previewIndex] : undefined;

  useEffect(() => {
    if (previewId !== null && previewIndex < 0) setPreviewId(null);
  }, [previewId, previewIndex]);

  return (
    <main>
      <header>
        <img className="logo" src="/logotype.svg" alt="hyprEVO" />
        <p className="tagline">Stay Ahead of the Game</p>
      </header>
      <div className="content">
        <section className="filters" aria-label="Filters">
          <TypeFilters
            selected={selected}
            onAll={() => choose(feedKinds.map((option) => option.value))}
            onToggle={(kind) => choose(selected.length === 1 && selected[0] === kind ? [] : [kind])}
          />
          <div className="filter-tools">
            <FeedSelect value={roster} onChange={chooseRoster} />
            <RefreshButton busy={refreshing} onClick={() => reload()} />
          </div>
        </section>
        {failed ? <p className="status">Could not read the feed.</p> : null}
        <div className={loading || refreshing ? "feed is-loading" : "feed"} aria-busy={loading || refreshing}>
          {loading || refreshing ? (
            <div className="feed-loading" role="status">
              <span className="spinner" aria-hidden="true">
                <span className="spinner-ring" />
                <img src="/icon.svg" alt="" />
              </span>
              <span className="sr-only">Loading feed</span>
            </div>
          ) : null}
          {ready && visible.length === 0 && !loading ? (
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
        />
      ) : null}
    </main>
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

function comparePublished(a: string, b: string): number {
  if (a === b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  return b.localeCompare(a);
}
