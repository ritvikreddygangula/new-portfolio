// Ties the hero's knot. A flat strip of cloth is laid out as a loose overhand knot, its ends are
// pulled apart, and particles across its width collide so it folds and jams the way a belt does.
// The strip's centreline and width direction are saved at a few moments, loose to tight.
//   node scripts/bake-knot.mjs            writes lib/stage/knot.json
import fs from "node:fs";

const W = 5; // particles across the belt
const D = 0.25; // spacing; the belt is 1 unit wide
const HIT = 0.2; // closest two layers can get
const FRAMES = 13;
const FIRST = 0.2; // skip the start of the pull, while the laid-out curve is still relaxing

// A trefoil as a polynomial curve, with straight leads added to both ends.
const S = 1.55;
const T = 2.12;
const knot = (t) => [S * (t ** 3 - 3 * t), -S * 0.8 * (t ** 4 - 4 * t * t), S * 0.62 * (t ** 5 / 5 - 2 * t)];
const path = [];
for (let i = 0; i <= 3000; i++) path.push(knot(-T + (2 * T * i) / 3000));
const lead = (from, dir) => {
  const out = [];
  for (let i = 1; i <= 900; i++) out.push([from[0] + dir * i * 0.012, from[1], from[2]]);
  return out;
};
const full = [...lead(path[0], -1).reverse(), ...path, ...lead(path.at(-1), 1)];
// Resample at even spacing.
const pts = [full[0]];
let acc = 0;
for (let i = 1; i < full.length; i++) {
  const d = Math.hypot(...full[i].map((v, k) => v - full[i - 1][k]));
  acc += d;
  if (acc >= D) {
    pts.push(full[i]);
    acc = 0;
  }
}
const N = pts.length;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const P = new Float64Array(N * W * 3);
let side = [0, 1, 0];
for (let i = 0; i < N; i++) {
  const t = unit(sub(pts[Math.min(N - 1, i + 1)], pts[Math.max(0, i - 1)]));
  const k = dot(side, t);
  side = unit([side[0] - k * t[0], side[1] - k * t[1], side[2] - k * t[2]]);
  for (let j = 0; j < W; j++) for (let c = 0; c < 3; c++) P[(i * W + j) * 3 + c] = pts[i][c] + side[c] * (j - (W - 1) / 2) * D;
}
const Q = P.slice();

// Distance constraints: [a, b, rest, stiffness]
const links = [];
const id = (i, j) => i * W + j;
const add = (a, b, rest, k) => links.push([a * 3, b * 3, rest, k]);
for (let i = 0; i < N; i++)
  for (let j = 0; j < W; j++) {
    for (let m = j + 1; m < W; m++) add(id(i, j), id(i, m), (m - j) * D, 1);
    if (i + 1 < N) {
      add(id(i, j), id(i + 1, j), D, 1);
      if (j + 1 < W) {
        add(id(i, j), id(i + 1, j + 1), D * Math.SQRT2, 0.7);
        add(id(i, j + 1), id(i + 1, j), D * Math.SQRT2, 0.7);
      }
    }
    if (i + 2 < N) add(id(i, j), id(i + 2, j), 2 * D, 0.1);
    if (i + 4 < N) add(id(i, j), id(i + 4, j), 4 * D, 0.02);
  }

