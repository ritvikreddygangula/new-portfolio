import { useSyncExternalStore } from "react";

/** The one place the page and the picture talk to each other. */
type State = { view: string; live: "loading" | "ready" | "none"; said: Record<string, string>; jump: string | null };
type Act = (name: string, value: string) => void;

let state: State = { view: "town", live: "loading", said: {}, jump: null };
let act: Act | null = null;
const queue: [string, string][] = [];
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
      town.say(name, "One moment, the town is still waking up.");
    } else town.say(name, PLAIN[`${name}:${value}`] ?? "");
  },
  /** Go straight to a stop: the camera flies there without visiting everything in between. */
  jump(view: string, el: Element) {
    set({ jump: view });
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: (el as HTMLElement).offsetHeight > innerHeight ? "start" : "center" });
    let done = 0;
    const end = () => {
      if (done) return;
      done = 1;
      removeEventListener("scrollend", end);
      set({ jump: null });
    };
    addEventListener("scrollend", end);
    setTimeout(end, 1600);
  },
};

export function useTown<T>(pick: (s: State) => T): T {
  return useSyncExternalStore(
    town.on,
    () => pick(state),
    () => pick({ view: "town", live: "loading", said: {}, jump: null }),
  );
}
