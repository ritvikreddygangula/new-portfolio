"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import type { SceneName } from "@/data/site";

/**
 * A small looping picture of what each project does. The markup alone is the finished
 * frame, so reduced motion and no-JS visitors see a complete drawing. With motion on,
 * a GSAP timeline replays it, and only while the picture is on screen.
 */

type Q = (selector: string) => Element[];
type Build = (tl: gsap.core.Timeline, q: Q) => void;

const s = (name: string) => `[data-s="${name}"]`;
const drawn = { strokeDashoffset: 1 };

function Bar({ x, y, w, tone = "bar", name }: { x: number; y: number; w: number; tone?: string; name?: string }) {
  return <rect x={x} y={y} width={w} height={3} rx={1.5} className={`sc-${tone}`} data-s={name} />;
}

function Label({ x, y, end, name, children }: { x: number; y: number; end?: boolean; name?: string; children: ReactNode }) {
  return (
    <text x={x} y={y} className="sc-t" textAnchor={end ? "end" : undefined} data-s={name}>
      {children}
    </text>
  );
}

function Tick({ x, y, name }: { x: number; y: number; name?: string }) {
  return <path d={`M${x} ${y}l2.2 2.2l4-4.6`} className="sc-tick" pathLength={1} strokeDasharray={1} data-s={name} />;
}

/* ---------------------------------------------------------------- drawings */

// TagAlong: the board is read term by term; a pointer plus the word "this" becomes a whisper.
function Point() {
  return (
    <>
      <Label x={8} y={10}>board</Label>
      <rect x={8} y={15} width={96} height={56} rx={4} className="sc-card" />
      <rect x={30} y={22} width={34} height={15} rx={3} className="sc-hl" data-s="hit" />
      {[[30, 22, 34, 15], [30, 47, 34, 15], [80, 35, 14, 15]].map(([x, y, w, h]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx={3} className="sc-win sc-win--read" data-s="box" />
      ))}
      <text x={47} y={33.4} className="sc-math">x + 3</text>
      <line x1={27} x2={67} y1={42} y2={42} className="sc-series sc-series--thin" />
      <text x={47} y={58.4} className="sc-math">x − 1</text>
      <text x={73.5} y={46.2} className="sc-math">=</text>
      <text x={87} y={46.4} className="sc-math">2</text>
      <circle cx={58} cy={26} r={3} className="sc-laser" data-s="laser" />

      <Label x={112} y={10}>teacher</Label>
      <g data-s="say">
        <rect x={112} y={15} width={40} height={17} rx={8.5} className="sc-accfill" />
        <text x={132} y={26} className="sc-t sc-t--onacc" textAnchor="middle">“this”</text>
      </g>
      <Label x={112} y={47}>student</Label>
      <g data-s="ear">
        <circle cx={118} cy={63} r={5.5} className="sc-card" />
        <circle cx={118} cy={63} r={2} className="sc-accfill" />
      </g>
      {[8.5, 12, 15.5].map((r) => (
        <path key={r} d={`M${118 + r * 0.72} ${63 - r * 0.7}a${r} ${r} 0 0 1 0 ${r * 1.4}`} className="sc-wire sc-wire--two" data-s="wave" />
      ))}
      <g data-s="heard">
        <rect x={8} y={79} width={144} height={17} rx={5} className="sc-card" />
        <Label x={15} y={89.6}>hears: “the x plus 3 on top”</Label>
      </g>
    </>
  );
}

