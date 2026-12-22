"use client";

import { nav, site } from "@/data/site";

/** Dark mode ties on a white belt. */
function swapBelt() {
  const root = document.documentElement;
  const next = root.classList.contains("light") ? "dark" : "light";
  root.classList.toggle("light", next === "light");
  try {
    localStorage.setItem("theme", next);
  } catch {}
  window.dispatchEvent(new Event("themechange"));
}

export function Header() {
  return (
    <header className="top">
      <a className="sign" href="/#top" aria-label={`${site.shortName}, back to top`}>{site.shortName}</a>
      <nav aria-label="Primary">
        {nav.map((item) => (
          <a key={item.id} className="draw" href={`/#${item.id}`} data-nav={item.id}>{item.name}</a>
        ))}
        <button type="button" className="swap" onClick={swapBelt} aria-label="Switch between light and dark theme">
          <svg viewBox="0 0 34 20" width="34" height="20" aria-hidden="true">
            <path d="M1 7h32v5H1z" />
            <path d="M13 5.5h8v8h-8zM14 12l-4 7h4.4l3-6zM20 12l4 7h-4.4l-3-6z" />
          </svg>
        </button>
      </nav>
    </header>
  );
}
