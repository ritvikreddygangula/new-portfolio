import { useSyncExternalStore } from "react";

/** The one place the page and the picture talk to each other. */
type State = { view: string; live: "loading" | "ready" | "none"; said: Record<string, string>; jump: string | null; returning: boolean };
type Act = (name: string, value: string) => void;

let state: State = { view: "town", live: "loading", said: {}, jump: null, returning: false };
let act: Act | null = null;
const queue: [string, string][] = [];
let release: (() => void) | null = null;
const ears = new Set<() => void>();

const set = (next: Partial<State>) => {
  state = { ...state, ...next };
  ears.forEach((f) => f());
};

// Said when there is no picture to act in, so the controls still answer.
const PLAIN: Record<string, string> = {
  "veto:allow": "Allowed. Looking up an order is safe, so it runs.",
  "veto:ask": "Waiting. A $250 refund needs a person to say yes.",
  "veto:block": "Blocked. $900 is over the limit, so the refund never runs.",
  "veto:approve": "You approved it, so the refund goes through.",
  "veto:refuse": "You said no. The refund never runs.",
  "stencil:leaf": "Already cut, so it just prints. No AI, no tokens.",
  "stencil:fish": "An agent cuts the stencil once. After that it only prints.",
  "stencil:boat": "An agent cuts the stencil once. After that it only prints.",
  "tagalong:top": "The student hears: “the x plus 3 on top”.",
  "tagalong:bottom": "The student hears: “the x minus 1 underneath”.",
  "tagalong:two": "The student hears: “the 2 on the right”.",
  "forge:cut": "The next tower took over in 145 ms. No job was lost.",
};

export const town = {
  get: () => state,
  on: (f: () => void) => (ears.add(f), () => void ears.delete(f)),
  view: (view: string) => state.view !== view && set({ view }),
  say: (name: string, text: string) => set({ said: { ...state.said, [name]: text } }),
  goBack: () => set({ returning: true }),
  returned: () => set({ returning: false }),
  attach(fn: Act) {
    act = fn;
    set({ live: "ready" });
    queue.splice(0).forEach(([n, v]) => fn(n, v));
  },
  detach: () => (act = null),
  fail() {
    set({ live: "none" });
    queue.splice(0).forEach(([n, v]) => town.act(n, v));
  },
  act(name: string, value: string) {
    if (act) act(name, value);
    else if (state.live === "loading") {
      queue.push([name, value]);
      town.say(name, "One moment, the islands are still waking up.");
    } else town.say(name, PLAIN[`${name}:${value}`] ?? "");
  },
  /** Go straight to a stop: the camera flies there without visiting everything in between. */
  jump(view: string, el: HTMLElement) {
    release?.();
    set({ jump: view });
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: calm ? "instant" : "smooth", block: el.offsetHeight > innerHeight ? "start" : "center" });
    // Whoever is using a keyboard or a screen reader arrives too.
    el.focus({ preventScroll: true });
    const timer = setTimeout(() => release?.(), 1600);
    // A hand on the page beats the flight: stop where we are.
    const end = (e: Event) => {
      if (e.type !== "scrollend") scrollTo({ top: scrollY, behavior: "instant" });
      release?.();
    };
    release = () => {
      release = null;
      clearTimeout(timer);
      for (const e of ["scrollend", "wheel", "touchstart", "keydown"]) removeEventListener(e, end);
      set({ jump: null });
    };
    for (const e of ["scrollend", "wheel", "touchstart", "keydown"]) addEventListener(e, end, { passive: true });
  },
};

export function useTown<T>(pick: (s: State) => T): T {
  return useSyncExternalStore(
    town.on,
    () => pick(state),
    () => pick({ view: "town", live: "loading", said: {}, jump: null, returning: false }),
  );
}

/** The camera view that belongs to each part of the home page. */
const VIEW_OF: Record<string, string> = { town: "town", work: "veto", more: "rooftops", experience: "harbour" };

/** One way of moving around the home page, shared by the menu, the signs, the dots and the map. Returns false if it is not for us. */
export function goTo(e: { preventDefault(): void; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean }, id: string) {
  const el = document.getElementById(id);
  if (!el || e.metaKey || e.ctrlKey || e.shiftKey) return false;
  e.preventDefault();
  const url = id === "town" ? "/" : `/#${id}`;
  if (location.pathname + location.hash !== url) history.pushState(null, "", url);
  town.jump(VIEW_OF[id] ?? id, el);
  return true;
}
