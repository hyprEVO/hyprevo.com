import { useEffect, useState } from "react";
import type { FeedItem, FeedKind } from "../feed/item";
import { FeedCard, KindIcon } from "./FeedCard";
import { Preview } from "./Preview";

type SortOrder = "newest" | "oldest";

const feedKinds = [
  { value: "article", label: "Articles" },
  { value: "video", label: "Videos" },
] as const satisfies readonly { value: FeedKind; label: string }[];

const sortOptions: { value: SortOrder; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
];

export function App() {
  const initialKinds = feedKinds.map((option) => option.value);
  const [items, setItems] = useState<FeedItem[]>([]);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<FeedKind[]>(initialKinds);
  const [shownSelected, setShownSelected] = useState<FeedKind[]>(initialKinds);
  const [sort, setSort] = useState<SortOrder>("newest");
  const [shownSort, setShownSort] = useState<SortOrder>("newest");
  const [previewId, setPreviewId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/feed.json")
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json() as Promise<FeedItem[]>;
      })
      .then((next) => {
        setItems(next);
        setReady(true);
      })
      .catch(() => {
        setFailed(true);
        setLoading(false);
      });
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
      setShownSort(sort);
      setLoading(false);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [ready, loading, selected, sort]);

  function choose(next: FeedKind[]) {
    setSelected(next);
    if (!sameKinds(next, shownSelected)) setLoading(true);
  }

  function chooseSort(next: SortOrder) {
    setSort(next);
    if (next !== shownSort) setLoading(true);
  }

  const visible = items
    .filter((item) => shownSelected.includes(item.kind))
    .sort((a, b) => comparePublished(a.publishedAt, b.publishedAt, shownSort));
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
          <label className="sort">
            Sort
            <select value={sort} onChange={(event) => chooseSort(event.target.value as SortOrder)}>
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </section>
        {failed ? <p className="status">Could not read the feed.</p> : null}
        <div className={loading ? "feed is-loading" : "feed"} aria-busy={loading}>
          {loading ? (
            <div className="feed-loading" role="status">
              <span className="spinner" aria-hidden="true" />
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

function comparePublished(a: string, b: string, order: SortOrder): number {
  if (a === b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  const diff = a.localeCompare(b);
  return order === "oldest" ? diff : -diff;
}
