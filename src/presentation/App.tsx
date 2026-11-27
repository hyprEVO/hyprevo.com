import { useEffect, useState } from "react";
import type { FeedItem, FeedKind } from "../feed/item";
import { FeedCard } from "./FeedCard";

type KindFilter = "all" | FeedKind;
type SortOrder = "newest" | "oldest";

const kindOptions: { value: KindFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "article", label: "Article" },
  { value: "video", label: "Video" },
  { value: "post", label: "Post" },
];

const sortOptions: { value: SortOrder; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
];

export function App() {
  const [items, setItems] = useState<FeedItem[]>([]);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [kind, setKind] = useState<KindFilter>("all");
  const [sort, setSort] = useState<SortOrder>("newest");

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
      .catch(() => setFailed(true));
  }, []);

  const visible = items
    .filter((item) => kind === "all" || item.kind === kind)
    .sort((a, b) => comparePublished(a.publishedAt, b.publishedAt, sort));

  return (
    <main>
      <header>
        <img className="logo" src="/logotype.svg" alt="hyprEVO" />
        <p className="tagline">Stay Ahead of the Game</p>
      </header>
      <div className="content">
        <section className="filters" aria-label="Filters">
          <label>
            Filter
            <select
              value={kind}
              onChange={(event) => setKind(event.target.value as KindFilter)}
            >
              {kindOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Sort
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as SortOrder)}
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </section>
        {failed ? <p className="status">Could not read the feed.</p> : null}
        <div className="feed">
          {ready && visible.length === 0 ? (
            <p className="empty">No results.</p>
          ) : (
            visible.map((item) => <FeedCard key={item.id} item={item} />)
          )}
        </div>
      </div>
    </main>
  );
}

function comparePublished(a: string, b: string, order: SortOrder): number {
  if (a === b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  const diff = a.localeCompare(b);
  return order === "oldest" ? diff : -diff;
}
