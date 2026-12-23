"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { openMap } from "@/components/map";
import { nav, site } from "@/data/site";
import { goTo, useTown } from "@/lib/town/store";

const HOME_OF: Record<string, string> = { town: "", harbour: "experience", about: "about", contact: "contact" };

/** Same-page links fly the camera straight there; from a project page they are plain links. */
export function StopLink({
  id,
  className,
  children,
  onGo,
  here,
  rest,
}: {
  id: string;
  className?: string;
  children: React.ReactNode;
  onGo?: () => void;
  here?: boolean;
  rest?: Record<string, unknown>;
}) {
  return (
    <Link
      href={`/#${id}`}
      className={className}
      aria-current={here || undefined}
      {...rest}
      onClick={(e) => {
        onGo?.();
        goTo(e, id);
      }}
    >
      {children}
    </Link>
  );
}

function ThemeButton() {
  const [light, setLight] = useState(false);
  useEffect(() => setLight(document.documentElement.classList.contains("light")), []);
  // The browser's own bar follows the town, not the system setting.
  useEffect(() => document.querySelector('meta[name="theme-color"]')?.setAttribute("content", light ? "#f6ead8" : "#17233f"), [light]);
  const turn = () => {
    const next = !light;
    document.documentElement.classList.toggle("light", next);
    try {
      localStorage.setItem("theme", next ? "light" : "dark");
    } catch {}
    setLight(next);
  };
  return (
    <button
      type="button"
      className="orb"
      onClick={turn}
      aria-label={light ? "Turn the town to night" : "Turn the town to day"}
      title={light ? "Night" : "Day"}
    >
      <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {/* Both are drawn and the page's own day or night picks one, so the wrong one never flashes. */}
        <path className="if-day" d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2Z" />
        <g className="if-night">
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M18.5 5.5l-1.4 1.4M6.9 17.1l-1.4 1.4" />
        </g>
      </svg>
    </button>
  );
}

export function Header() {
  const path = usePathname();
  const view = useTown((s) => s.view);
  const here = path.startsWith("/work/") ? "work" : (HOME_OF[view] ?? "work");

  return (
    <header className="top">
      <Link className="sign" href="/" aria-label={`${site.shortName}, back to the whole town`} onClick={(e) => goTo(e, "town")}>
        {site.shortName}
      </Link>
      <nav className="bar" aria-label="Main">
        {nav.map((n) => (
          <StopLink key={n.id} id={n.id} here={here === n.id} className={here === n.id ? "bar__link is-here" : "bar__link"}>
            {n.name}
          </StopLink>
        ))}
        <button type="button" className="bar__map" onClick={openMap} aria-haspopup="dialog" aria-keyshortcuts="Meta+K Control+K">
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m3.5 6.5 5.5-2 6 2 5.5-2v13l-5.5 2-6-2-5.5 2ZM9 4.500v13M15 6.500v13" />
          </svg>
          Map
          <kbd aria-hidden="true">
            <span className="on-mac">⌘K</span>
            <span className="on-pc">Ctrl K</span>
          </kbd>
        </button>
      </nav>
      <ThemeButton />
    </header>
  );
}
