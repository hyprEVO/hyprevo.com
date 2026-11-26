import type { FeedSource } from "./feed.ts";

const youtube = (playlistId: string) =>
  `https://www.youtube.com/feeds/videos.xml?playlist_id=${playlistId}`;

export const roster: FeedSource[] = [
  { id: "eurogamer", name: "Eurogamer", kind: "article", feedUrl: "https://www.eurogamer.net/feed" },
  { id: "rock-paper-shotgun", name: "Rock Paper Shotgun", kind: "article", feedUrl: "https://www.rockpapershotgun.com/feed" },
  { id: "pc-gamer", name: "PC Gamer", kind: "article", feedUrl: "https://www.pcgamer.com/feeds/articletype/news/" },
  { id: "kotaku", name: "Kotaku", kind: "article", feedUrl: "https://kotaku.com/games/feed" },
  { id: "vgc", name: "VGC", kind: "article", feedUrl: "https://www.videogameschronicle.com/category/news/feed" },
  { id: "nintendo-life", name: "Nintendo Life", kind: "article", feedUrl: "https://www.nintendolife.com/feeds/latest" },
  { id: "gematsu", name: "Gematsu", kind: "article", feedUrl: "https://www.gematsu.com/feed" },
  { id: "aftermath", name: "Aftermath", kind: "article", feedUrl: "https://aftermath.site/rss" },
  { id: "remap", name: "Remap", kind: "article", feedUrl: "https://remapradio.com/rss/" },
  { id: "digital-foundry", name: "Digital Foundry", kind: "video", feedUrl: youtube("UULF9PBzalIcEQCsiIkq36PyUA") },
  { id: "skill-up", name: "Skill Up", kind: "video", feedUrl: youtube("UULFZ7AeeVbyslLM_8-nVy2B8Q") },
  { id: "people-make-games", name: "People Make Games", kind: "video", feedUrl: youtube("UULFZB6V9fUov0Mx_us3MWWILg") },
];
