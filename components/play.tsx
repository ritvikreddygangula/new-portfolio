"use client";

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

/** The controls for a building. The picture acts it out; the line below says what happened. */
export function Play({ slug }: { slug: string }) {
  const said = useTown((s) => s.said[slug]);
  const game = GAMES[slug];
  if (!game) return null;
  const waiting = slug === "veto" && said?.startsWith("Waiting");
  const moves = waiting ? [{ label: "Approve it", value: "approve" }, { label: "Refuse", value: "refuse" }] : game.moves;
  return (
    <div className="play" role="group" aria-label={game.ask}>
      <p className="play__ask">{waiting ? "Your call" : game.ask}</p>
      <div className="play__moves">
        {moves.map((m) => (
          <button key={m.value} type="button" className="key" onClick={() => town.act(slug, m.value)}>
            {m.label}
          </button>
        ))}
      </div>
      <p className="play__said" role="status">
        {said ?? game.note ?? ""}
      </p>
    </div>
  );
}