// DeltaLedger: two filings compared; one change is cited, an unsupported one is dropped.
function Diff() {
  const widths = [34, 28, 32, 22, 34, 26, 30];
  return (
    <>
      <Label x={8} y={10}>before</Label>
      <Label x={58} y={10}>after</Label>
      <Label x={112} y={10}>findings</Label>
      <rect x={8} y={15} width={44} height={80} rx={4} className="sc-card" />
      <rect x={58} y={15} width={44} height={80} rx={4} className="sc-card" />
      <rect x={60.5} y={40} width={39} height={9} rx={2} className="sc-hl" data-s="hl" />
      <rect x={60.5} y={70} width={39} height={9} rx={2} className="sc-hl" data-s="hl" />
      {widths.map((w, i) => (
        <g key={i}>
          <Bar x={13} y={23 + i * 10} w={w} />
          <Bar x={63} y={23 + i * 10} w={i === 2 ? 31 : i === 5 ? 33 : w} tone={i === 2 || i === 5 ? "acc" : "bar"} />
        </g>
      ))}
      <line x1={6} x2={104} y1={0} y2={0} className="sc-scan" opacity={0} data-s="scan" />

      <g data-s="kept">
        <line x1={102} x2={112} y1={44.5} y2={44.5} className="sc-wire" />
        <rect x={112} y={36} width={40} height={17} rx={5} className="sc-card" />
        <Tick x={117} y={45} name="tick" />
        <Label x={127} y={46.6}>cited</Label>
      </g>
      <g data-s="dropped" opacity={0.5}>
        <line x1={102} x2={112} y1={74.5} y2={74.5} className="sc-wire" />
        <rect x={112} y={66} width={40} height={17} rx={5} className="sc-card sc-card--dash" />
        <Label x={117} y={76.6}>dropped</Label>
        <line x1={115} x2={149} y1={74.5} y2={74.5} className="sc-strike" pathLength={1} strokeDasharray={1} data-s="strike" />
      </g>
    </>
  );
}

// Forge: jobs keep landing on workers while the leader fails and another takes over.
function Failover() {
  const cx = [44, 80, 116];
  const wx = (i: number) => 12 + i * 14.2;
  return (
    <>
      <Label x={8} y={10}>coordinators</Label>
      <Label x={152} y={10} end name="ms">145 ms failover</Label>
      {cx.map((x) => (
        <g key={x}>
          <circle cx={x} cy={32} r={8} className="sc-card" />
          <circle cx={x} cy={32} r={3} className="sc-ink" />
        </g>
      ))}
      <g data-s="dead" opacity={0}>
        <circle cx={44} cy={32} r={8} className="sc-down" />
        <path d="M40.5 28.5l7 7m0-7l-7 7" className="sc-cross" />
      </g>
      <g data-s="lead">
        <circle cx={44} cy={32} r={12} className="sc-ring" />
        <Label x={36} y={54}>leader</Label>
      </g>
      <Label x={8} y={72}>workers</Label>
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={wx(i)} y={78} width={9} height={9} rx={2} className="sc-card" />
      ))}
      {[1, 3, 6, 8].map((i) => (
        <rect key={i} x={wx(i)} y={78} width={9} height={9} rx={2} className="sc-done" data-s="done" />
      ))}
      {[0, 1].map((i) => (
        <circle key={i} cx={44} cy={32} r={2.3} className="sc-accfill" opacity={0} data-s={`a${i}`} />
      ))}
      {[0, 1].map((i) => (
        <circle key={i} cx={116} cy={32} r={2.3} className="sc-accfill" opacity={0} data-s={`b${i}`} />
      ))}
    </>
  );
}

// Deep research: one topic, sub-questions researched in parallel, one sourced report.
function Fan() {
  const lines = [38, 42, 34, 42, 30, 40, 24];
  return (
    <>
      <Label x={8} y={10}>topic</Label>
      <g data-s="topic">
        <rect x={8} y={15} width={64} height={13} rx={6.5} className="sc-card" />
        <Bar x={14} y={20} w={40} tone="ink" />
      </g>
      <Label x={8} y={43}>in parallel</Label>
      {[0, 1, 2].map((i) => {
        const y = 52 + i * 15;
        return (
          <g key={i}>
            <rect x={8} y={y - 1.5} width={64} height={3} rx={1.5} className="sc-track" data-s="track" />
            <rect x={8} y={y - 1.5} width={64} height={3} rx={1.5} className="sc-ink" data-s={`fill${i}`} />
            <path d={`M72 ${y}C86 ${y} 84 55 98 55`} className="sc-wire" pathLength={1} strokeDasharray={1} data-s={`wire${i}`} />
          </g>
        );
      })}
      <Label x={98} y={10}>report</Label>
      <rect x={98} y={15} width={54} height={80} rx={4} className="sc-card" />
      {lines.map((w, i) => (
        <g key={i}>
          <Bar x={103} y={24 + i * 9} w={w} name="line" />
          {i % 2 === 1 && <rect x={105 + w} y={24 + i * 9} width={3} height={3} rx={0.8} className="sc-accfill" data-s="cite" />}
        </g>
      ))}
      <g data-s="pass">
        <circle cx={144} cy={87} r={5.5} className="sc-done" />
        <path d="M141.2 87l2.1 2.1l3.6-4.2" className="sc-tick sc-tick--on" />
      </g>
    </>
  );
}

