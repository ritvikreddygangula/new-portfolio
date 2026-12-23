"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { StopLink } from "@/components/header";
import { openJob } from "@/components/town";
import { experiences, incomingExperience, projects, site, skillCategories } from "@/data/site";

/** Opens the map. With a mouse or a keyboard the visitor can type at once; a phone keeps its keyboard down. */
export function openMap() {
  const map = document.querySelector<HTMLDialogElement>("dialog.map");
  if (!map || map.open) return;
  map.showModal();
  const field = map.querySelector<HTMLElement>(matchMedia("(hover: hover)").matches ? "input" : "h2");
  field?.focus({ preventScroll: true });
}

/** Opens the map from the page. Small screens have no room for every sign, so they get this instead. */
export function MapLink({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <button type="button" className={className} aria-haspopup="dialog" onClick={openMap}>
      {children}
    </button>
  );
}

type Find = { title: string; note: string; words: string[]; more?: string; pic?: string; href?: string; stop?: string; job?: string };

const skills = skillCategories.flatMap((c) => c.skills);
const FINDS: Find[] = [
  ...projects.map((p) => ({
    title: p.title,
    note: p.line,
    words: [p.place, "project", ...p.technologies],
    more: `${p.description} ${p.achievements.join(" ")}`,
    pic: p.slug,
    href: `/work/${p.slug}`,
  })),
  ...[...experiences, incomingExperience].map((e, i) => ({
    title: e.company,
    note: `${e.title}, ${e.period}`,
    words: ["experience", "job", "internship", ...("stack" in e ? (e.stack as string[]) : [])],
    pic: "harbour",
    stop: "experience",
    job: String(i),
  })),
  { title: "Experience", note: "Where I’ve worked", words: ["harbour", "jobs", "internships"], pic: "harbour", stop: "experience" },
  {
    title: "About",
    note: "School, certification and skills",
    words: ["house", "gpa", "aws", "arizona state", ...skills],
    pic: "about",
    stop: "about",
  },
  { title: "Contact", note: "Email me or send a message", words: ["lighthouse", "email", "hire", "message"], pic: "contact", stop: "contact" },
  { title: "Resume", note: "Opens in a new tab", words: ["cv", "pdf"], href: site.resume },
  { title: "GitHub", note: "Opens in a new tab", words: ["code", "repositories"], href: site.github.href },
  { title: "LinkedIn", note: "Opens in a new tab", words: ["profile"], href: site.linkedin.href },
];

