import type { FeedItem } from "../feed/item";

export function FeedCard({ item, onOpen }: { item: FeedItem; onOpen: () => void }) {
  const date = formatDate(item.publishedAt);

  return (
    <article className="card">
      <button type="button" className="card-open" onClick={onOpen}>
        <p className="meta">
          <span className="accent source">{item.sourceName}</span>
          <span className="accent kind">{item.kind}</span>
        </p>
        <h2>{item.title}</h2>
        {date ? <p className="date">{date}</p> : null}
        {item.imageUrl ? <img src={item.imageUrl} alt="" /> : null}
      </button>
      <a
        className="btn btn-link card-source"
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open source: ${item.title}`}
      >
        Open source
      </a>
    </article>
  );
}

export function formatDate(value: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString();
}
