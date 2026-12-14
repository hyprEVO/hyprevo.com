import { isFeedRoster } from "../../../src/feed/files";
import { readRosterItem } from "../../../src/feed/read";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const roster = url.searchParams.get("roster");
  const id = url.searchParams.get("id")?.trim() ?? "";
  if (!isFeedRoster(roster) || !id) return json({ excerpt: "" }, 400);

  try {
    const item = await readRosterItem(roster, id);
    if (!item) return json({ excerpt: "" }, 404);
    return json({ excerpt: item.excerpt }, 200);
  } catch {
    return json({ excerpt: "" }, 500);
  }
}

function json(body: unknown, status: number) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}