// Chatify: presence, a message each way, then a reply.
function Chat() {
  return (
    <>
      <circle cx={18} cy={18} r={7.5} className="sc-card" />
      <circle cx={18} cy={16} r={2.6} className="sc-bar" />
      <path d="M13.2 22.4a5 5 0 0 1 9.6 0" className="sc-wire" />
      <circle cx={24} cy={23.5} r={2.8} className="sc-on" data-s="on" />
      <Bar x={31} y={13} w={34} tone="ink" />
      <Label x={31} y={25} name="onl">online</Label>
      <line x1={8} x2={152} y1={32} y2={32} className="sc-wire" />

      <g data-s="b1">
        <rect x={8} y={39} width={70} height={16} rx={8} className="sc-card" />
        <Bar x={15} y={45.5} w={46} />
      </g>
      <g data-s="b2">
        <rect x={74} y={59} width={78} height={16} rx={8} className="sc-accfill" />
        <Bar x={81} y={65.5} w={52} tone="onacc" />
      </g>
      <g data-s="b3">
        <rect x={8} y={79} width={58} height={16} rx={8} className="sc-card" />
        <Bar x={15} y={85.5} w={36} />
      </g>
    </>
  );
}

// Meeting intelligence: a transcript, cut into chunks, becomes a summary and action items.
function Notes() {
  const rows = [46, 38, 50, 30, 44, 48, 34, 42];
  const chunks = [[0, 2], [3, 5], [6, 7]];
  return (
    <>
      <Label x={8} y={10}>transcript</Label>
      {rows.map((w, i) => (
        <g key={i} data-s="row">
          <circle cx={10.5} cy={21 + i * 10} r={2} className={i % 3 === 1 ? "sc-accfill" : "sc-bar"} />
          <Bar x={16} y={19.5 + i * 10} w={w} />
        </g>
      ))}
      {chunks.map(([a, b]) => (
        <path key={a} d={`M72 ${17 + a * 10}h3V${25 + b * 10}h-3`} className="sc-wire sc-wire--strong" pathLength={1} strokeDasharray={1} data-s="chunk" />
      ))}
      <Label x={90} y={10}>summary</Label>
      <rect x={90} y={15} width={62} height={31} rx={4} className="sc-card" />
      {[48, 42, 28].map((w, i) => (
        <Bar key={i} x={96} y={23 + i * 7} w={w} tone={i ? "ink" : "two"} name="sum" />
      ))}
      <Label x={90} y={60}>action items</Label>
      {[66, 82].map((y, i) => (
        <g key={y} data-s="act">
          <rect x={90} y={y} width={8} height={8} rx={2} className="sc-card" />
          <Bar x={102} y={y + 2.5} w={i ? 20 : 26} />
          <circle cx={136} cy={y + 4} r={3.6} className="sc-accfill" data-s="who" />
          <rect x={142.5} y={y + 1} width={9.5} height={6} rx={3} className="sc-card" />
        </g>
      ))}
    </>
  );
}

