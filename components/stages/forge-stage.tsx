"use client";

import { useRef, useState } from "react";
import type { ForgeScene } from "@/lib/stage/scenes";
import { Stage } from "./stage";

export function ForgeStage({ children }: { children: React.ReactNode }) {
  const scene = useRef<ForgeScene | null>(null);
  const [state, setState] = useState<"whole" | "leader" | "follower" | "healed">("whole");
  const leader = useRef(1);

  return (
    <>
      <Stage<ForgeScene>
        name="forge"
        label="Three belts hold up a tray of blocks. One belt is embroidered with the word leader."
        create={(lib) =>
          (scene.current = lib.forgeScene({
            cut(i, next) {
              setState(i === leader.current ? "leader" : "follower");
              leader.current = next;
            },
            healed: () => setState("healed"),
          }))
        }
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
          <button type="button" className="btn btn--solid" onClick={() => scene.current?.cut()}>Cut the leader</button>
        </div>
        <p className="exhibit__note">Or cut any belt yourself.</p>
      </div>
    </>
  );
}
