export type TopicNode = {
  name: string;
  count: number;
};

export type TopicLink = {
  source: string;
  target: string;
  count: number;
};

export type TopicSky = {
  nodes: TopicNode[];
  links: TopicLink[];
};

export function isTopicSky(value: unknown): value is TopicSky {
  if (!value || typeof value !== "object") return false;
  const sky = value as { nodes?: unknown; links?: unknown };
  return Array.isArray(sky.nodes) && Array.isArray(sky.links);
}