// Sidekick: the worker answers, the evaluator sends it back once, then passes it.
function Loop() {
  return (
    <>
      <Label x={8} y={10}>task</Label>
      <g data-s="task">
        <rect x={8} y={15} width={42} height={32} rx={4} className="sc-card" />
        <Bar x={15} y={23} w={28} tone="ink" />
        <Bar x={15} y={30} w={22} />
        <Bar x={15} y={37} w={25} />
      </g>
      <Label x={8} y={60}>done when</Label>
      <g data-s="goal">
        <rect x={8} y={65} width={42} height={30} rx={4} className="sc-card" />
        <Bar x={15} y={74} w={26} tone="two" />
        <Bar x={15} y={82} w={18} tone="two" />
      </g>
      <line x1={50} x2={68} y1={31} y2={31} className="sc-wire" />
      <line x1={50} x2={68} y1={80} y2={80} className="sc-wire" />

      <Label x={68} y={10}>worker</Label>
      <rect x={68} y={15} width={84} height={32} rx={4} className="sc-card" />
      {["search", "web", "code"].map((tool, i) => (
        <g key={tool} data-s="tool">
          <rect x={72 + i * 26} y={24} width={24} height={14} rx={7} className="sc-hl" />
          <text x={84 + i * 26} y={33} className="sc-t" textAnchor="middle">{tool}</text>
        </g>
      ))}

      <line x1={84} x2={84} y1={47} y2={65} className="sc-wire sc-wire--strong" />
      <circle cx={84} cy={65} r={2.4} className="sc-accfill" data-s="down" opacity={0} />
      <line x1={136} x2={136} y1={47} y2={65} className="sc-wire" />
      <circle cx={136} cy={65} r={2.4} className="sc-accfill" data-s="up" opacity={0} />
      <Label x={131} y={58.5} end>try again</Label>

      <rect x={68} y={65} width={84} height={30} rx={4} className="sc-card" />
      <Label x={75} y={82.4}>evaluator</Label>
      <g data-s="no" opacity={0}>
        <circle cx={140} cy={80} r={5.5} className="sc-down" />
        <path d="M137.8 77.8l4.4 4.4m0-4.4l-4.4 4.4" className="sc-cross" />
      </g>
      <g data-s="yes">
        <circle cx={140} cy={80} r={5.5} className="sc-done" />
        <path d="M137.2 80l2.1 2.1l3.6-4.2" className="sc-tick sc-tick--on" />
      </g>
    </>
  );
}

// Stock picker: companies in the news, research on each, one pick sent to a phone.
function Pick() {
  return (
    <>
      <Label x={8} y={10}>news</Label>
      <Label x={58} y={10}>research</Label>
      <Label x={112} y={10}>pick</Label>
      {[0, 1, 2].map((i) => {
        const y = 15 + i * 28;
        const won = i === 1;
        return (
          <g key={i} data-s={won ? undefined : "lost"} opacity={won ? 1 : 0.5}>
            <g data-s="news">
              <rect x={8} y={y} width={38} height={24} rx={4} className="sc-card" />
              <Bar x={14} y={y + 7} w={24} tone="ink" />
              <Bar x={14} y={y + 14} w={18 - i * 2} />
            </g>
            <path d={`M46 ${y + 12}H58`} className="sc-wire sc-wire--strong" pathLength={1} strokeDasharray={1} data-s="wire" />
            <g data-s="study">
              <rect x={58} y={y} width={38} height={24} rx={4} className="sc-card" />
            </g>
            {[22, 26, 16].map((w, k) => (
              <Bar key={k} x={64} y={y + 5 + k * 5.5} w={w - (won ? 0 : 5)} tone={won ? "two" : "bar"} name="note" />
            ))}
          </g>
        );
      })}
      <path d="M96 55H112" className="sc-wire sc-wire--strong" pathLength={1} strokeDasharray={1} data-s="send" />
      <rect x={112} y={19} width={40} height={72} rx={7} className="sc-card" />
      <rect x={126} y={23.5} width={12} height={2} rx={1} className="sc-track" />
      <g data-s="ping">
        <rect x={116} y={43} width={32} height={24} rx={4} className="sc-accfill" />
        <Bar x={121} y={50} w={20} tone="onacc" />
        <Bar x={121} y={57} w={14} tone="onacc" />
      </g>
    </>
  );
}

