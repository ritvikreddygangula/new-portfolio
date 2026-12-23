"use client";

import { town, useTown } from "@/lib/town/store";

/** Where you are on the walk, and a shortcut to any stop on it. */
export function Rail({ stops }: { stops: { view: string; id: string; name: string }[] }) {
  const view = useTown((s) => s.view);
  return (
    <nav className="rail" aria-label="Stops on the walk">
      {stops.map((s) => (
        <a
          key={s.id}
          href={`#${s.id}`}
          aria-current={view === s.view ? "true" : undefined}
          onClick={(e) => {
            e.preventDefault();
            town.jump(s.view, document.getElementById(s.id)!);
          }}
        >
          <span>{s.name}</span>
        </a>
      ))}
    </nav>
  );
}
