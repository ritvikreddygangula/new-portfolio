"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { experiences, incomingExperience, projects } from "@/data/site";
import { goTo, town, useTown } from "@/lib/town/store";
import type { TownScene } from "@/lib/town/scene";

const SECTIONS: Record<string, string> = { projects: "work", harbour: "experience", about: "about", contact: "contact" };
const PINS = [
  { name: "projects", title: "Projects", note: "The warehouse", href: "/#work" },
  ...projects.map((p) => ({ name: p.slug, title: p.pin ?? p.title, note: p.place, href: `/work/${p.slug}` })),
  { name: "harbour", title: "Experience", note: "The dock", href: "/#experience" },
  { name: "about", title: "About me", note: "The house", href: "/#about" },
  ...[...experiences, incomingExperience].map((e, i) => ({
    name: `boat${i}`,
    title: e.company.startsWith("Greater") ? "Hyderabad" : e.company,
    note: e.period,
    href: "/#experience",
  })),
  { name: "contact", title: "Say hello", note: "The lighthouse", href: "/#contact" },
];
const MAIN = new Set(["projects", "harbour", "about", "contact"]);
const TERMS = ["top", "bottom", "two"];
const PRINTS = ["leaf", "fish", "boat"];

let lastPlace = 0;

let boatOpened: HTMLDetailsElement | null = null;

