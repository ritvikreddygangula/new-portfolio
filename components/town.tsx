"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { projects } from "@/data/site";
import { town, useTown } from "@/lib/town/store";
import type { TownScene } from "@/lib/town/scene";

const SECTIONS: Record<string, string> = { harbour: "experience", about: "about", contact: "contact" };
const PINS = [
  ...projects.map((p) => ({ name: p.slug, title: p.pin ?? p.title, note: p.place, href: `/work/${p.slug}` })),
  { name: "harbour", title: "Experience", note: "The harbour", href: "/#experience" },
  { name: "about", title: "About me", note: "The house", href: "/#about" },
  { name: "contact", title: "Say hello", note: "The lighthouse", href: "/#contact" },
];
const TERMS = ["top", "bottom", "two"];

/** Works out which two stops the reader is between, and how far along. */
function readScroll() {
  const stops = [...document.querySelectorAll<HTMLElement>("[data-view]")];
  const mid = innerHeight / 2;
  const slack = innerHeight * 0.08;
  for (let i = 0; i < stops.length; i++) {
    const box = stops[i].getBoundingClientRect();
    const next = stops[i + 1]?.getBoundingClientRect();
    const name = stops[i].dataset.view!;
    if (!next || mid < box.bottom - slack) return { from: name, to: name, mix: 0 };
    const k = (mid - box.bottom + slack) / (next.top - box.bottom + slack * 2);
    if (k < 1) return { from: name, to: stops[i + 1].dataset.view!, mix: Math.max(0, k) };
  }
  return { from: "town", to: "town", mix: 0 };
}