// Veto: three tool calls reach the line; one runs, one waits for a person, one is blocked.
function Guard() {
  const rows = [
    { call: "lookup_order", out: "ran" },
    { call: "refund(250)", out: "approval" },
    { call: "refund(900)", out: "blocked" },
  ];
  return (
    <>
      <Label x={8} y={10}>agent</Label>
      <text x={80} y={10} className="sc-t" textAnchor="middle" data-s="gate">veto</text>
      <Label x={152} y={10} end>tools</Label>
      <line x1={80} x2={80} y1={15} y2={88} className="sc-today" data-s="gate" />
      {rows.map(({ call, out }, i) => {
        const y = 17 + i * 26;
        const cy = y + 8.5;
        const blocked = i === 2;
        return (
          <g key={call}>
            <g data-s={`c${i}`}>
              <rect x={8} y={y} width={60} height={17} rx={5} className="sc-card" />
              <Label x={14} y={cy + 2}>{call}</Label>
            </g>
            <path
              d={`M68 ${cy}H${blocked ? 79 : 92}`}
              className="sc-wire sc-wire--strong"
              pathLength={1}
              strokeDasharray={1}
              data-s={`w${i}`}
            />
            {blocked && <rect x={78.6} y={cy - 5.5} width={2.8} height={11} rx={1.4} className="sc-down" data-s="stop" />}
            <g data-s={`o${i}`} opacity={blocked ? 0.6 : 1}>
              <rect x={92} y={y} width={60} height={17} rx={5} className={`sc-card${blocked ? " sc-card--dash" : ""}`} />
              <Label x={107} y={cy + 2}>{out}</Label>
            </g>
            <g data-s={`i${i}`}>
              {i === 0 && (
                <>
                  <circle cx={100} cy={cy} r={4.2} className="sc-done" />
                  <path d={`M97.9 ${cy}l1.6 1.6l2.9-3.3`} className="sc-tick sc-tick--on" />
                </>
              )}
              {i === 1 && (
                <>
                  <circle cx={100} cy={cy} r={4.2} className="sc-accfill" />
                  <rect x={98.3} y={cy - 1.9} width={1.2} height={3.8} rx={0.6} className="sc-onacc" />
                  <rect x={100.5} y={cy - 1.9} width={1.2} height={3.8} rx={0.6} className="sc-onacc" />
                </>
              )}
              {blocked && (
                <>
                  <circle cx={100} cy={cy} r={4.2} className="sc-down" />
                  <path d={`M98.2 ${cy - 1.8}l3.6 3.6m0-3.6l-3.6 3.6`} className="sc-cross" />
                </>
              )}
            </g>
          </g>
        );
      })}
      <Label x={8} y={99}>rules in YAML, no model decides</Label>
    </>
  );
}

/* --------------------------------------------------------------- timelines */

const pop = { scale: 0, transformOrigin: "50% 50%", ease: "back.out(2.4)", duration: 0.45 };

