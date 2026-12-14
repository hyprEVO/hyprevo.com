"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Footer } from "./Footer";

const NAV_COLLAPSE_MS = 240;
const NAV_EXPAND_MS = 120;
const NARROW_NAV = "(max-width: 800px)";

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
  hidden = false,
}: {
  collapsed: boolean;
  settled?: boolean;
  onToggle?: () => void;
  preview?: boolean;
  current?: string;
  hidden?: boolean;
}) {
  const pathname = usePathname();
  const path = (current ?? pathname).replace(/\/$/, "") || "/";

  return (
    <nav
      id={preview ? undefined : "primary-nav"}
      className={navClass(collapsed, settled, preview)}
      aria-label={preview ? "Primary sample" : "Primary"}
      aria-hidden={hidden || undefined}
      inert={hidden || undefined}
    >
      <a className="nav-menu-logo" href="/">
        <img src="/logotype.svg" alt="hyprEVO" />
      </a>
      <div className="nav-head">
        <a className="nav-mark" href="/" aria-label="hyprEVO">
          <img src="/icon.svg" alt="hyprEVO" />
        </a>
        <button
          type="button"
          className="nav-toggle"
          aria-expanded={!collapsed}
          aria-label={collapsed ? "Expand menu" : "Collapse menu"}
          title={collapsed ? "Expand menu" : "Collapse menu"}
          onClick={onToggle}
        >
          {collapsed ? <SidebarIcon /> : <Chevron />}
        </button>
      </div>
      <ul className="nav-links">
        {links.map((link) => {
          const active = link.href === "/" ? path === "/" : path === link.href || path.startsWith(`${link.href}/`);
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
    </nav>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [settled, setSettled] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const timer = useRef(0);

  useEffect(() => {
    const stored = window.sessionStorage.getItem("nav") === "collapsed";
    setCollapsed(stored);
    setSettled(stored);
    const query = window.matchMedia(NARROW_NAV);
    setNarrow(query.matches);
    const onChange = () => {
      setNarrow(query.matches);
      if (!query.matches) setMenuOpen(false);
    };
    query.addEventListener("change", onChange);
    return () => {
      window.clearTimeout(timer.current);
      query.removeEventListener("change", onChange);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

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

  const shellClass = ["shell"];
  if (collapsed) shellClass.push("is-collapsed");
  if (menuOpen) shellClass.push("is-menu-open");

  return (
    <div className={shellClass.join(" ")}>
      {narrow ? (
        <button
          type="button"
          className="nav-burger"
          aria-expanded={menuOpen}
          aria-controls="primary-nav"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      ) : null}
      {narrow && menuOpen ? (
        <button type="button" className="nav-scrim" aria-label="Close menu" onClick={() => setMenuOpen(false)} />
      ) : null}
      <Nav collapsed={collapsed} settled={settled} onToggle={toggle} hidden={narrow && !menuOpen} />
      <div className="shell-main">
        {children}
        <Footer />
      </div>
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

function SidebarIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M9 4v16" />
      <rect className="nav-panel-fill" x="4.25" y="5.25" width="4.75" height="13.5" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 6l12 12" />
      <path d="M18 6 6 18" />
    </svg>
  );
}

function Chevron() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M15 4 7 12l8 8" />
    </svg>
  );
}
