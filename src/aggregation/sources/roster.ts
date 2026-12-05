import type { FeedRoster } from "../../feed/item.ts";
import type { FeedSource } from "./feed.ts";

const youtube = (playlistId: string) =>
  `https://www.youtube.com/feeds/videos.xml?playlist_id=${playlistId}`;

export type RosterGroup = {
  id: FeedRoster;
  name: string;
  sources: FeedSource[];
};

export const rosters: RosterGroup[] = [
  {
    id: "games",
    name: "Games",
    sources: [
      { id: "eurogamer", name: "Eurogamer", kind: "article", feedUrl: "https://www.eurogamer.net/feed" },
      { id: "rock-paper-shotgun", name: "Rock Paper Shotgun", kind: "article", feedUrl: "https://www.rockpapershotgun.com/feed" },
      { id: "pc-gamer", name: "PC Gamer", kind: "article", feedUrl: "https://www.pcgamer.com/feeds/articletype/news/" },
      { id: "kotaku", name: "Kotaku", kind: "article", feedUrl: "https://kotaku.com/games/feed" },
      { id: "vgc", name: "VGC", kind: "article", feedUrl: "https://www.videogameschronicle.com/category/news/feed" },
      { id: "nintendo-life", name: "Nintendo Life", kind: "article", feedUrl: "https://www.nintendolife.com/feeds/latest" },
      { id: "gematsu", name: "Gematsu", kind: "article", feedUrl: "https://www.gematsu.com/feed" },
      { id: "aftermath", name: "Aftermath", kind: "article", feedUrl: "https://aftermath.site/rss" },
      { id: "gamesindustry", name: "GamesIndustry.biz", kind: "article", feedUrl: "https://www.gamesindustry.biz/feed" },
      { id: "ars-technica", name: "Ars Technica Gaming", kind: "article", feedUrl: "https://feeds.arstechnica.com/arstechnica/gaming" },
      { id: "push-square", name: "Push Square", kind: "article", feedUrl: "https://www.pushsquare.com/feeds/latest" },
      { id: "game-informer", name: "Game Informer", kind: "article", feedUrl: "https://www.gameinformer.com/rss.xml" },
      { id: "digital-foundry", name: "Digital Foundry", kind: "video", feedUrl: youtube("UULF9PBzalIcEQCsiIkq36PyUA") },
      { id: "skill-up", name: "Skill Up", kind: "video", feedUrl: youtube("UULFZ7AeeVbyslLM_8-nVy2B8Q") },
      { id: "people-make-games", name: "People Make Games", kind: "video", feedUrl: youtube("UULFZB6V9fUov0Mx_us3MWWILg") },
      { id: "game-informer-video", name: "Game Informer", kind: "video", feedUrl: youtube("UULFK-65DO2oOxxMwphl2tYtcw") },
      { id: "playstation", name: "PlayStation", kind: "video", feedUrl: youtube("UULF-2Y8dQb0S6DtpxNgAKoJKA") },
      { id: "xbox", name: "Xbox", kind: "video", feedUrl: youtube("UULFjBp_7RuDBUYbd1LegWEJ8g") },
      { id: "nintendo", name: "Nintendo of America", kind: "video", feedUrl: youtube("UULFGIY_O-8vW4rfX98KlMkvRg") },
      { id: "pc-gamer-video", name: "PC Gamer", kind: "video", feedUrl: youtube("UULFgaPRP68bbyHnfkPhWWBrNw") },
    ],
  },
  {
    id: "ai",
    name: "AI",
    sources: [
      { id: "ars-technica-ai", name: "Ars Technica AI", kind: "article", feedUrl: "https://arstechnica.com/ai/feed/" },
      { id: "the-verge-ai", name: "The Verge AI", kind: "article", feedUrl: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml" },
      { id: "techcrunch-ai", name: "TechCrunch AI", kind: "article", feedUrl: "https://techcrunch.com/category/artificial-intelligence/feed/" },
      { id: "two-minute-papers", name: "Two Minute Papers", kind: "video", feedUrl: youtube("UULFbfYPyITQ-7l4upoX8nvctg") },
      { id: "ai-explained", name: "AI Explained", kind: "video", feedUrl: youtube("UULFNJ1Ymd5yFuUPtn21xtRbbw") },
    ],
  },
  {
    id: "tech",
    name: "Tech",
    sources: [
      { id: "toms-hardware", name: "Tom's Hardware", kind: "article", feedUrl: "https://www.tomshardware.com/feeds/tag/pc-components" },
      { id: "ars-technica-gadgets", name: "Ars Technica Gadgets", kind: "article", feedUrl: "https://feeds.arstechnica.com/arstechnica/gadgets" },
      { id: "pcworld", name: "PCWorld", kind: "article", feedUrl: "https://www.pcworld.com/feed" },
      { id: "gamers-nexus", name: "Gamers Nexus", kind: "video", feedUrl: youtube("UULFhIs72whgZI9w6d6FhwGGHA") },
      { id: "hardware-unboxed", name: "Hardware Unboxed", kind: "video", feedUrl: youtube("UULFI8iQa1hv7oV_Z8D35vVuSg") },
    ],
  },
];