export function Town() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<TownScene | null>(null);
  const pins = useRef<(HTMLAnchorElement | null)[]>([]);
  const path = usePathname();
  const router = useRouter();
  const view = useTown((s) => s.view);
  const live = useTown((s) => s.live);
  const [over, setOver] = useState<string | null>(null);
  const slug = path.startsWith("/work/") ? path.split("/")[2] : null;
  const place = useRef(slug);
  place.current = slug;

  // ---- wake the picture once the page itself is on screen
  useEffect(() => {
    let gone = false;
    let worker: Worker | undefined;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const probe = document.createElement("canvas").getContext("webgl2");
    if (!probe) {
      town.fail();
      return;
    }
    probe.getExtension("WEBGL_lose_context")?.loseContext();
    const start = async () => {
      try {
        worker = new Worker(new URL("../lib/town/worker.ts", import.meta.url));
        const model = new Promise<import("@/lib/town/build").Town>((ok, no) => {
          worker!.onmessage = (e) => ok(e.data);
          worker!.onerror = no;
        });
        const [{ createScene }, parts] = await Promise.all([import("@/lib/town/scene"), model]);
        worker.terminate();
        if (gone || !canvas.current) return;
        const s = createScene(canvas.current, parts, { reduced: calm, night: !document.documentElement.classList.contains("light"), say: town.say });
        scene.current = s;
        s.pins(PINS.map((p, i) => ({ name: p.name, el: pins.current[i]! })).filter((p) => p.el));
        s.go(place.current ? { from: place.current, to: place.current, mix: 0 } : readScroll());
        s.ready(() => town.attach(s.act));
      } catch {
        if (!gone) town.fail();
      }
    };
    const id = window.setTimeout(start, 60);
    const themed = new MutationObserver(() => scene.current?.night(!document.documentElement.classList.contains("light")));
    themed.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const lost = (e: Event) => {
      e.preventDefault();
      town.detach();
      town.fail();
    };
    const el = canvas.current;
    el?.addEventListener("webglcontextlost", lost);
    return () => {
      gone = true;
      clearTimeout(id);
      worker?.terminate();
      themed.disconnect();
      el?.removeEventListener("webglcontextlost", lost);
      town.detach();
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  // ---- the page tells the camera where to stand
  useEffect(() => {
    let raf = 0;
    const tell = () => {
      raf = 0;
      const { jump } = town.get();
      const goal = slug ? { from: slug, to: slug, mix: 0 } : jump ? { from: jump, to: jump, mix: 0 } : readScroll();
      scene.current?.go(goal);
      town.view(goal.mix > 0.5 ? goal.to : goal.from);
    };
    const later = () => {
      if (!raf) raf = requestAnimationFrame(tell);
    };
    tell();
    addEventListener("scroll", later, { passive: true });
    addEventListener("resize", later);
    const off = town.on(() => town.get().jump && later());
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", later);
      removeEventListener("resize", later);
      off();
    };
  }, [slug, live]);

  // ---- hands on the picture: hover to name a place, click to go there, drag to look round
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let down: { x: number; y: number; far: number } | null = null;
    let term = 0;
    const visit = (name: string) => {
      const here = town.get().view;
      if (name === here && name === "forge") return town.act("forge", "cut");
      if (name === here && name === "tagalong") return town.act("tagalong", TERMS[term++ % 3]);
      if (name === here && name === "veto") return town.act("veto", ["allow", "ask", "block"][term++ % 3]);
      if (name === place.current) return;
      const pin = PINS.find((p) => p.name === name);
      const target = SECTIONS[name] && document.getElementById(SECTIONS[name]);
      if (target) town.jump(name, target);
      else if (pin) router.push(pin.href);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse") scene.current?.look((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
      if (down) {
        const dx = e.clientX - down.x;
        down.x = e.clientX;
        down.far += Math.abs(dx);
        if (down.far > 6) scene.current?.drag(-dx * 0.16);
        return;
      }
      if (e.pointerType !== "mouse") return;
      const name = e.target === el ? (scene.current?.pick(e.clientX, e.clientY) ?? null) : null;
      el.style.cursor = name ? "pointer" : "grab";
      setOver(name);
    };
    const press = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY, far: 0 };
      el.style.cursor = "grabbing";
    };
    const lift = (e: PointerEvent) => {
      if (down && down.far <= 6 && Math.abs(e.clientY - down.y) < 8 && e.type === "pointerup") {
        const name = scene.current?.pick(e.clientX, e.clientY);
        if (name) visit(name);
      }
      down = null;
      el.style.cursor = "grab";
    };
    const leave = () => setOver(null);
    el.addEventListener("pointerdown", press);
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerup", lift);
    addEventListener("pointercancel", lift);
    document.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointerdown", press);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", lift);
      removeEventListener("pointercancel", lift);
      document.removeEventListener("pointerleave", leave);
    };
  }, [router]);

  // Once the live picture is up, the still behind it stops following along.
  const kept = useRef(slug ?? view);
  if (live !== "ready") kept.current = slug ?? view;
  const still = kept.current;

  const wide = view === "town" && !slug;
  return (
    <>
      <div className="town" data-live={live}>
        <picture aria-hidden="true">
          <source media="(max-width: 899px)" srcSet={`/town/${still}-phone.webp`} />
          <img className="town__still" src={`/town/${still}.webp`} alt="" width={1600} height={1000} fetchPriority="high" />
        </picture>
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <nav className="pins" aria-label="Places in the town" data-wide={wide || undefined} data-live={live}>
        {PINS.map((p, i) => (
          <a
            key={p.name}
            href={p.href}
            ref={(el) => void (pins.current[i] = el)}
            className="pin"
            data-over={over === p.name || undefined}
            data-here={view === p.name || undefined}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey) return;
              e.preventDefault();
              const target = SECTIONS[p.name] && document.getElementById(SECTIONS[p.name]);
              if (target) town.jump(p.name, target);
              else router.push(p.href);
            }}
          >
            <span className="pin__in">
              <b>{p.title}</b>
              <i>{p.note}</i>
            </span>
          </a>
        ))}
      </nav>
    </>
  );
}
