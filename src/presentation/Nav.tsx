import { useState } from "react";

const links = [
  { href: "/", label: "Home" },
  { href: "/topics", label: "Topics" },
  { href: "/original", label: "Original" },
  { href: "/about", label: "About" },
];

export function Nav({
  collapsed,
  onToggle,
  preview = false,
  current,
}: {
  collapsed: boolean;
  onToggle?: () => void;
  preview?: boolean;
  current?: string;
}) {
  const path = current ?? (window.location.pathname.replace(/\/$/, "") || "/");

  return (
    <nav className={navClass(collapsed, preview)} aria-label={preview ? "Primary sample" : "Primary"}>
      <a className="nav-mark" href="/" aria-label="hyprEVO">
        <img src="/icon.svg" alt="hyprEVO" />
      </a>
      <ul className="nav-links">
        {links.map((link) => {
          const active = path === link.href;
          return (
            <li key={link.href}>
              <a href={link.href} aria-current={active ? "page" : undefined}>
                <span className="nav-glyph" aria-hidden="true">
                  {link.label.slice(0, 1)}
                </span>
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
        <span className="nav-label">{collapsed ? "Expand" : "Collapse"}</span>
      </button>
    </nav>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const stored = window.sessionStorage.getItem("nav") === "collapsed";
  const [collapsed, setCollapsed] = useState(stored);

  function toggle() {
    setCollapsed((value) => {
      const next = !value;
      window.sessionStorage.setItem("nav", next ? "collapsed" : "open");
      return next;
    });
  }

  return (
    <div className={collapsed ? "shell is-collapsed" : "shell"}>
      <Nav collapsed={collapsed} onToggle={toggle} />
      <div className="shell-main">{children}</div>
    </div>
  );
}

function navClass(collapsed: boolean, preview: boolean): string {
  const names = ["nav"];
  if (collapsed) names.push("is-collapsed");
  if (preview) names.push("is-preview");
  return names.join(" ");
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={direction === "left" ? "M15 4 7 12l8 8" : "M9 4l8 8-8 8"} />
    </svg>
  );
}
