import baked from "./knot.json";
import type { Path } from "./belt";

const { n, pos, dir, frames } = baked as { n: number; pos: number; dir: number; frames: number[][] };

/** The simulated knot at a tightness from 0 (loose) to 1 (jammed). */
export function knotPath(tight: number): Path {
  const f = Math.max(0, Math.min(1, tight)) * (frames.length - 1);
  const a = Math.min(frames.length - 2, Math.floor(f));
  const t = f - a;
  const A = frames[a], B = frames[a + 1];
  const get = (i: number, c: number) => {
    const k = Math.max(0, Math.min(n - 1, i)) * 6 + c;
    return A[k] * (1 - t) + B[k] * t;
  };
  return (i, count, o) => {
    const x = (i / (count - 1)) * (n - 1);
    const j = Math.floor(x), u = x - j, u2 = u * u, u3 = u2 * u;
    // Uniform cubic B-spline: smooths what is left of the particle grid.
    const w0 = (1 - 3 * u + 3 * u2 - u3) / 6, w1 = (4 - 6 * u2 + 3 * u3) / 6, w2 = (1 + 3 * u + 3 * u2 - 3 * u3) / 6, w3 = u3 / 6;
    for (let c = 0; c < 6; c++) o[c] = (get(j - 1, c) * w0 + get(j, c) * w1 + get(j + 1, c) * w2 + get(j + 2, c) * w3) / (c < 3 ? pos : dir);
  };
}
export const knotSamples = n;