const builds: Record<SceneName, Build> = {
  point: (tl, q) => {
    tl.from(q(s("box")), { opacity: 0, scale: 0.8, transformOrigin: "50% 50%", stagger: 0.28 }, 0.3)
      .from(q(s("laser")), { x: 34, y: 36, opacity: 0, duration: 0.9, ease: "power3.inOut" }, 1.3)
      .from(q(s("say")), { ...pop, transformOrigin: "50% 100%" }, 2.1)
      .from(q(s("hit")), { opacity: 0, duration: 0.25 }, 2.3)
      .from(q(s("ear")), { opacity: 0, duration: 0.3 }, 2.5)
      .from(q(s("wave")), { opacity: 0, x: -3, stagger: 0.12, duration: 0.35 }, 2.6)
      .from(q(s("heard")), { opacity: 0, y: 5 }, 2.9);
  },
  diff: (tl, q) => {
    const at = (y: number) => 0.3 + (2.4 * (y - 17)) / 76;
    tl.fromTo(q(s("scan")), { y: 17, opacity: 1 }, { y: 93, duration: 2.4, ease: "none", immediateRender: false }, 0.3)
      .to(q(s("scan")), { opacity: 0, duration: 0.2 })
      .from(q(s("hl"))[0], { scaleX: 0, transformOrigin: "0% 50%" }, at(44))
      .from(q(s("kept")), { opacity: 0, x: -6 }, at(44) + 0.12)
      .from(q(s("tick")), { ...drawn, duration: 0.35, ease: "power2.out" }, at(44) + 0.4)
      .from(q(s("hl"))[1], { scaleX: 0, transformOrigin: "0% 50%" }, at(74))
      .fromTo(q(s("dropped")), { opacity: 0, x: -6 }, { opacity: 1, x: 0 }, at(74) + 0.12)
      .from(q(s("strike")), { ...drawn, duration: 0.3, ease: "power2.out" }, 3.2)
      .to(q(s("dropped")), { opacity: 0.5, duration: 0.3 }, 3.3);
  },
  failover: (tl, q) => {
    const done = q(s("done"));
    const fly = (name: string, dx: number, i: number, t: number) => {
      tl.fromTo(q(s(name)), { x: 0, y: 0, opacity: 1 }, { x: dx, y: 50, duration: 0.55, ease: "power2.in", immediateRender: false }, t)
        .set(q(s(name)), { opacity: 0 })
        .from(done[i], { opacity: 0, duration: 0.25 }, t + 0.55);
    };
    // Worker centres sit at 16.5 + 14.2 * index.
    fly("a0", 16.5 + 14.2 * 1 - 44, 0, 0.4);
    fly("a1", 16.5 + 14.2 * 3 - 44, 1, 0.75);
    tl.fromTo(q(s("dead")), { opacity: 0 }, { opacity: 1, duration: 0.15 }, 1.7)
      .fromTo(q(s("lead")), { x: 0 }, { x: 72, duration: 0.4, ease: "back.out(1.6)" }, 1.95)
      .from(q(s("ms")), { opacity: 0, y: 3 }, 2.05);
    fly("b0", 16.5 + 14.2 * 6 - 116, 2, 2.6);
    fly("b1", 16.5 + 14.2 * 8 - 116, 3, 2.95);
    tl.to(q(s("dead")), { opacity: 0, duration: 0.4 }, 4);
  },
  fan: (tl, q) => {
    const time = [1.3, 1.7, 1.5];
    tl.from(q(s("topic")), { opacity: 0, y: -4 }, 0.2).from(q(s("track")), { opacity: 0, stagger: 0.08 }, 0.6);
    time.forEach((d, i) => {
      tl.from(q(s(`fill${i}`)), { scaleX: 0, transformOrigin: "0% 50%", duration: d, ease: "power1.inOut" }, 0.9)
        .from(q(s(`wire${i}`)), { ...drawn, duration: 0.4, ease: "power2.out" }, 0.9 + d);
    });
    tl.from(q(s("line")), { scaleX: 0, transformOrigin: "0% 50%", stagger: 0.07 }, 2.8)
      .from(q(s("cite")), { ...pop, stagger: 0.1 }, 3.4)
      .from(q(s("pass")), pop, 3.9);
  },
  chat: (tl, q) => {
    tl.from(q(s("on")), pop, 0.3)
      .from(q(s("onl")), { opacity: 0 }, 0.4)
      .from(q(s("b1")), { opacity: 0, y: 6, scale: 0.9, transformOrigin: "0% 100%" }, 0.9)
      .from(q(s("b2")), { opacity: 0, y: 6, scale: 0.9, transformOrigin: "100% 100%" }, 1.7)
      .from(q(s("b3")), { opacity: 0, y: 6, scale: 0.9, transformOrigin: "0% 100%" }, 2.7);
  },
  notes: (tl, q) => {
    tl.from(q(s("row")), { opacity: 0, x: -4, stagger: 0.06, duration: 0.35 }, 0.2)
      .from(q(s("chunk")), { ...drawn, duration: 0.4, stagger: 0.16, ease: "power2.out" }, 1)
      .from(q(s("sum")), { scaleX: 0, transformOrigin: "0% 50%", stagger: 0.1 }, 1.8)
      .from(q(s("act")), { opacity: 0, y: 4, stagger: 0.35 }, 2.5)
      .from(q(s("who")), { ...pop, stagger: 0.35 }, 2.75);
  },
  loop: (tl, q) => {
    const go = (name: string, y: number, t: number) =>
      tl.fromTo(q(s(name)), { y, opacity: 1 }, { y: name === "up" ? -18 : 0, duration: 0.45, ease: "power2.in", immediateRender: false }, t)
        .set(q(s(name)), { opacity: 0 }, t + 0.45);
    const work = (t: number) =>
      tl.fromTo(q(s("tool")), { y: 0 }, { y: -3, duration: 0.18, stagger: 0.16, repeat: 1, yoyo: true, ease: "sine.inOut", immediateRender: false }, t);
    tl.from(q(s("task")), { opacity: 0, y: 4 }, 0.2)
      .from(q(s("goal")), { opacity: 0, y: 4 }, 0.5)
      .from(q(s("tool")), { ...pop, stagger: 0.12 }, 0.9);
    go("down", -18, 1.7);
    tl.fromTo(q(s("no")), { opacity: 0 }, { opacity: 1, duration: 0.2 }, 2.2);
    go("up", 0, 2.7);
    work(3.2);
    tl.to(q(s("no")), { opacity: 0, duration: 0.2 }, 3.2);
    go("down", -18, 4);
    tl.from(q(s("yes")), pop, 4.5);
  },
  pick: (tl, q) => {
    tl.from(q(s("news")), { opacity: 0, y: 4, stagger: 0.15 }, 0.2)
      .from(q(s("wire")), { ...drawn, duration: 0.35, stagger: 0.15, ease: "power2.out" }, 0.9)
      .from(q(s("study")), { opacity: 0, x: -4, stagger: 0.15 }, 1.1)
      .from(q(s("note")), { scaleX: 0, transformOrigin: "0% 50%", stagger: 0.09 }, 1.4)
      .fromTo(q(s("lost")), { opacity: 1 }, { opacity: 0.5, duration: 0.3 }, 2.8)
      .from(q(s("send")), { ...drawn, duration: 0.35, ease: "power2.out" }, 3)
      .from(q(s("ping")), pop, 3.35);
  },
  guard: (tl, q) => {
    tl.from(q(s("gate")), { opacity: 0, duration: 0.4 }, 0.15);
    [0, 1, 2].forEach((i) => {
      const t = 0.5 + i * 1.05;
      tl.from(q(s(`c${i}`)), { opacity: 0, x: -8 }, t)
        .from(q(s(`w${i}`)), { ...drawn, duration: 0.4, ease: "power2.out" }, t + 0.3);
      if (i === 2) tl.from(q(s("stop")), { ...pop, transformOrigin: "50% 50%" }, t + 0.65);
      tl.fromTo(q(s(`o${i}`)), { opacity: 0, x: -6 }, { opacity: i === 2 ? 0.6 : 1, x: 0 }, t + 0.7)
        .from(q(s(`i${i}`)), pop, t + 0.85);
    });
  },
};

