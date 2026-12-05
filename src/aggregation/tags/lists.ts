export type NamedList = {
  name: string;
  aliases: string[];
};

export const platforms: NamedList[] = [
  { name: "PlayStation 5", aliases: ["PS5", "PlayStation 5"] },
  { name: "PlayStation 4", aliases: ["PS4", "PlayStation 4"] },
  { name: "PlayStation", aliases: ["PlayStation"] },
  { name: "Xbox Series X/S", aliases: ["Xbox Series X", "Xbox Series S", "Series X"] },
  { name: "Xbox", aliases: ["Xbox"] },
  { name: "Nintendo Switch 2", aliases: ["Switch 2"] },
  { name: "Nintendo Switch", aliases: ["Nintendo Switch", "Switch"] },
  { name: "PC", aliases: ["PC"] },
  { name: "Steam Deck", aliases: ["Steam Deck"] },
];

export const manufacturers: NamedList[] = [
  { name: "Sony", aliases: ["Sony", "PlayStation"] },
  { name: "Nintendo", aliases: ["Nintendo"] },
  { name: "Microsoft", aliases: ["Microsoft", "Xbox"] },
  { name: "Valve", aliases: ["Valve", "Steam"] },
];

export const events: NamedList[] = [
  { name: "Nintendo Direct", aliases: ["Nintendo Direct"] },
  { name: "State of Play", aliases: ["State of Play"] },
  { name: "Xbox Games Showcase", aliases: ["Xbox Games Showcase"] },
  { name: "The Game Awards", aliases: ["The Game Awards"] },
  { name: "Summer Game Fest", aliases: ["Summer Game Fest"] },
  { name: "Gamescom", aliases: ["Gamescom", "gamescom"] },
  { name: "Tokyo Game Show", aliases: ["Tokyo Game Show", "TGS"] },
  { name: "PC Gaming Show", aliases: ["PC Gaming Show"] },
  { name: "Black Friday", aliases: ["Black Friday"] },
];
