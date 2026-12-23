"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { nav, projects, site } from "@/data/site";
import { goTo, useTown } from "@/lib/town/store";

const HOME_OF: Record<string, string> = { town: "", harbour: "experience", about: "about", contact: "contact" };

/** Same-page links fly the camera straight there; from a project page they are plain links. */
export function StopLink({
  id,
  className,
  children,
  onGo,
  here,
}: {
  id: string;
  className?: string;
  children: React.ReactNode;
  onGo?: () => void;
  here?: boolean;
}) {
  return (
    <Link
      href={`/#${id}`}
      className={className}
      aria-current={here || undefined}
      onClick={(e) => {
        onGo?.();
        goTo(e, id);
      }}
    >
      {children}
    </Link>
  );
}

/** Opens the map from the page. Small screens have no room for every sign, so they get this instead. */
export function MapLink({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      className={className}
      aria-haspopup="dialog"
      onClick={() => document.querySelector<HTMLDialogElement>("dialog.map")?.showModal()}
    >
      {children}
    </button>
  );
}

function ThemeButton() {
  const [light, setLight] = useState(true);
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
        {light ? (
          <path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2Z" />
        ) : (
          <>
            <circle cx="12" cy="12" r="4.2" />
            <path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M18.5 5.5l-1.4 1.4M6.9 17.1l-1.4 1.4" />
          </>
        )}
      </svg>
    </button>
  );
}

export function Header() {
  const path = usePathname();
  const view = useTown((s) => s.view);
  const map = useRef<HTMLDialogElement>(null);
  const here = path.startsWith("/work/") ? "work" : (HOME_OF[view] ?? "work");
  const close = () => map.current?.close();

  return (
    <>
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
          <button type="button" className="bar__map" onClick={() => map.current?.showModal()} aria-haspopup="dialog">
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
          </button>
        </nav>
        <ThemeButton />
      </header>

      <dialog ref={map} className="map" aria-labelledby="map-title" onClick={(e) => e.target === e.currentTarget && close()}>
        <div className="map__in">
          <div className="map__head">
            <h2 id="map-title">Everywhere you can go</h2>
            <button type="button" className="orb" onClick={close} aria-label="Close the map">
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <ul className="map__grid">
            <li>
              <StopLink id="town" className="tile" onGo={close}>
                <span className="tile__pic tile__pic--whole">
                  <Image src="/town/day/town.webp" alt="" width={420} height={262} sizes="(max-width: 700px) 45vw, 260px" />
                </span>
                <b>The whole town</b>
                <i>Start here</i>
              </StopLink>
            </li>
            {projects.map((p) => (
              <li key={p.slug}>
                <Link href={`/work/${p.slug}`} className="tile" onClick={close} aria-current={path === `/work/${p.slug}` ? "page" : undefined}>
                  <span className="tile__pic">
                    <Image src={`/town/day/${p.slug}.webp`} alt="" width={420} height={262} sizes="(max-width: 700px) 45vw, 260px" />
                  </span>
                  <b>{p.title}</b>
                  <i>{p.place}</i>
                </Link>
              </li>
            ))}
          </ul>
          <div className="map__foot">
            <StopLink id="experience" onGo={close}>
              Experience
            </StopLink>
            <StopLink id="about" onGo={close}>
              About
            </StopLink>
            <StopLink id="contact" onGo={close}>
              Contact
            </StopLink>
            <a href={site.resume} target="_blank" rel="noopener noreferrer">
              Resume
            </a>
            <a href={site.github.href} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}
