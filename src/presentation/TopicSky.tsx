"use client";

import { useEffect, useRef, useState } from "react";
import {
  forceCenter,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  type SimulationLinkDatum,
  type SimulationNodeDatum,
} from "d3-force";
import { drag } from "d3-drag";
import { select, type Selection as D3Selection } from "d3-selection";
import type { TopicLink, TopicNode, TopicSky as TopicSkyData } from "./topics";

type SkyNode = TopicNode &
  SimulationNodeDatum & {
    radius: number;
    accent: boolean;
    labeled: boolean;
    small: boolean;
    labelWidth: number;
    phase: number;
    drift: number;
    float: number;
    px: number;
    py: number;
  };

type SkyLink = SimulationLinkDatum<SkyNode> & {
  count: number;
};

const ACCENT_COUNT = 3;
const LABEL_RADIUS = 11;
const LABEL_DROP = 14;
const LABEL_HEIGHT = 16;
const SMALL_LABEL_DROP = 12;
const SMALL_LABEL_HEIGHT = 13;
const EDGE_GAP = 8;

export function TopicSky({ sky, onSelect }: { sky: TopicSkyData; onSelect?: (name: string) => void }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<TopicNode | null>(null);

  useEffect(() => {
    const frame = frameRef.current;
    const svgElement = svgRef.current;
    if (!frame || !svgElement || sky.nodes.length === 0) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nodes = layoutNodes(sky.nodes);
    const links = layoutLinks(sky.links, nodes);
    const svg = select(svgElement);
    svg.selectAll("*").remove();
    paintSpheres(svg);

    const linkLayer = svg.append("g").attr("class", "topic-links");
    const nodeLayer = svg.append("g").attr("class", "topic-nodes");

    const link = linkLayer
      .selectAll<SVGLineElement, SkyLink>("line")
      .data(links)
      .join("line")
      .attr("class", (entry) => (entry.count >= 6 ? "topic-link is-strong" : "topic-link"))
      .style("animation-duration", (_entry, index) => `${1.6 + (index % 5) * 0.28}s`)
      .style("animation-delay", (_entry, index) => `${-(index % 7) * 0.22}s`);

    if (reduceMotion) frame.classList.add("is-still");
    else frame.classList.remove("is-still");

    const node = nodeLayer
      .selectAll<SVGGElement, SkyNode>("g")
      .data(nodes)
      .join("g")
      .attr("class", (entry) => (entry.accent ? "topic-node is-accent" : "topic-node"))
      .attr("role", "button")
      .attr("tabindex", 0)
      .attr("aria-label", (entry) => `${entry.name}, ${entry.count}. Show matching stories.`)
      .on("mouseenter", (_event, entry) => setHover({ name: entry.name, count: entry.count }))
      .on("mouseleave", () => setHover(null))
      .on("click", (_event, entry) => onSelect?.(entry.name))
      .on("keydown", (event, entry) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        onSelect?.(entry.name);
      });

    node.append("circle").attr("r", (entry) => entry.radius);
    node
      .append("text")
      .attr("class", (entry) => (entry.small ? "topic-label is-small" : "topic-label"))
      .attr("text-anchor", "middle")
      .attr("dy", (entry) => entry.radius + (entry.small ? SMALL_LABEL_DROP : LABEL_DROP))
      .text((entry) => entry.name);

    node.each(function (entry) {
      const label = this.querySelector("text");
      entry.labelWidth = label ? label.getBBox().width : 0;
    });

    const simulation = forceSimulation(nodes)
      .force(
        "link",
        forceLink<SkyNode, SkyLink>(links)
          .id((entry) => entry.name)
          .distance((entry) => 108 - Math.min(entry.count, 8) * 3)
          .strength(0.35),
      )
      .force("charge", forceManyBody<SkyNode>().strength(-280))
      .force("collide", forceCollide<SkyNode>().radius(collideRadius))
      .force("center", forceCenter(0, 0));

    function size() {
      const width = frame?.clientWidth ?? 0;
      const height = frame?.clientHeight ?? 0;
      const span = Math.min(width, height) || 1;
      svg.attr("viewBox", `0 0 ${width} ${height}`);
      simulation.force("center", forceCenter(width / 2, height / 2));
      simulation.force("charge", forceManyBody<SkyNode>().strength(-span * 0.62));
      simulation.force(
        "link",
        forceLink<SkyNode, SkyLink>(links)
          .id((entry) => entry.name)
          .distance((entry) => span * 0.24 - Math.min(entry.count, 8) * 2)
          .strength(0.4),
      );
      simulation.force("collide", forceCollide<SkyNode>().radius(collideRadius));
      return { width, height };
    }

    function draw(width: number, height: number, time = 0) {
      for (const entry of nodes) {
        const box = nodeBounds(entry);
        entry.x = clamp(entry.x ?? width / 2, box.left, Math.max(box.left, width - box.right));
        entry.y = clamp(entry.y ?? height / 2, box.top, Math.max(box.top, height - box.bottom));
        if (entry.fx != null) entry.fx = entry.x;
        if (entry.fy != null) entry.fy = entry.y;
        const drifting = !reduceMotion && entry.fx == null && time > 0;
        const x = drifting ? entry.x + Math.sin(time * entry.drift + entry.phase) * entry.float : entry.x;
        const y = drifting ? entry.y + Math.cos(time * entry.drift * 0.82 + entry.phase) * entry.float : entry.y;
        entry.px = clamp(x, box.left, Math.max(box.left, width - box.right));
        entry.py = clamp(y, box.top, Math.max(box.top, height - box.bottom));
      }
      link
        .attr("x1", (entry) => (entry.source as SkyNode).px ?? 0)
        .attr("y1", (entry) => (entry.source as SkyNode).py ?? 0)
        .attr("x2", (entry) => (entry.target as SkyNode).px ?? 0)
        .attr("y2", (entry) => (entry.target as SkyNode).py ?? 0);
      node.attr("transform", (entry) => `translate(${entry.px ?? 0},${entry.py ?? 0})`);
    }

    node.call(
      drag<SVGGElement, SkyNode>()
        .clickDistance(6)
        .on("start", (_event, entry) => {
          if (!reduceMotion) simulation.alpha(0.3).alphaTarget(0.3).restart();
          entry.fx = entry.px;
          entry.fy = entry.py;
          entry.x = entry.px;
          entry.y = entry.py;
        })
        .on("drag", (event, entry) => {
          const box = frame.getBoundingClientRect();
          const bounds = nodeBounds(entry);
          entry.fx = clamp(event.x, bounds.left, Math.max(bounds.left, box.width - bounds.right));
          entry.fy = clamp(event.y, bounds.top, Math.max(bounds.top, box.height - bounds.bottom));
          entry.x = entry.fx;
          entry.y = entry.fy;
          draw(box.width, box.height, clock);
        })
        .on("end", (_event, entry) => {
          entry.fx = null;
          entry.fy = null;
          if (!reduceMotion) simulation.alpha(0.3).alphaTarget(0).restart();
        }),
    );

    const { width, height } = size();
    seedNodes(nodes, width, height);
    draw(width, height);
    let clock = 0;
    let frameId = 0;
    const started = performance.now();
    const drift = (now: number) => {
      clock = (now - started) / 1000;
      const box = frame.getBoundingClientRect();
      draw(box.width, box.height, clock);
      frameId = requestAnimationFrame(drift);
    };
    if (reduceMotion) {
      simulation.stop();
      for (let step = 0; step < 240; step += 1) simulation.tick();
      draw(width, height);
    } else {
      simulation.on("tick", () => {
        const box = frame.getBoundingClientRect();
        draw(box.width, box.height, clock);
      });
      frameId = requestAnimationFrame(drift);
    }

    const observer = new ResizeObserver(() => {
      const next = size();
      if (reduceMotion) draw(next.width, next.height);
      else simulation.alpha(0.3).restart();
    });
    observer.observe(frame);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frameId);
      simulation.stop();
      frame.classList.remove("is-still");
      svg.selectAll("*").remove();
    };
  }, [sky, onSelect]);

  useEffect(() => {
    const svgElement = svgRef.current;
    if (!svgElement) return;
    const name = hover?.name ?? "";
    select(svgElement)
      .selectAll<SVGGElement, SkyNode>(".topic-node")
      .classed("is-hot", (entry) => entry.name === name);
    select(svgElement)
      .selectAll<SVGLineElement, SkyLink>(".topic-link")
      .classed("is-hot", (entry) => linkTouches(entry, name));
  }, [hover]);

  return (
    <div className="topic-sky" ref={frameRef}>
      <svg ref={svgRef} role="group" aria-label="Tag popularity" />
      <p className="topic-caption">{hover ? `${hover.name} · ${hover.count}` : "\u00a0"}</p>
    </div>
  );
}