/** Opens a job in the list and marks it, so the list answers when its boat is clicked. */
export function openJob(i: string) {
  const row = document.querySelector<HTMLElement>(`[data-boat="${i}"]`);
  const more = row?.querySelector("details");
  // One boat, one open job. Jobs the visitor opened by hand are left alone.
  if (boatOpened && boatOpened !== more) boatOpened.open = false;
  boatOpened = more && !more.open ? more : null;
  if (more) more.open = true;
  row?.animate([{ backgroundColor: "var(--lift)" }, { backgroundColor: "var(--lift)", offset: 0.6 }, { backgroundColor: "transparent" }], {
    duration: 1800,
    delay: town.get().view === "harbour" ? 0 : 700,
  });
  // On a phone the row can be further down than the screen shows.
  if (row && town.get().view === "harbour") (row.querySelector("summary") ?? row).scrollIntoView({ block: "nearest", behavior: "auto" });
}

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
  const slug = projects.find((p) => path === `/work/${p.slug}`)?.slug ?? null;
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
    const found = () => {
      const s = scene.current;
      if (!s) return;
      s.refresh();
      town.attach(s.act);
    };
    const el = canvas.current;
    el?.addEventListener("webglcontextlost", lost);
    el?.addEventListener("webglcontextrestored", found);
    return () => {
      gone = true;
      clearTimeout(id);
      worker?.terminate();
      themed.disconnect();
      el?.removeEventListener("webglcontextlost", lost);
      el?.removeEventListener("webglcontextrestored", found);
      town.detach();
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  // ---- the page tells the camera where to stand
  useEffect(() => {
    let raf = 0;
    let flying: string | null = null;
    const tell = () => {
      raf = 0;
      const { jump, returning } = town.get();
      if (location.pathname === "/" && !returning) lastPlace = scrollY;
      const goal = slug ? { from: slug, to: slug, mix: 0 } : jump ? { from: jump, to: jump, mix: 0 } : readScroll();
      scene.current?.go(goal);
      town.view(goal.mix > 0.5 ? goal.to : goal.from);
    };
    const later = (e?: Event) => {
      if (e?.type === "scroll") {
        setOver(null);
      }
      if (!raf) raf = requestAnimationFrame(tell);
    };
    // A copied link should lead to what is on screen, not to where a cancelled flight was going.
    const settle = () => {
      if (slug || !location.hash || town.get().jump) return;
      const { from, to, mix } = readScroll();
      const id = document.querySelector(`[data-view="${mix > 0.5 ? to : from}"]`)?.id;
      if (id && location.hash !== `#${id}`) history.replaceState(history.state, "", id === "town" ? "/" : `/#${id}`);
    };
    tell();
    addEventListener("scrollend", settle);
    addEventListener("scroll", later, { passive: true });
    addEventListener("resize", later);
    const off = town.on(() => {
      if (town.get().jump !== flying) {
        flying = town.get().jump;
        later();
      }
    });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scrollend", settle);
      removeEventListener("scroll", later);
      removeEventListener("resize", later);
      off();
    };
  }, [slug, live]);

  // ---- coming back out of a room returns the visitor to where they went in
  useEffect(() => {
    if (slug || !town.get().returning) return;
    town.returned();
    scrollTo({ top: lastPlace, behavior: "instant" });
  }, [slug]);

  // ---- hands on the picture: hover to name a place, click to go there, drag to look round
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let down: { x: number; y: number; far: number } | null = null;
    let term = 0;
    const visit = (name: string, e: PointerEvent) => {
      const here = town.get().view;
      if (name === here && name === "forge") return town.act("forge", "cut");
      if (name === here && name === "tagalong") return town.act("tagalong", TERMS[term++ % 3]);
      if (name === here && name === "stencil") return town.act("stencil", PRINTS[term++ % 3]);
      if (name === here && name === "veto") return town.act("veto", ["allow", "ask", "block"][term++ % 3]);
      if (name === place.current) return;
      const pin = PINS.find((p) => p.name === name);
      if (name.startsWith("boat")) {
        // A boat opens its own job.
        scene.current?.act("boat", name.slice(4));
        openJob(name.slice(4));
        if (here === "harbour") return;
        if (goTo(e, "experience")) return;
      }
      if (SECTIONS[name] && goTo(e, SECTIONS[name])) return;
      if (pin) router.push(pin.href);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse") scene.current?.look((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
      if (down && !e.buttons) down = null;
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
      if (e.button !== 0 || e.ctrlKey) return;
      down = { x: e.clientX, y: e.clientY, far: 0 };
      el.style.cursor = "grabbing";
    };
    const lift = (e: PointerEvent) => {
      if (down && down.far <= 6 && Math.abs(e.clientY - down.y) < 8 && e.type === "pointerup") {
        const name = scene.current?.pick(e.clientX, e.clientY);
        if (name) visit(name, e);
      }
      down = null;
      el.style.cursor = "grab";
    };
    const leave = () => setOver(null);
    // Pointing at a job makes its boat answer.
    let hailed: Element | null = null;
    const hail = (e: Event) => {
      const row = (e.target as Element).closest?.("[data-boat]") ?? null;
      if (row && row !== hailed) scene.current?.act("boat", (row as HTMLElement).dataset.boat!);
      hailed = row;
    };
    document.addEventListener("pointerover", hail);
    document.addEventListener("focusin", hail);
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
      document.removeEventListener("pointerover", hail);
      document.removeEventListener("focusin", hail);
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
        {/* As backgrounds, so only the one that shows is ever fetched. */}
        {["day", "night"].map((time) => (
          <div
            key={time}
            className={`town__still town__still--${time}`}
            data-still={still}
            style={{ "--wide": `url(/town/${time}/${still}.webp)`, "--tall": `url(/town/${time}/${still}-phone.webp)` } as React.CSSProperties}
          />
        ))}
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      <nav className="pins" aria-label="Places on the islands" data-wide={wide || undefined} data-at={slug ?? view} data-live={live}>
        {PINS.map((p, i) => (
          <a
            key={p.name}
            href={p.href}
            ref={(el) => void (pins.current[i] = el)}
            className="pin"
            data-over={over === p.name || undefined}
            data-minor={MAIN.has(p.name) ? undefined : true}
            data-boat-sign={p.name.startsWith("boat") || undefined}
            data-here={view === p.name || undefined}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey) return;
              if (p.name.startsWith("boat")) {
                e.preventDefault();
                scene.current?.act("boat", p.name.slice(4));
                openJob(p.name.slice(4));
                return;
              }
              if (SECTIONS[p.name] && goTo(e, SECTIONS[p.name])) return;
              e.preventDefault();
              router.push(p.href);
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
