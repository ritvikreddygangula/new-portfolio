"use client";

import { useEffect, useRef } from "react";
import { hero, incomingExperience, site } from "@/data/site";
import type { KnotScene } from "@/lib/stage/scenes";
import { Stage } from "./stage";

/** The hero: a loose knot. Scroll or pull, and it tightens; the name is pulled wide with it. */
export function KnotHero() {
  const root = useRef<HTMLElement>(null);
  const name = useRef<HTMLHeadingElement>(null);
  const scene = useRef<KnotScene | null>(null);

  const early = useRef(false);
  const pull = () => {
    if (scene.current) return scene.current.pull(0.95);
    // Before the scene arrives the name still answers; the belt catches up.
    early.current = !early.current;
    name.current?.style.setProperty("--wide", early.current ? "125%" : "62%");
  };

  const read = () => {
    const run = (root.current?.offsetHeight ?? 0) - innerHeight;
    if (run > 40) scene.current?.scroll(Math.max(0, Math.min(1, scrollY / (run * 1.05))) * 0.9);
  };
  useEffect(() => {
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, []);

  return (
    <section id="top" className="hero" ref={root} tabIndex={-1} aria-labelledby="hero-title">
      <div className="hero__pin">
        <Stage<KnotScene>
          name="knot"
          themed
          eager
          label="A black karate belt tied in a loose knot"
          create={(lib) => {
            let last = -1;
            scene.current = lib.knotScene({
              rest: 0.1,
              label: "SOFTWARE ENGINEER",
              labelAt: -14.6,
              shift: (a) => (a > 1.1 ? [0.02, 0.04] : [0, 0.09]),
              onTension(t) {
                const wide = Math.round(62 + Math.min(1, Math.max(0, (t - 0.1) / 0.85)) * 63);
                if (wide !== last) name.current?.style.setProperty("--wide", `${(last = wide)}%`);
              },
            });
            read();
            if (early.current) scene.current.pull(0.95);
            return scene.current;
          }}
        />
        <div className="hero__text">
          <h1 id="hero-title" className="hero__name" ref={name}>
            <span>Ritvik Reddy</span> <span>Gangula</span>
          </h1>
          <div className="hero__row">
            <p className="hero__line">{hero.line}</p>
            <p className="hero__now">
              Next: <a className="link" href={incomingExperience.url} target="_blank" rel="noopener noreferrer">{incomingExperience.company}</a>, January 2027
              <br />
              Before: <a className="link" href="/#experience">GCM Grosvenor</a>
              <br />
              {hero.who}
            </p>
            <div className="hero__actions">
              <a className="btn btn--solid" href="/#projects">See the work</a>
              <a className="btn" href={site.resume} target="_blank" rel="noopener noreferrer">Résumé</a>
              <a className="btn" href={site.github.href} target="_blank" rel="noopener noreferrer">GitHub</a>
              <button type="button" className="btn hero__pull" onClick={pull}>Pull the belt</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The footer: the same knot, already tight. */
export function KnotFoot() {
  return (
    <Stage<KnotScene>
      name="tight"
      themed
      label="The same belt, its knot pulled tight"
      create={(lib) => lib.knotScene({ rest: 0.93, label: "ALWAYS PRACTICING", labelAt: -19.5, labelSize: 0.4, close: true, shift: (a) => [a > 1.6 ? -0.16 : -0.26, 0] })}
    />
  );
}

/** The 404: a belt with no knot in it. */
export function KnotUndone() {
  return (
    <Stage<KnotScene>
      name="undone"
      themed
      label="A belt with no knot in it"
      create={(lib) => lib.knotScene({ rest: 0, label: "404", labelAt: 17.5, undone: true, shift: () => [0, -0.2] })}
    />
  );
}