function layoutNodes(nodes: TopicNode[]): SkyNode[] {
  const max = Math.max(...nodes.map((node) => node.count), 1);
  const accent = new Set(
    [...nodes]
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
      .slice(0, ACCENT_COUNT)
      .map((node) => node.name),
  );

  return nodes.map((node, index) => {
    const radius = 4 + Math.sqrt(node.count / max) * 16;
    return {
      ...node,
      radius,
      accent: accent.has(node.name),
      labeled: true,
      small: radius < LABEL_RADIUS,
      labelWidth: 0,
      phase: index * 0.73,
      drift: 0.48 + (index % 5) * 0.07,
      float: 2.2 + (index % 3) * 0.45,
      px: 0,
      py: 0,
    };
  });
}

function seedNodes(nodes: SkyNode[], width: number, height: number) {
  const cx = width / 2;
  const cy = height / 2;
  const rx = width * 0.34;
  const ry = height * 0.28;
  nodes.forEach((entry, index) => {
    const angle = index * Math.PI * (3 - Math.sqrt(5));
    const reach = Math.sqrt((index + 0.5) / nodes.length);
    entry.x = cx + Math.cos(angle) * rx * reach;
    entry.y = cy + Math.sin(angle) * ry * reach;
    entry.vx = 0;
    entry.vy = 0;
  });
}

