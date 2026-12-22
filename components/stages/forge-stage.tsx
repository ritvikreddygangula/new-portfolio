"use client";

import { useEffect, useRef, useState } from "react";
import type { ForgeScene } from "@/lib/stage/scenes";
import { Stage } from "./stage";

export function ForgeStage({ children }: { children: React.ReactNode }) {
  const scene = useRef<ForgeScene | null>(null);
  const [state, setState] = useState<"whole" | "leader" | "follower" | "healed">("whole");
  const leader = useRef(1);
  const early = useRef<number | null>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const cut = (i: number) => {
    if (scene.current) return scene.current.cut(i);
    // Pressed before the scene arrived, or there is no WebGL: the words still answer.
    early.current = i;
    setState(i === leader.current ? "leader" : "follower");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      early.current = null;
      setState("healed");
    }, 2600);
  };

  return (
    <>
      <Stage<ForgeScene>
        name="forge"
        label="Three belts hold up a tray of blocks. One belt is embroidered with the word leader."
        create={(lib) => {
          scene.current = lib.forgeScene({
            cut(i, next) {
              setState(i === leader.current ? "leader" : "follower");
              leader.current = next;
            },
            healed: () => setState("healed"),
          });
          window.clearTimeout(timer.current);
          if (early.current !== null) scene.current.cut(early.current);
          return scene.current;
        }}
      />
      <div className="exhibit__text">{children}</div>
      <div className="exhibit__try">
        <p className="exhibit__result" role="status">
          {
            {
              whole: "Three servers hold the work.",
              leader: "Leader down. Another one leads.",
              follower: "One down. Two still hold.",
              healed: "Back to three. Nothing fell.",
            }[state]
          }
        </p>
        <div className="exhibit__buttons">
          <button type="button" className="btn btn--solid" onClick={() => cut(leader.current)}>Cut the leader</button>
          <button type="button" className="btn" onClick={() => cut((leader.current + 1) % 3)}>Cut a follower</button>
        </div>
        <p className="exhibit__note">Or cut a belt yourself.</p>
      </div>
    </>
  );
}