const drawings: Record<SceneName, () => ReactNode> = {
  point: Point,
  diff: Diff,
  failover: Failover,
  fan: Fan,
  chat: Chat,
  notes: Notes,
  loop: Loop,
  pick: Pick,
  guard: Guard,
};

// How long the finished frame is held before the loop starts over.
const HOLD = 2;

export function Scene({ name, label }: { name: SceneName; label: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const Drawing = drawings[name];

  useEffect(() => {
    const svg = ref.current;
    if (!svg || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let io: IntersectionObserver | undefined;
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(svg) as Q;
      const tl = gsap.timeline({ paused: true, repeat: -1, defaults: { duration: 0.5, ease: "expo.out" } });
      tl.from(q(s("all")), { opacity: 0, duration: 0.3, ease: "none" }, 0);
      builds[name](tl, q);
      tl.to(q(s("all")), { opacity: 0, duration: 0.35, ease: "none" }, `+=${HOLD}`);
      io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? tl.play() : tl.pause()), { rootMargin: "-8% 0px" });
      io.observe(svg);
    }, svg);

    return () => {
      io?.disconnect();
      ctx.revert();
    };
  }, [name]);

  return (
    <svg ref={ref} className="scene" data-scene={name} viewBox="0 0 160 104" role="img" aria-label={label}>
      <g data-s="all">
        <Drawing />
      </g>
    </svg>
  );
}
