import { readShowItems } from "../../../src/feed/read";
import { OriginalsPage } from "../../../src/presentation/Pages";

export const dynamic = "force-dynamic";

export default async function OriginalShowPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  try {
    const items = await readShowItems(id);
    return <OriginalsPage showId={id} items={items} />;
  } catch {
    return <OriginalsPage showId={id} items={[]} failed />;
  }
}
