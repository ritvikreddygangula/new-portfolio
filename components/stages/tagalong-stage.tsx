"use client";

import { useRef, useState } from "react";
import type { PointScene } from "@/lib/stage/scenes";
import { Stage } from "./stage";

const terms = [
  { sign: "(x + 3), top", heard: "the x plus 3 on top" },
  { sign: "(x − 2)", heard: "the x minus 2 on top" },
  { sign: "(x + 3), bottom", heard: "the x plus 3 on the bottom" },
  { sign: "x − 2", heard: "x minus 2, on the right" },
];

export function TagAlongStage({ children }: { children: React.ReactNode }) {
  const scene = useRef<PointScene | null>(null);
  const [active, setActive] = useState(0);
  const aimed = useRef(0);
  // Sweeping the mouse over the board should not read out every term it crosses.
  const [spoken, setSpoken] = useState(true);
  const pressing = useRef(false);
  const aim = (i: number) => {
    aimed.current = i;
    setSpoken(pressing.current);
    setActive(i);
  };
  const press = (i: number) => {
    pressing.current = true;
    if (scene.current) scene.current.aim(i);
    else aim(i);
    pressing.current = false;
  };

  const listen = () => {
    if (!("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const line = new SpeechSynthesisUtterance(terms[active].heard);
    line.lang = "en-US";
    speechSynthesis.speak(line);
  };

  return (
    <>
      <Stage<PointScene>
        name="tagalong"
        themed
        label="A blackboard with an equation. A belt points at one term, which is circled."
        create={(lib) => {
          scene.current = lib.pointScene({ aim });
          scene.current.aim(aimed.current);
          return scene.current;
        }}
      />
      <div className="exhibit__text">{children}</div>
      <div className="exhibit__try">
          <div className="exhibit__say">
          <p className="exhibit__result" role="status" aria-live={spoken ? "polite" : "off"}>
            <span className="exhibit__small">The teacher says “this”. The student hears:</span>
            “{terms[active].heard}”
          </p>
          <button type="button" className="btn btn--solid" onClick={listen}>Listen</button>
          </div>
        <div className="exhibit__buttons" role="group" aria-label="Point at a term on the board">
          {terms.map((t, i) => (
            <button key={t.sign} type="button" className="btn" aria-pressed={i === active} onClick={() => press(i)}>
              {t.sign}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
