import type { FeedItem, FeedKind } from "../feed/item";

export function FeedCard({ item, onOpen }: { item: FeedItem; onOpen: () => void }) {
  const date = formatDate(item.publishedAt);

  return (
    <article className="card">
      <button type="button" className="card-open" onClick={onOpen}>
        <p className="meta">
          <span className="source">{item.sourceName}</span>
          <KindLabel kind={item.kind} />
        </p>
        <h2>{item.title}</h2>
        <Byline author={item.kind === "video" ? "" : item.author} date={date} />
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

function KindIcon({ kind }: { kind: FeedKind }) {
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
      {kind === "post" && <path d="M5 6h14a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H9l-4 3v-3H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z" />}
    </svg>
  );
}