/** Every typed word has to be found somewhere. Names count most, then the description, then what it was built with. */
function search(text: string) {
  const asked = text.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!asked.length) return [];
  return FINDS.map((f) => {
    let score = 0;
    let why = "";
    for (const w of asked) {
      const title = f.title.toLowerCase();
      const word = f.words.find(
        (x) =>
          x
            .toLowerCase()
            .split(/[\s/,(]+/)
            .some((part) => part.startsWith(w)) ||
          (w.length > 2 && x.toLowerCase().includes(w)),
      );
      if (title.startsWith(w)) score += 6;
      else if (title.split(/\s+/).some((x) => x.startsWith(w))) score += 5;
      else if (w.length > 1 && title.includes(w)) score += 4;
      else if (w.length > 1 && f.note.toLowerCase().includes(w)) score += 3;
      else if (word) {
        score += 1;
        if (/[A-Z.#]/.test(word)) why = word;
      } else if (w.length > 2 && f.more?.toLowerCase().includes(w)) score += 1;
      else return null;
    }
    return { ...f, score, why };
  })
    .filter((f) => f !== null)
    .sort((a, b) => b.score - a.score)
    .slice(0, 7);
}

export function Map() {
  const path = usePathname();
  const map = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("");
  const [at, setAt] = useState(0);
  const finds = search(text);
  const close = () => map.current?.close();

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "k" || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return;
      e.preventDefault();
      if (map.current?.open) map.current.close();
      else openMap();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    list.current?.children[at]?.scrollIntoView({ block: "nearest" });
  }, [at, text]);

  const steer = (e: React.KeyboardEvent) => {
    if (!finds.length) return;
    if (e.key === "ArrowDown") setAt((at + 1) % finds.length);
    else if (e.key === "ArrowUp") setAt((at - 1 + finds.length) % finds.length);
    else if (e.key === "Enter") (list.current?.children[at] as HTMLElement | undefined)?.click();
    else return;
    e.preventDefault();
  };

  return (
    <dialog
      ref={map}
      className="map"
      aria-labelledby="map-title"
      onClick={(e) => e.target === e.currentTarget && close()}
      onClose={() => {
        setText("");
        setAt(0);
      }}
    >
      <div className="map__in">
        <div className="map__head">
          <h2 id="map-title" tabIndex={-1}>
            Everywhere you can go
          </h2>
          <button type="button" className="orb" onClick={close} aria-label="Close the map">
            <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <label className="seek">
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m15.5 15.5 5 5" />
          </svg>
          <input
            type="text"
            role="combobox"
            aria-label="Search the town"
            aria-expanded={finds.length > 0}
            aria-controls="map-finds"
            aria-activedescendant={finds.length ? `find-${at}` : undefined}
            aria-autocomplete="list"
            placeholder="Try Kafka, voice or resume"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setAt(0);
            }}
            onKeyDown={steer}
          />
        </label>
        <p className="visually-hidden" role="status">
          {text.trim() ? `${finds.length} found` : ""}
        </p>

        <div id="map-finds" ref={list} className="finds" role="listbox" aria-label="Places found" hidden={!finds.length}>
          {finds.map((f, i) => {
            const shared = {
              id: `find-${i}`,
              role: "option",
              "aria-selected": i === at,
              className: "find",
              tabIndex: -1,
              onPointerMove: () => setAt(i),
            };
            const inside = (
              <>
                {f.pic ? (
                  <Image src={`/town/day/${f.pic}-thumb.webp`} alt="" width={136} height={80} sizes="68px" />
                ) : (
                  <span className="find__out" aria-hidden="true">
                    ↗
                  </span>
                )}
                <span>
                  <b>{f.title}</b>
                  <i>{f.note}</i>
                </span>
                {f.why ? <em>{f.why}</em> : null}
              </>
            );
            if (f.stop)
              return (
                <StopLink
                  key={f.title}
                  id={f.stop}
                  rest={shared}
                  onGo={() => {
                    close();
                    if (f.job) openJob(f.job);
                  }}
                >
                  {inside}
                </StopLink>
              );
            return f.href!.startsWith("/") ? (
              <Link key={f.title} href={f.href!} {...shared} onClick={close}>
                {inside}
              </Link>
            ) : (
              <a key={f.title} href={f.href} target="_blank" rel="noopener noreferrer" {...shared} onClick={close}>
                {inside}
              </a>
            );
          })}
        </div>
        {text.trim() && !finds.length ? <p className="finds__none">Nothing in town by that name. Here is everything there is.</p> : null}

        <div hidden={finds.length > 0}>
          <ul className="map__grid">
            <li>
              <StopLink id="town" className="tile" onGo={close}>
                <span className="tile__pic tile__pic--whole">
                  <Image src="/town/day/town.webp" alt="" width={800} height={494} sizes="(max-width: 700px) 60vw, 420px" />
                </span>
                <b>The whole town</b>
                <i>Start here</i>
              </StopLink>
            </li>
            {projects.map((p) => (
              <li key={p.slug}>
                <Link href={`/work/${p.slug}`} className="tile" onClick={close} aria-current={path === `/work/${p.slug}` ? "page" : undefined}>
                  <span className="tile__pic">
                    <Image src={`/town/day/${p.slug}-thumb.webp`} alt="" width={420} height={247} sizes="(max-width: 700px) 45vw, 260px" />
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
      </div>
    </dialog>
  );
}
