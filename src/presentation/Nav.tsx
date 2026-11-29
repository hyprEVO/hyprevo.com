import { useEffect, useRef, useState } from "react";

const NAV_COLLAPSE_MS = 240;
const NAV_EXPAND_MS = 120;

const links = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/topics", label: "Topics", icon: "topics" },
  { href: "/originals", label: "Originals", icon: "originals" },
  { href: "/about", label: "About", icon: "about" },
] as const;

export function Nav({
  collapsed,
  settled = collapsed,
  onToggle,
  preview = false,
  current,
}: {
  collapsed: boolean;
  settled?: boolean;
  onToggle?: () => void;
  preview?: boolean;
  current?: string;
}) {
  const path = current ?? (window.location.pathname.replace(/\/$/, "") || "/");

  return (
    <nav className={navClass(collapsed, settled, preview)} aria-label={preview ? "Primary sample" : "Primary"}>
      <a className="nav-mark" href="/" aria-label="hyprEVO">
        <img src="/icon.svg" alt="hyprEVO" />
      </a>
      <ul className="nav-links">
        {links.map((link) => {
          const active = path === link.href;
          return (
            <li key={link.href}>
              <a href={link.href} aria-current={active ? "page" : undefined}>
                <NavIcon name={link.icon} />
                <span className="nav-label">{link.label}</span>
              </a>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        className="nav-toggle"
        aria-expanded={!collapsed}
        aria-label={collapsed ? "Expand menu" : "Collapse menu"}
        onClick={onToggle}
      >
        <Chevron direction={collapsed ? "right" : "left"} />
        <span className="nav-label">{settled ? "Expand" : "Collapse"}</span>
      </button>
    </nav>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const stored = window.sessionStorage.getItem("nav") === "collapsed";
  const [collapsed, setCollapsed] = useState(stored);
  const [settled, setSettled] = useState(stored);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function toggle() {
    const next = !collapsed;
    window.clearTimeout(timer.current);
    setCollapsed(next);
    window.sessionStorage.setItem("nav", next ? "collapsed" : "open");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || next === settled) {
      setSettled(next);
      return;
    }
    timer.current = window.setTimeout(
      () => setSettled(next),
      next ? NAV_COLLAPSE_MS : NAV_EXPAND_MS,
    );
  }

  return (
    <div className={collapsed ? "shell is-collapsed" : "shell"}>
      <Nav collapsed={collapsed} settled={settled} onToggle={toggle} />
      <div className="shell-main">{children}</div>
    </div>
  );
}

function navClass(collapsed: boolean, settled: boolean, preview: boolean): string {
  const names = ["nav"];
  if (collapsed) names.push("is-collapsed");
  if (settled) names.push("is-settled");
  if (preview) names.push("is-preview");
  return names.join(" ");
}

function NavIcon({ name }: { name: (typeof links)[number]["icon"] }) {
  return (
    <svg className="nav-icon" viewBox="0 0 24 24" aria-hidden="true">
      {name === "home" && <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z" />}
      {name === "topics" && (
        <>
          <rect x="4" y="4" width="7" height="7" rx="1" />
          <rect x="13" y="4" width="7" height="7" rx="1" />
          <rect x="4" y="13" width="7" height="7" rx="1" />
          <rect x="13" y="13" width="7" height="7" rx="1" />
        </>
      )}
      {name === "originals" && <path d="M8 5.5v13l11-6.5z" />}
      {name === "about" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 16v-4" />
          <path d="M12 8h.01" />
        </>
      )}
    </svg>
  );
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={direction === "left" ? "M15 4 7 12l8 8" : "M9 4l8 8-8 8"} />
    </svg>
  );
}
