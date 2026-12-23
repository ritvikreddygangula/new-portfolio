"use client";

import { useEffect, useRef, useState } from "react";
import { town, useTown } from "@/lib/town/store";

type Move = { label: string; value: string };
const GAMES: Record<string, { ask: string; moves: Move[]; note?: string }> = {
  veto: {
    ask: "Send something to the gate",
    moves: [
      { label: "Look up an order", value: "allow" },
      { label: "Refund $250", value: "ask" },
      { label: "Refund $900", value: "block" },
    ],
    note: "Example rules. No money moves.",
  },
  stencil: {
    ask: "Ask for a print",
    moves: [
      { label: "Leaf", value: "leaf" },
      { label: "Fish", value: "fish" },
      { label: "Boat", value: "boat" },
    ],
    note: "The leaf stencil is already cut.",
  },
  tagalong: {
    ask: "Point at the board",
    moves: [
      { label: "x + 3", value: "top" },
      { label: "x − 1", value: "bottom" },
      { label: "2", value: "two" },
    ],
    note: "One camera watches the teacher’s hand.",
  },
  forge: { ask: "Break it", moves: [{ label: "Put out the lit tower", value: "cut" }], note: "One tower is lit and hands out the work." },
};

// Remembered between the walk and the project page, like the picture itself.
const chosen: Record<string, string> = {};

/** The controls for a building. The picture acts it out; the line below says what happened. */
export function Play({ slug }: { slug: string }) {
  const said = useTown((s) => s.said[slug]);
  const game = GAMES[slug];
  // The gate was put back to waiting, so no choice is current any more.
  useEffect(() => {
    if (said === "") setLast("");
  }, [said]);
  const waiting = slug === "veto" && !!said?.startsWith("Waiting");
  const box = useRef<HTMLDivElement>(null);
  const held = useRef(false);
  const [last, setLast] = useState(() => chosen[slug] ?? "");
  // Until someone has tried a control, it stirs a little when it comes into view, the way a thing you can press would.
  const [near, setNear] = useState(false);
  const [tried, setTried] = useState(() => slug in chosen && chosen[slug] !== "");
  useEffect(() => {
    if (!box.current) return;
    const eye = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { threshold: 0.95 });
    eye.observe(box.current);
    return () => eye.disconnect();
  }, []);
  useEffect(() => void (chosen[slug] = last), [slug, last]);
  // The choices swap under the visitor's finger; keep the keyboard where it was.
  useEffect(() => {
    if (held.current && document.activeElement === document.body) box.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [waiting]);
  if (!game) return null;
  const moves = waiting
    ? [
        { label: "Approve it", value: "approve" },
        { label: "Refuse", value: "refuse" },
      ]
    : game.moves;
  return (
    <div
      className="play"
      data-slug={slug}
      data-stir={(near && (waiting || !tried)) || undefined}
      ref={box}
      onFocus={() => (held.current = true)}
      onBlur={(e) => e.relatedTarget && (held.current = false)}
      role="group"
      aria-label={game.ask}
    >
      <p className="play__ask">{waiting ? "Your call" : game.ask}</p>
      <div className="play__moves">
        {moves.map((m, i) => (
          <button
            key={m.value}
            type="button"
            className="key"
            style={{ "--i": i } as React.CSSProperties}
            aria-pressed={game.moves.length > 1 ? last === m.value : undefined}
            onClick={() => {
              setLast(m.value);
              setTried(true);
              town.act(slug, m.value);
              // On a phone the answer must not land under the menu bar.
              box.current?.scrollIntoView({
                block: "nearest",
                behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
              });
            }}
          >
            {m.label}
          </button>
        ))}
      </div>
      <p className="play__said" role="status">
        {said || game.note || ""}
      </p>
    </div>
  );
}
