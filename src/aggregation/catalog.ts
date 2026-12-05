import { readFile, rename, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const TOKEN_URL = "https://id.twitch.tv/oauth2/token";
const GAMES_URL = "https://api.igdb.com/v4/games";
const PAGE_SIZE = 500;
const REQUEST_GAP_MS = 300;
const POPULAR_PAGES = 6;
const RECENT_PAGES = 4;
const RECENT_DAYS = 540;
const CATALOG_LIMIT = 4_000;
const CATALOG_INTERVAL_MS = 30 * 24 * 60 * 60 * 1000;
const CATALOG_PATH = resolve(dirname(fileURLToPath(import.meta.url)), "../../data/catalog.json");

const GAME_FIELDS = [
  "name",
  "alternative_names.name",
  "collections.name",
  "franchises.name",
  "platforms.name",
  "genres.name",
  "involved_companies.company.name",
  "involved_companies.developer",
  "total_rating_count",
  "hypes",
  "first_release_date",
].join(",");

export type CatalogGame = {
  id: number;
  name: string;
  aliases: string[];
  series?: string;
  platforms: string[];
  studio?: string;
  genres: string[];
};

export type Catalog = {
  updatedAt: string;
  games: CatalogGame[];
};

type IgdbName = { name?: string };
type IgdbCompany = { company?: IgdbName; developer?: boolean };
type IgdbGame = {
  id: number;
  name?: string;
  alternative_names?: IgdbName[];
  collections?: IgdbName[];
  franchises?: IgdbName[];
  platforms?: IgdbName[];
  genres?: IgdbName[];
  involved_companies?: IgdbCompany[];
  total_rating_count?: number;
  hypes?: number;
  first_release_date?: number;
};

export async function catalogIsDue(now = Date.now()): Promise<boolean> {
  const updatedAt = await catalogUpdatedAt();
  if (updatedAt === undefined) return true;
  return now - updatedAt >= CATALOG_INTERVAL_MS;
}

export async function nextCatalogRefresh(now = Date.now()): Promise<Date | undefined> {
  const updatedAt = await catalogUpdatedAt();
  if (updatedAt === undefined || now - updatedAt >= CATALOG_INTERVAL_MS) return undefined;
  return new Date(updatedAt + CATALOG_INTERVAL_MS);
}

async function catalogUpdatedAt(): Promise<number | undefined> {
  try {
    const text = await readFile(CATALOG_PATH, "utf8");
    const parsed = JSON.parse(text) as { updatedAt?: unknown };
    const updatedAt = typeof parsed.updatedAt === "string" ? Date.parse(parsed.updatedAt) : Number.NaN;
    return Number.isNaN(updatedAt) ? undefined : updatedAt;
  } catch (error) {
    if (isNotFound(error)) return undefined;
    throw error;
  }
}

export async function refreshCatalog(): Promise<Catalog> {
  await loadEnvFile();
  const clientId = process.env.TWITCH_CLIENT_ID?.trim();
  const clientSecret = process.env.TWITCH_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    console.log("IGDB needs a Twitch client id and secret.");
    console.log("Create a Confidential application at https://dev.twitch.tv/console/apps");
    console.log("The OAuth redirect can be http://localhost. Generate a client secret.");
    console.log("Put TWITCH_CLIENT_ID and TWITCH_CLIENT_SECRET in .env, then run npm run catalog.");
    throw new Error("missing Twitch credentials");
  }

  const token = await accessToken(clientId, clientSecret);
  const games = new Map<number, IgdbGame>();
  await collect(games, token, clientId, POPULAR_PAGES, popularQuery);
  await collect(games, token, clientId, RECENT_PAGES, recentQuery);

  const catalog: Catalog = {
    updatedAt: new Date().toISOString(),
    games: [...games.values()]
      .sort(byAttention)
      .slice(0, CATALOG_LIMIT)
      .map(toCatalogGame)
      .filter((game): game is CatalogGame => game !== undefined),
  };

  const temporary = `${CATALOG_PATH}.tmp`;
  await writeFile(temporary, `${JSON.stringify(catalog, null, 2)}\n`, "utf8");
  await rename(temporary, CATALOG_PATH);
  console.log(`Catalog: ${catalog.games.length} games`);
  console.log(CATALOG_PATH);
  return catalog;
}

