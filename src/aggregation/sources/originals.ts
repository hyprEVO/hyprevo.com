const youtube = (playlistId: string) => `https://www.youtube.com/feeds/videos.xml?playlist_id=${playlistId}`;

export const originalShows = [
  { id: "rapid-fire", feedUrl: youtube("PL-IdHimpFrrR4wVLwiDDUY32XqqSTpHyB") },
  { id: "deep-dive", feedUrl: youtube("PL-IdHimpFrrSZ_2r3sndEBGwURkTtOphS") },
  { id: "in-rotation", feedUrl: youtube("PL-IdHimpFrrQw4bwsxct1q9luClEryjjK") },
  { id: "name-that-game", feedUrl: youtube("PL-IdHimpFrrQxYihnMtlEnNq30vnzQZnd") },
  { id: "hyprevo-presents", feedUrl: youtube("PL-IdHimpFrrSkbFqGx1DVw-ltPLmpF177") },
] as const;
