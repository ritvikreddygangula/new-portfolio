"use client";

import { useRef, useState } from "react";
import type { Verdict, VetoScene } from "@/lib/stage/scenes";
import { Stage } from "./stage";

const calls: { call: string; label: string; verdict: Verdict; result: string }[] = [
  { call: "lookup_order", label: "Look up an order", verdict: "allow", result: "Allowed." },
  { call: "refund(250)", label: "Refund $250", verdict: "ask", result: "Waiting for a person." },
  { call: "refund(900)", label: "Refund $900", verdict: "block", result: "Blocked. The money never moves." },
];

export function VetoStage({ children }: { children: React.ReactNode }) {
  const scene = useRef<VetoScene | null>(null);
  const [active, setActive] = useState(0);
  const [approved, setApproved] = useState(false);
  const sent = useRef(0);
  const passed = useRef(false);
  const now = calls[active];

  const send = (i: number) => {
    setActive(i);
    sent.current = i;
    setApproved(false);
    passed.current = false;
    scene.current?.send(i, calls[i].verdict);
  };
  const approve = () => {
    setApproved(true);
    passed.current = true;
    scene.current?.approve();
  };

  return (
    <>
      <Stage<VetoScene>
        name="veto"
        label="A belt embroidered with a tool call runs up to a white gate. Allowed calls pass, others are stopped."
        create={(lib) => {
          scene.current = lib.vetoScene(calls.map((c) => c.call));
          // A button may have been pressed before the scene arrived.
          if (sent.current) scene.current.send(sent.current, calls[sent.current].verdict);
          if (passed.current) scene.current.approve();
          return scene.current;
        }}
      />
      <div className="exhibit__text">{children}</div>
      <div className="exhibit__try">
        <p className="exhibit__result" role="status">{approved ? "Approved. Now it runs." : now.result}</p>
        <div className="exhibit__buttons" role="group" aria-label="Send an example tool call to Veto">
          {calls.map((c, i) => (
            <button key={c.call} type="button" className="btn" aria-pressed={i === active} onClick={() => send(i)}>
              {c.label}
            </button>
          ))}
          {now.verdict === "ask" && (
            <button type="button" className="btn btn--solid" aria-disabled={approved} onClick={approve}>{approved ? "Approved" : "Approve it"}</button>
          )}
        </div>
        <p className="exhibit__note">Example rules. Nothing is really refunded.</p>
      </div>
    </>
  );
}