async function collect(
  games: Map<number, IgdbGame>,
  token: string,
  clientId: string,
  pages: number,
  queryFor: (offset: number) => string,
): Promise<void> {
  for (let page = 0; page < pages; page += 1) {
    const offset = page * PAGE_SIZE;
    const batch = await igdbGames(token, clientId, queryFor(offset));
    for (const game of batch) games.set(game.id, game);
    if (batch.length < PAGE_SIZE) break;
  }
}

function popularQuery(offset: number): string {
  return [
    `fields ${GAME_FIELDS};`,
    "where game_type = 0 & total_rating_count > 20;",
    "sort total_rating_count desc;",
    `limit ${PAGE_SIZE};`,
    `offset ${offset};`,
  ].join(" ");
}

function recentQuery(offset: number): string {
  const now = Math.floor(Date.now() / 1000);
  const since = now - RECENT_DAYS * 24 * 60 * 60;
  return [
    `fields ${GAME_FIELDS};`,
    `where game_type = 0 & first_release_date >= ${since} & first_release_date < ${now};`,
    "sort first_release_date desc;",
    `limit ${PAGE_SIZE};`,
    `offset ${offset};`,
  ].join(" ");
}

function toCatalogGame(game: IgdbGame): CatalogGame | undefined {
  const name = game.name?.trim();
  if (!game.id || !name) return undefined;
  const aliases = uniqueNames(game.alternative_names, name);
  const series = game.collections?.[0]?.name?.trim() || game.franchises?.[0]?.name?.trim();
  const studio = game.involved_companies?.find((company) => company.developer)?.company?.name?.trim();
  const genres = uniqueNames(game.genres).filter((genre) => genre.toLowerCase() !== "indie");
  return {
    id: game.id,
    name,
    aliases,
    ...(series && series.toLowerCase() !== name.toLowerCase() ? { series } : {}),
    platforms: uniqueNames(game.platforms),
    ...(studio ? { studio } : {}),
    genres,
  };
}

function uniqueNames(values: IgdbName[] | undefined, skip?: string): string[] {
  const seen = new Set<string>();
  const names: string[] = [];
  for (const value of values ?? []) {
    const name = value.name?.trim();
    if (!name || name.length < 3) continue;
    const key = name.toLowerCase();
    if (skip && key === skip.toLowerCase()) continue;
    if (seen.has(key)) continue;
    seen.add(key);
    names.push(name);
  }
  return names;
}

function byAttention(a: IgdbGame, b: IgdbGame): number {
  const score = (game: IgdbGame) => (game.total_rating_count ?? 0) + (game.hypes ?? 0);
  return score(b) - score(a) || (b.first_release_date ?? 0) - (a.first_release_date ?? 0);
}

async function accessToken(clientId: string, clientSecret: string): Promise<string> {
  const url = new URL(TOKEN_URL);
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("client_secret", clientSecret);
  url.searchParams.set("grant_type", "client_credentials");
  const response = await fetch(url, { method: "POST" });
  if (!response.ok) throw new Error(`Twitch token request failed (${response.status})`);
  const body = (await response.json()) as { access_token?: string };
  if (!body.access_token) throw new Error("Twitch token response had no access token");
  return body.access_token;
}

async function igdbGames(token: string, clientId: string, query: string): Promise<IgdbGame[]> {
  await wait(REQUEST_GAP_MS);
  const response = await fetch(GAMES_URL, {
    method: "POST",
    headers: {
      "Client-ID": clientId,
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
    body: query,
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`IGDB request failed (${response.status}): ${detail.slice(0, 200)}`);
  }
  const body: unknown = await response.json();
  if (!Array.isArray(body)) throw new Error("IGDB response was not a list");
  return body as IgdbGame[];
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function loadEnvFile(): Promise<void> {
  let text: string;
  try {
    text = await readFile(resolve(process.cwd(), ".env"), "utf8");
  } catch (error) {
    if (isNotFound(error)) return;
    throw error;
  }
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const splitAt = trimmed.indexOf("=");
    if (splitAt < 0) continue;
    const key = trimmed.slice(0, splitAt).trim();
    let value = trimmed.slice(splitAt + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

function isNotFound(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT";
}

const entry = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : "";
if (import.meta.url === entry) {
  try {
    await refreshCatalog();
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown error";
    if (message !== "missing Twitch credentials") console.log(message);
    process.exitCode = 1;
  }
}