function paintSpheres(svg: D3Selection<SVGSVGElement, unknown, null, undefined>) {
  const defs = svg.append("defs");
  sphereGradient(defs, "topic-sphere", [
    ["0%", "#b7b7b7"],
    ["42%", "#8d8d8d"],
    ["78%", "#6a6a6a"],
    ["100%", "#545454"],
  ]);
  sphereGradient(defs, "topic-sphere-accent", [
    ["0%", "#f3f9b4"],
    ["26%", "#d7ea6e"],
    ["52%", "#c1d94f"],
    ["76%", "#7d9622"],
    ["100%", "#3c4e0e"],
  ]);
  sphereGradient(defs, "topic-sphere-hot", [
    ["0%", "#d0d0d0"],
    ["44%", "#a6a6a6"],
    ["80%", "#7e7e7e"],
    ["100%", "#666666"],
  ]);
  sphereGradient(defs, "topic-sphere-accent-hot", [
    ["0%", "#f8fcc8"],
    ["28%", "#e4f286"],
    ["54%", "#d2e86c"],
    ["78%", "#8eaa2a"],
    ["100%", "#465812"],
  ]);
}

function sphereGradient(
  defs: D3Selection<SVGDefsElement, unknown, null, undefined>,
  id: string,
  stops: [string, string][],
) {
  const gradient = defs
    .append("radialGradient")
    .attr("id", id)
    .attr("cx", "42%")
    .attr("cy", "38%")
    .attr("r", "92%");
  for (const [offset, color] of stops) {
    gradient.append("stop").attr("offset", offset).attr("stop-color", color);
  }
}

function collideRadius(entry: SkyNode) {
  const labelRoom = Math.max(entry.small ? 16 : 22, entry.labelWidth / 2 + 6);
  return entry.radius + labelRoom;
}

function nodeBounds(entry: SkyNode) {
  const halfLabel = entry.labelWidth / 2;
  const side = Math.max(entry.radius, halfLabel) + EDGE_GAP;
  const drop = entry.small ? SMALL_LABEL_DROP : LABEL_DROP;
  const height = entry.small ? SMALL_LABEL_HEIGHT : LABEL_HEIGHT;
  return {
    left: side,
    right: side,
    top: entry.radius + EDGE_GAP,
    bottom: entry.radius + drop + height + EDGE_GAP,
  };
}

function layoutLinks(links: TopicLink[], nodes: SkyNode[]): SkyLink[] {
  const names = new Set(nodes.map((node) => node.name));
  return links
    .filter((link) => names.has(link.source) && names.has(link.target))
    .map((link) => ({ ...link }));
}

function linkTouches(link: SkyLink, name: string): boolean {
  if (!name) return false;
  const source = typeof link.source === "object" ? link.source.name : link.source;
  const target = typeof link.target === "object" ? link.target.name : link.target;
  return source === name || target === name;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
