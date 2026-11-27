import { useEffect, useState } from "react";
import type { FeedItem } from "../feed/item";
import { FeedCard } from "./FeedCard";

export function App() {
  const [items, setItems] = useState<FeedItem[]>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch("/feed.json")
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json() as Promise<FeedItem[]>;
      })
      .then(setItems)
      .catch(() => setFailed(true));
  }, []);

  return (
    <main>
      <header>
        <img className="logo" src="/logotype.svg" alt="hyprEVO" />
        <p className="tagline">Always Evolving - Always Gaming</p>
      </header>
      {failed ? <p className="status">Could not read the feed.</p> : null}
      <div className="feed">
        {items.map((item) => (
          <FeedCard key={item.id} item={item} />
        ))}
      </div>
    </main>
  );
}
