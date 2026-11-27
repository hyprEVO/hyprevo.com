import type { FeedItem } from "../feed/item";

export function FeedCard({ item }: { item: FeedItem }) {
  const date = formatDate(item.publishedAt);

  return (
    <a className="card" href={item.url}>
      <p className="meta">
        <span className="accent source">{item.sourceName}</span>
        <span className="accent kind">{item.kind}</span>
      </p>
      <h2>{item.title}</h2>
      {date ? <p className="date">{date}</p> : null}
      {item.imageUrl ? <img src={item.imageUrl} alt="" /> : null}
    </a>
  );
}

function formatDate(value: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString();
}
