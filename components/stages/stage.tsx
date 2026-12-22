"use client";

import { useEffect, useRef, useState } from "react";
import type { StageScene } from "@/lib/stage/runtime";

type Lib = typeof import("@/lib/stage/scenes");

/**
 * A 3D scene that arrives after the page is readable. Until then, and wherever WebGL is missing,
 * a picture of the same scene stands in, so the layout never waits and never changes.
 */
export function Stage<S extends StageScene>({
  name,
  label,
  themed = false,
  eager = false,
  create,
  className = "",
}: {
  name: string;
  label: string;
  /** The poster has a separate version for the dark theme (white belt). */
  themed?: boolean;
  eager?: boolean;
  create: (lib: Lib) => S;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const make = useRef(create);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let gone = false;
    let started = false;
    let stage: { destroy(): void } | undefined;
    const start = async () => {
      if (started) return;
      started = true;
      try {
        const [lib, runtime] = await Promise.all([import("@/lib/stage/scenes"), import("@/lib/stage/runtime")]);
        await document.fonts?.ready;
        if (gone) return;
        stage = runtime.mountStage(el, make.current(lib), () => setLive(true));
      } catch {
        // No WebGL, or the chunk did not load: the poster stays.
      }
    };
    const idle = () => ("requestIdleCallback" in window ? requestIdleCallback(() => start(), { timeout: 1200 }) : setTimeout(start, 200));
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        if (document.readyState === "complete") idle();
        else window.addEventListener("load", idle, { once: true });
      },
      { rootMargin: "700px 0px" },
    );
    io.observe(el);
    return () => {
      gone = true;
      io.disconnect();
      window.removeEventListener("load", idle);
      stage?.destroy();
    };
  }, []);

  const poster = (tone: string, extra = "") => (
    <picture className={`stage__poster ${extra}`}>
      <source media="(max-width: 760px)" srcSet={`/stage/${name}-${tone}-tall.webp`} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/stage/${name}-${tone}-wide.webp`} alt="" width={1440} height={900} loading={eager && tone === "light" ? "eager" : "lazy"} fetchPriority={eager && tone === "light" ? "high" : undefined} decoding="async" />
    </picture>
  );

  return (
    <div className={`stage ${className}`} data-stage={name} data-live={live} role="img" aria-label={label}>
      {poster("light", themed ? "stage__poster--light" : "")}
      {themed && poster("dark", "stage__poster--dark")}
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