const count = N * W;
const cell = 0.3;
const key = (x, y, z) => (Math.floor(x / cell) + 512) * 1048576 + (Math.floor(y / cell) + 512) * 1024 + Math.floor(z / cell) + 512;
let pairs = [];
function findPairs() {
  const grid = new Map();
  for (let a = 0; a < count; a++) {
    const k = key(P[a * 3], P[a * 3 + 1], P[a * 3 + 2]);
    if (!grid.has(k)) grid.set(k, []);
    grid.get(k).push(a);
  }
  pairs = [];
  for (let a = 0; a < count; a++)
    for (let dx = -1; dx < 2; dx++)
      for (let dy = -1; dy < 2; dy++)
        for (let dz = -1; dz < 2; dz++) {
          const near = grid.get(key(P[a * 3] + dx * cell, P[a * 3 + 1] + dy * cell, P[a * 3 + 2] + dz * cell));
          if (near) for (const b of near) if (b > a && Math.abs(Math.floor(a / W) - Math.floor(b / W)) > 3) pairs.push(a * 3, b * 3);
        }
}
function solve(a, b, rest, k, onlyPush) {
  const x = P[b] - P[a], y = P[b + 1] - P[a + 1], z = P[b + 2] - P[a + 2];
  const d = Math.sqrt(x * x + y * y + z * z) || 1e-6;
  if (onlyPush && d >= rest) return;
  const s = (0.5 * k * (d - rest)) / d;
  P[a] += x * s; P[a + 1] += y * s; P[a + 2] += z * s;
  P[b] -= x * s; P[b + 1] -= y * s; P[b + 2] -= z * s;
}

const start = Math.abs(P[(N - 1) * W * 3]);
const from = pts[0].slice(), to = pts[N - 1].slice();
const STEPS = +(process.argv[2] || 6500);
const GAP = +(process.argv[3] || 6.6); // how much belt the knot has swallowed when it is tight
const goal = ((N - 1) * D) / 2 - GAP / 2;
const saved = [];
const save = () => {
  const frame = [];
  for (let i = 0; i < N; i++) {
    const mid = [0, 0, 0];
    for (let j = 0; j < W; j++) for (let c = 0; c < 3; c++) mid[c] += P[id(i, j) * 3 + c] / W;
    const w = unit([0, 1, 2].map((c) => P[id(i, W - 1) * 3 + c] - P[id(i, 0) * 3 + c]));
    frame.push(...mid.map((v) => Math.round(v * 200)), ...w.map((v) => Math.round(v * 100)));
  }
  saved.push(frame);
};
for (let s = 0; s <= STEPS; s++) {
  const p = Math.min(1, s / (STEPS * 0.9));
  const e = 1 - (1 - p) ** 1.6;
  if (s % 3 === 0) findPairs();
  for (let a = 0; a < count * 3; a++) {
    const v = (P[a] - Q[a]) * 0.86;
    Q[a] = P[a];
    P[a] += Math.max(-0.04, Math.min(0.04, v));
  }
  for (let it = 0; it < 14; it++) {
    for (const l of links) solve(l[0], l[1], l[2], l[3], false);
    for (let q = 0; q < pairs.length; q += 2) solve(pairs[q], pairs[q + 1], HIT, 1, true);
    for (const [end, o, sign] of [[0, from, -1], [N - 1, to, 1]])
      for (let r = 0; r < 3; r++)
        for (let j = 0; j < W; j++) {
          const a = id(end - sign * r, j) * 3;
          P[a] = sign * (start + (goal - start) * e - r * D);
          P[a + 1] = o[1] * (1 - Math.min(1, e * 2)) + (j - (W - 1) / 2) * D;
          P[a + 2] = o[2] * (1 - Math.min(1, e * 2));
        }
  }
  const next = FIRST + (1 - FIRST) * (saved.length / (FRAMES - 1));
  if (saved.length < FRAMES - 1 ? e >= next : s === STEPS) save();
}
let worst = 0;
for (let i = 1; i < N; i++) worst = Math.max(worst, Math.hypot(...[0, 1, 2].map((c) => P[id(i, 2) * 3 + c] - P[id(i - 1, 2) * 3 + c])) / D);
fs.writeFileSync(new URL("../lib/stage/knot.json", import.meta.url), JSON.stringify({ n: N, pos: 200, dir: 100, frames: saved }));
console.log({ N, start: start.toFixed(2), goal: goal.toFixed(2), stretch: worst.toFixed(3), frames: saved.length });
