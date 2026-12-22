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
        <button type="button" className="swap" onClick={swapBelt} aria-label="Switch between light and dark theme" title="Light or dark">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M12 1a11 11 0 1 0 0 22 11 11 0 0 0 0-22Zm0 2.4v17.2a8.6 8.6 0 0 1 0-17.2Z" />
          </svg>
        </button>
      </nav>
    </header>
  );
}
