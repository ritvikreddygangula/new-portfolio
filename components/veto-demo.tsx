"use client";

import { useId, useState } from "react";

const examples = [
  {
    label: "Look up an order",
    call: "lookup_order",
    decision: "allow",
    title: "Allowed to run.",
    reason: "The agent can look up the order. This action passes the example policy.",
    tool: "Would run",
  },
  {
    label: "Refund $250",
    call: "refund(250)",
    decision: "ask",
    title: "A person needs to decide.",
    reason: "The refund needs human approval. Veto stops the tool before it can issue the refund.",
    tool: "Not run",
  },
  {
    label: "Refund $900",
    call: "refund(900)",
    decision: "block",
    title: "Stopped at the boundary.",
    reason: "The refund exceeds the example policy limit. The tool does not get to run.",
    tool: "Not run",
  },
] as const;

/** A finite local illustration, not a connection to Veto or an executing agent. */
export function VetoDemo() {
  const [active, setActive] = useState(0);
  const id = useId();
  const example = examples[active];

  return (
    <div className="veto-demo" data-decision={example.decision}>
      <div className="veto-demo__head">
        <h4 id={`${id}-title`}>What should the agent be allowed to do?</h4>
        <span>Try an action below.</span>
      </div>

      <div className="veto-demo__actions" role="group" aria-label="Choose an example agent action">
        {examples.map((item, index) => (
          <button
            key={item.call}
            type="button"
            aria-pressed={index === active}
            aria-controls={`${id}-decision`}
            onClick={() => setActive(index)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="veto-demo__flow" aria-hidden="true">
        <div className="veto-demo__node">
          <span>AI agent</span>
          <code>{example.call}</code>
        </div>
        <svg className="veto-demo__wire" viewBox="0 0 64 16" fill="none">
          <path d="M1 8h59m-6-5 6 5-6 5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <div className="veto-demo__node veto-demo__gate">
          <span>Veto</span>
          <span>Checks the rules</span>
        </div>
        <svg className="veto-demo__wire veto-demo__wire--out" viewBox="0 0 64 16" fill="none">
          <path d="M1 8h59m-6-5 6 5-6 5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <div className="veto-demo__node veto-demo__tool">
          <span>Tool</span>
          <span>{example.tool}</span>
        </div>
      </div>

      <div className="veto-demo__decision" id={`${id}-decision`} role="status" aria-live="polite" aria-atomic="true">
        <svg className="veto-demo__icon" viewBox="0 0 24 24" width="28" height="28" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
          {example.decision === "allow" ? (
            <path d="m7 12 3 3 7-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          ) : example.decision === "ask" ? (
            <path d="M9 8v8m6-8v8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          ) : (
            <path d="m8 8 8 8m0-8-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          )}
        </svg>
        <div>
          <strong>{example.title}</strong>
          <p>{example.reason}</p>
        </div>
      </div>

      <p className="veto-demo__policy">Local simulation with illustrative rules. No tools run and no money moves.</p>
    </div>
  );
}
