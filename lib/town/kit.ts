import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const C: Record<string, string> = {
  lime: "#f6ead6",
  cream: "#f0dcbd",
  blush: "#e8b99c",
  rose: "#d98f78",
  clay: "#c5673f",
  brick: "#a84e30",
  ochre: "#e0a84e",
  sand: "#dcc39c",
  stone: "#cdb592",
  rock: "#b99a78",
  sage: "#94a684",
  leaf: "#5f7d4f",
  pine: "#2f5140",
  deep: "#223f35",
  teal: "#3f8a86",
  white: "#fffaf0",
  wood: "#8a5a3a",
  dark: "#4b3527",
  pink: "#d4587a",
  brass: "#d9a441",
  blue: "#4f7f9c",
};
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const V = new THREE.Vector3();
const hash = (x: number, y: number, z: number) => {
  const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return s - Math.floor(s);
};

type Buffers = { pos: Float32Array; nor: Int8Array; col: Uint8Array };
export type Packed = { solid?: Buffers; glass?: Buffers };
// Placement and shading options shared by every piece.
type O = {
  x?: number;
  y?: number;
  z?: number;
  rx?: number;
  ry?: number;
  rz?: number;
  grad?: number;
  to?: "solid" | "glass";
  top?: string;
  r?: number;
  seg?: number;
  sy?: number;
  s?: number;
};
type Ink = string | THREE.Color;

/** A small box of architectural parts: walls, arches, windows, tiled roofs, trees, boats. */
export class Kit {
  b: { solid: THREE.BufferGeometry[]; glass: THREE.BufferGeometry[] };
  m: THREE.Matrix4;
  r: () => number;
  constructor() {
    this.b = { solid: [], glass: [] };
    this.m = new THREE.Matrix4();
    this.r = rng(7);
  }
  at(x: number, y: number, z: number, ry: number, fn: (k: Kit) => void) {
    const p = this.m.clone();
    this.m.multiply(new THREE.Matrix4().makeRotationY(ry || 0).setPosition(x, y, z));
    fn(this);
    this.m.copy(p);
    return this;
  }
  /** Everything drawn inside is larger or smaller by `size`. */
  sized(size: number, fn: (k: Kit) => void) {
    const p = this.m.clone();
    this.m.multiply(new THREE.Matrix4().makeScale(size, size, size));
    fn(this);
    this.m.copy(p);
    return this;
  }
  /** A flat-topped block with round corners seen from above. */
  plate(w: number, d: number, round: number, h: number, c: Ink, o: O = {}) {
    const s = new THREE.Shape();
    const [a, b] = [w / 2, d / 2];
    const r = Math.min(round, a, b) - 0.001;
    s.moveTo(-a + r, -b);
    s.lineTo(a - r, -b);
    s.absarc(a - r, -b + r, r, -Math.PI / 2, 0, false);
    s.lineTo(a, b - r);
    s.absarc(a - r, b - r, r, 0, Math.PI / 2, false);
    s.lineTo(-a + r, b);
    s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(-a, -b + r);
    s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5, false);
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 18 });
    g.rotateX(-Math.PI / 2);
    return this.put(g, c, o);
  }
  // grad darkens and warms the foot of every piece, the way light pools at the top of a wall
  put(g: THREE.BufferGeometry, color: Ink, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, grad = 0.16, to = "solid", top }: O = {}) {
    g = g.index ? g.toNonIndexed() : g;
    for (const name of Object.keys(g.attributes)) if (name !== "position" && name !== "normal") g.deleteAttribute(name);
    g.computeBoundingBox();
    const { min, max } = g.boundingBox!;
    const n = g.attributes.position.count;
    const c = new THREE.Color(color),
      t = top ? new THREE.Color(top) : c,
      lo = c.clone().lerp(new THREE.Color("#7a4a35"), grad);
    const col = new Float32Array(n * 3),
      o = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const k = max.y > min.y ? (g.attributes.position.getY(i) - min.y) / (max.y - min.y) : 1;
      o.copy(lo).lerp(t, Math.min(1, k * 1.15));
      o.toArray(col, i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.applyMatrix4(
      new THREE.Matrix4().compose(
        new THREE.Vector3(x, y, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
        new THREE.Vector3(1, 1, 1),
      ),
    );
    g.applyMatrix4(this.m);
    this.b[to].push(g);
    return this;
  }
  box(w: number, h: number, d: number, c: Ink, o: O = {}) {
    const r = Math.min(o.r ?? (Math.min(w, h, d) > 0.3 ? 0.035 : 0), w / 2.1, h / 2.1, d / 2.1);
    const g = r > 0.012 && Math.min(w, h, d) > 0.11 ? new RoundedBoxGeometry(w, h, d, 1, r) : new THREE.BoxGeometry(w, h, d);
    g.translate(0, h / 2, 0);
    return this.put(g, c, o);
  }
  cyl(r1: number, r2: number, h: number, c: Ink, o: O = {}) {
    const g = new THREE.CylinderGeometry(r1, r2, h, o.seg || 24, 1, false, 0, Math.PI * 2);
    g.translate(0, h / 2, 0);
    return this.put(g, c, o);
  }
  dome(r: number, c: Ink, o: O = {}) {
    const g = new THREE.SphereGeometry(r, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
    if (o.sy) g.scale(1, o.sy, 1);
    return this.put(g, c, { grad: 0.22, ...o });
  }
  ball(r: number, c: Ink, o: O = {}) {
    return this.put(new THREE.SphereGeometry(r, r < 0.1 ? 8 : 16, r < 0.1 ? 6 : 12), c, o);
  }
  // a wall with arched openings: holes are [centre, width, height, base]
  arch(w: number, h: number, d: number, holes: number[][], c: Ink, o: O = {}) {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0);
    s.lineTo(w / 2, 0);
    s.lineTo(w / 2, h);
    s.lineTo(-w / 2, h);
    s.closePath();
    for (const [cx, hw, hh, base = 0.0] of holes) {
      const p = new THREE.Path(),
        r = hw / 2,
        b = Math.max(base, 0.001);
      p.moveTo(cx - r, b);
      p.lineTo(cx - r, hh - r);
      p.absarc(cx, hh - r, r, Math.PI, 0, true);
      p.lineTo(cx + r, b);
      p.closePath();
      s.holes.push(p);
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 14 });
    g.translate(0, 0, -d / 2);
    return this.put(g, c, o);
  }
  pane(cx: number, w: number, h: number, y: number, z: number, c = "#4a5a5c", arched = true) {
    const s = new THREE.Shape(),
      r = w / 2;
    s.moveTo(-r, 0);
    s.lineTo(r, 0);
    if (arched) {
      s.lineTo(r, h - r);
      s.absarc(0, h - r, r, 0, Math.PI, false);
    } else {
      s.lineTo(r, h);
      s.lineTo(-r, h);
    }
    s.closePath();
    return this.put(new THREE.ShapeGeometry(s, 10), c, { x: cx, y, z, to: "glass", grad: 0 });
  }
  frame(cx: number, w: number, h: number, y: number, z: number, c: Ink = C.white, arched = true, t = 0.05, d = 0.06) {
    const s = new THREE.Shape(),
      p = new THREE.Path();
    const go = (q: THREE.Path, r: number, hh: number, b: number) => {
      q.moveTo(-r, b);
      q.lineTo(r, b);
      if (arched) {
        q.lineTo(r, hh - r);
        q.absarc(0, hh - r, r, 0, Math.PI, false);
      } else {
        q.lineTo(r, hh);
        q.lineTo(-r, hh);
      }
      q.closePath();
    };
    go(s, w / 2 + t, h + t, 0);
    go(p, w / 2, h, 0.001);
    s.holes.push(p);
    return this.put(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 6 }), c, { x: cx, y, z: z - d * 0.3, grad: 0.05 });
  }
  win(
    cx: number,
    y: number,
    z: number,
    { w = 0.26, h = 0.46, arched = true, shut, c = C.white }: { w?: number; h?: number; arched?: boolean; shut?: string; c?: string } = {},
  ) {
    this.pane(cx, w, h, y, z + 0.012, undefined, arched);
    this.frame(cx, w, h, y, z, c, arched, 0.04, 0.07);
    this.box(w + 0.16, 0.045, 0.12, c, { x: cx, y: y - 0.045, z: z + 0.04, r: 0.01 });
    this.box(0.018, h * (arched ? 0.94 : 1), 0.02, c, { x: cx, y, z: z + 0.02, r: 0 });
    this.box(w, 0.018, 0.02, c, { x: cx, y: y + h * 0.52, z: z + 0.02, r: 0 });
    if (shut)
      for (const s of [-1, 1]) {
        this.box(w * 0.52, h * 0.92, 0.035, shut, { x: cx + s * (w * 0.79 + 0.03), y, z: z + 0.03, r: 0.008 });
        for (let i = 0; i < 5; i++)
          this.box(w * 0.4, 0.014, 0.05, shut, { x: cx + s * (w * 0.79 + 0.03), y: y + h * (0.12 + i * 0.16), z: z + 0.035, r: 0, grad: 0.35 });
      }
  }
  door(cx: number, z: number, { w = 0.42, h = 0.85, c = C.teal, y = 0 }: { w?: number; h?: number; c?: string; y?: number } = {}) {
    this.frame(cx, w, h, y, z, C.white, true, 0.07, 0.09);
    const s = new THREE.Shape(),
      r = w / 2;
    s.moveTo(-r, 0);
    s.lineTo(r, 0);
    s.lineTo(r, h - r);
    s.absarc(0, h - r, r, 0, Math.PI, false);
    s.closePath();
    this.put(new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false, curveSegments: 6 }), c, { x: cx, y, z, grad: 0.2 });
    this.box(0.012, h * 0.95, 0.02, C.dark, { x: cx, y, z: z + 0.025, r: 0 });
    this.ball(0.022, C.brass, { x: cx + 0.06, y: y + h * 0.45, z: z + 0.045 });
  }
  // barrel tiles laid down one slope; `run` along the slope, `w` across
  slope(w: number, run: number, pitch: number, c: string, { x = 0, y = 0, z = 0, ry = 0 }: O = {}) {
    const n = Math.max(3, Math.round(w / 0.135)),
      st = w / n;
    this.at(x, y, z, ry, () => {
      const base = new THREE.BoxGeometry(w, 0.05, run);
      base.translate(0, 0, run / 2);
      base.rotateX(pitch);
      this.put(base, C.brick, { grad: 0.2 });
      for (let i = 0; i < n; i++) {
        const g = new THREE.CylinderGeometry(st * 0.5, st * 0.56, run, 6, 1, true, -Math.PI / 2, Math.PI);
        g.rotateX(-Math.PI / 2);
        g.translate(-w / 2 + st * (i + 0.5), 0.02, run / 2);
        const p = g.attributes.position;
        for (let k = 0; k < p.count; k++) if (p.getY(k) < 0.02) p.setY(k, 0.02);
        g.rotateX(pitch);
        const v = hash(i, x + this.m.elements[12], z + this.m.elements[14]);
        this.put(g, new THREE.Color(c).lerp(new THREE.Color(v > 0.5 ? C.ochre : C.brick), Math.abs(v - 0.5) * 0.55), { grad: 0.12 });
      }
    });
  }
  gable(w: number, d: number, rise: number, c: string, { y = 0, o = 0.12, wall = C.lime }: { y?: number; o?: number; wall?: string } = {}) {
    const half = d / 2 + o,
      run = Math.hypot(half, rise * (half / (d / 2))),
      p = Math.atan2(rise, d / 2);
    const s = new THREE.Shape();
    s.moveTo(-d / 2, 0);
    s.lineTo(d / 2, 0);
    s.lineTo(0, rise);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: w - 0.04, bevelEnabled: false });
    g.translate(0, 0, -(w - 0.04) / 2);
    g.rotateY(Math.PI / 2);
    this.put(g, wall, { y, grad: 0 });
    this.slope(w + o * 1.4, run, p, c, { y: y + rise + 0.03 });
    this.slope(w + o * 1.4, run, p, c, { y: y + rise + 0.03, ry: Math.PI });
    const rg = new THREE.CylinderGeometry(0.06, 0.06, w + o * 1.5, 8);
    rg.rotateZ(Math.PI / 2);
    this.put(rg, c, { y: y + rise + 0.06 });
  }
  hip(w: number, rise: number, c: string, { y = 0, o = 0.12 }: { y?: number; o?: number } = {}) {
    const g = new THREE.ConeGeometry((w / 2 + o) * Math.SQRT2, rise, 4, 5);
    g.rotateY(Math.PI / 4);
    g.translate(0, rise / 2, 0);
    this.put(g, c, { y, grad: 0.05 });
    const n = Math.round((w + 2 * o) / 0.15);
    for (let f = 0; f < 4; f++)
      this.at(0, y, 0, (f * Math.PI) / 2, () => {
        const H = w / 2 + o;
        for (let i = 0; i < n; i++) {
          const u = -H + (i + 0.5) * ((2 * H) / n),
            len = 1 - Math.abs(u) / H;
          const a = new THREE.Vector3(u, 0.012, H),
            b = new THREE.Vector3(u, rise * len + 0.012, H * (1 - len));
          const L = a.distanceTo(b);
          if (L < 0.08) continue;
          const t = new THREE.CylinderGeometry(0.052, 0.056, L, 6, 1, true);
          t.translate(0, L / 2, 0);
          t.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()));
          const v = hash(i, f, w);
          this.put(t, new THREE.Color(c).lerp(new THREE.Color(v > 0.5 ? C.ochre : C.brick), Math.abs(v - 0.5) * 0.5), {
            x: a.x,
            y: a.y,
            z: a.z,
            grad: 0.1,
          });
        }
      });
  }
  parapet(w: number, d: number, y: number, c: Ink = C.lime, h = 0.16) {
    const t = 0.1;
    for (const s of [-1, 1]) {
      this.box(w + 0.08, h, t, c, { y, z: s * (d / 2 - t / 2 + 0.04), r: 0.02 });
      this.box(t, h, d, c, { y, x: s * (w / 2 - t / 2 + 0.04), r: 0.02 });
    }
  }
  // steps climb toward -z from the origin
  stairs(w: number, rise: number, run: number, c = C.sand, { n = Math.round(rise / 0.13), wall }: { n?: number; wall?: string } = {}) {
    for (let i = 0; i < n; i++) this.box(w, (rise * (i + 1)) / n, run / n + 0.01, c, { z: -run * ((i + 0.5) / n), r: 0.014, grad: 0.06 });
    if (wall)
      for (const s of [-1, 1]) {
        const g = new THREE.Shape();
        g.moveTo(0, 0);
        g.lineTo(run, 0);
        g.lineTo(run, rise + 0.3);
        g.lineTo(0, 0.3);
        g.closePath();
        const e = new THREE.ExtrudeGeometry(g, { depth: 0.12, bevelEnabled: false });
        e.rotateY(Math.PI / 2);
        this.put(e, wall, { x: s * (w / 2 + 0.06) - 0.06 });
      }
  }
  cypress(h = 1.8, x = 0, y = 0, z = 0) {
    const pts = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      pts.push(new THREE.Vector2(0.001 + h * 0.125 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.62)), 0.85), t * h));
    }
    const g = new THREE.LatheGeometry(pts, 12),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      V.fromBufferAttribute(p, i);
      const a = Math.atan2(V.z, V.x),
        k = 1 + 0.13 * Math.sin(a * 5 + V.y * 5) + 0.09 * Math.sin(a * 3 - V.y * 11);
      p.setXYZ(i, V.x * k, V.y, V.z * k);
    }
    g.computeVertexNormals();
    this.cyl(0.035, 0.05, 0.22, C.dark, { x, y, z, seg: 6 });
    this.put(g, C.deep, { x, y: y + 0.12, z, top: C.leaf, grad: 0.05 });
  }
  puff(r: number, c: Ink, top: string, o: O = {}) {
    const g = mergeVertices(new THREE.IcosahedronGeometry(r, r < 0.2 ? 1 : 3).deleteAttribute("normal").deleteAttribute("uv")),
      p = g.attributes.position,
      s = o.s || 1;
    for (let i = 0; i < p.count; i++) {
      V.fromBufferAttribute(p, i);
      const q = V.clone().multiplyScalar(4.2 / r / 1.6);
      const k = 1 + 0.12 * (Math.sin(q.x * 2.1 + s) * Math.sin(q.y * 2.3 + s * 2) + Math.sin(q.z * 2.7 + q.x));
      p.setXYZ(i, V.x * k, V.y * k * 0.82, V.z * k);
    }
    g.computeVertexNormals();
    this.put(g, c, { top, grad: 0.1, ...o });
  }
  tree(s = 1, x = 0, y = 0, z = 0) {
    const r = this.r;
    this.cyl(0.045 * s, 0.075 * s, 0.6 * s, C.dark, { x, y, z, seg: 7, rz: (r() - 0.5) * 0.25 });
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26 + r(),
        d = i ? 0.27 * s : 0;
      this.puff((0.34 - i * 0.02) * s, C.pine, i % 2 ? C.sage : "#8fa866", {
        x: x + Math.cos(a) * d,
        y: y + (0.78 + r() * 0.22 + (i ? 0 : 0.18)) * s,
        z: z + Math.sin(a) * d,
        s: r() * 9,
      });
    }
  }
  // Arizona's tall cactus, arms up.
  saguaro(x: number, y: number, z: number, s = 1, ry = 0) {
    this.at(x, y, z, ry, () => {
      const limb = (r: number, len: number, px: number, py: number) => {
        const g = new THREE.CapsuleGeometry(r, len, 6, 14),
          p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const a = Math.atan2(p.getZ(i), p.getX(i)),
            f = 1 + 0.09 * Math.cos(a * 7);
          p.setXYZ(i, p.getX(i) * f, p.getY(i), p.getZ(i) * f);
        }
        g.computeVertexNormals();
        g.translate(px, py + len / 2 + r, 0);
        this.put(g, "#4d7a57", { top: "#8bb07a", grad: 0.1 });
      };
      limb(0.12 * s, 1.15 * s, 0, 0);
      for (const [e, h, l] of [
        [1, 0.5, 0.42],
        [-1, 0.72, 0.3],
      ]) {
        limb(0.075 * s, l * s, e * 0.3 * s, h * s);
        this.cyl(0.07 * s, 0.07 * s, 0.26 * s, "#4d7a57", { x: e * 0.3 * s, y: (h + 0.07) * s, rz: (e * Math.PI) / 2, seg: 10 });
        this.ball(0.035 * s, C.pink, { x: e * 0.3 * s, y: (h + l + 0.17) * s });
      }
      this.ball(0.05 * s, "#fff3d8", { x: 0, y: 1.4 * s });
    });
  }
  bloom(x: number, y: number, z: number, s = 1, c = C.pink) {
    const r = this.r;
    // A climber: leaves flat against the wall, flowers thick at the top and thinning as they hang.
    for (let i = 0; i < 26; i++) {
      const fall = Math.pow(i / 25, 1.3),
        leaf = i % 3 === 0;
      this.puff((leaf ? 0.1 : 0.05 + r() * 0.035) * s * (1 - fall * 0.35), leaf ? C.leaf : c, leaf ? C.sage : "#ef8fa6", {
        x: x + (r() - 0.5) * (0.72 - fall * 0.45) * s,
        y: y + (0.28 - fall * 0.72) * s,
        z: z + (leaf ? -0.02 : 0.03 + r() * 0.03) * s,
        s: r() * 9,
      });
    }
  }
  pot(x: number, y: number, z: number, s = 1) {
    this.cyl(0.09 * s, 0.065 * s, 0.15 * s, C.clay, { x, y, z, seg: 12 });
    this.puff(0.13 * s, C.pine, C.sage, { x, y: y + 0.23 * s, z, s: x * 3 });
  }
  lamp(x: number, y: number, z: number) {
    this.cyl(0.018, 0.03, 0.72, C.deep, { x, y, z, seg: 6 });
    this.put(new THREE.SphereGeometry(0.06, 10, 8), "#ffe2a4", { x, y: y + 0.77, z, to: "glass", grad: 0 });
  }
  person(x: number, y: number, z: number, c = C.teal, s = 1) {
    // A coat with shoulders, two sleeves, a head and hair.
    const coat = new THREE.LatheGeometry(
      [
        [0.078, 0],
        [0.066, 0.1],
        [0.05, 0.17],
        [0.06, 0.225],
        [0.046, 0.262],
        [0.001, 0.275],
      ].map(([r, h]) => new THREE.Vector2(r * s, h * s)),
      12,
    );
    coat.scale(1, 1, 0.78);
    this.put(coat, c, { x, y, z });
    for (const e of [-1, 1])
      this.cyl(0.017 * s, 0.021 * s, 0.14 * s, c, { x: x + e * 0.082 * s, y: y + 0.1 * s, z: z + 0.012 * s, rz: e * 0.24, seg: 6 });
    this.ball(0.042 * s, "#a8714d", { x, y: y + 0.315 * s, z });
    this.ball(0.044 * s, "#3b2a22", { x, y: y + 0.328 * s, z: z - 0.01 * s });
  }
  awning(w: number, d: number, c: string, { x = 0, y = 0, z = 0 }: O = {}) {
    const n = Math.round(w / 0.14);
    for (let i = 0; i < n; i++) {
      const g = new THREE.BoxGeometry(w / n, 0.025, d);
      g.translate(0, 0, d / 2);
      g.rotateX(0.42);
      this.put(g, i % 2 ? C.white : c, { x: x - w / 2 + (w / n) * (i + 0.5), y, z, grad: 0.05 });
      const f = new THREE.CylinderGeometry(w / n / 2, w / n / 2, 0.02, 8, 1, false, 0, Math.PI);
      f.rotateX(Math.PI / 2);
      f.rotateZ(-Math.PI / 2);
      this.put(f, i % 2 ? C.white : c, { x: x - w / 2 + (w / n) * (i + 0.5), y: y - Math.sin(0.42) * d, z: z + Math.cos(0.42) * d, grad: 0 });
    }
  }
  // a small house. Its front faces +z; the +x side also gets windows because both faces are seen.
  house(w: number, d: number, h: number, c: string, { roof = "tile", seed = 1, shut }: { roof?: string; seed?: number; shut?: string } = {}) {
    const r = rng(seed * 977 + 13),
      sh = shut || [C.teal, C.sage, C.blue, C.pine, C.clay][Math.floor(r() * 5)];
    this.box(w, h, d, c, { r: 0.05 });
    this.box(w + 0.06, 0.12, d + 0.06, C.stone, { r: 0.02 });
    const face = (span: number, off: number, side: boolean) =>
      this.at(0, 0, 0, side ? Math.PI / 2 : 0, () => {
        const n = Math.max(1, Math.round(span / 0.78)),
          fl = Math.max(1, Math.floor((h - 0.25) / 0.95));
        const dr = side ? -1 : Math.floor(r() * n);
        for (let f = 0; f < fl; f++)
          for (let i = 0; i < n; i++) {
            const x = -span / 2 + (span / n) * (i + 0.5),
              y = 0.32 + f * 0.95;
            if (!f && i === dr) this.door(x, off, { c: sh, h: 0.78, w: 0.36 });
            else if (r() > 0.14) {
              this.win(x, y, off, { shut: r() > 0.3 ? sh : undefined, arched: r() > 0.4 });
              if (f && r() > 0.72) {
                this.box(0.62, 0.05, 0.24, C.lime, { x, y: y - 0.12, z: off + 0.12, r: 0.01 });
                for (let k = 0; k < 7; k++) this.cyl(0.009, 0.009, 0.22, C.deep, { x: x - 0.29 + k * 0.097, y: y - 0.08, z: off + 0.23, seg: 4 });
                this.box(0.62, 0.02, 0.025, C.deep, { x, y: y + 0.13, z: off + 0.23, r: 0 });
                this.pot(x - 0.18, y - 0.07, off + 0.14, 0.62);
              }
            }
          }
      });
    face(w, d / 2, false);
    face(d, w / 2, true);
    if (roof === "tile") this.gable(w, d, d * 0.3, C.clay, { y: h, wall: c });
    else if (roof === "hip") this.hip(Math.max(w, d), 0.6, C.clay, { y: h });
    else {
      this.parapet(w, d, h, c);
      this.box(w - 0.16, 0.02, d - 0.16, C.sand, { y: h, r: 0 });
      if (roof === "dome") {
        this.cyl(w * 0.33, w * 0.33, 0.22, c, { y: h });
        this.dome(w * 0.34, C.teal, { y: h + 0.2 });
      } else if (r() > 0.4) {
        // A roof terrace: a vine frame, a bench and pots.
        for (const a of [-1, 1])
          for (const b of [-1, 1]) this.box(0.05, 0.62, 0.05, C.wood, { x: -w * 0.14 + a * 0.42, y: h, z: -d * 0.12 + b * 0.34 });
        for (let i = 0; i < 6; i++) this.box(0.04, 0.035, 0.92, C.wood, { x: -w * 0.14 - 0.45 + i * 0.18, y: h + 0.62, z: -d * 0.12 });
        for (let i = 0; i < 5; i++)
          this.puff(0.13, C.pine, C.sage, { x: -w * 0.14 - 0.4 + i * 0.2, y: h + 0.7, z: -d * 0.12 - 0.2 + (i % 2) * 0.3, s: i * 3 });
        this.box(0.5, 0.05, 0.2, C.clay, { x: -w * 0.14, y: h + 0.18, z: -d * 0.12 });
        this.pot(w * 0.28, h, d * 0.25, 0.9);
        this.pot(w * 0.14, h, d * 0.3, 0.7);
      }
    }
    if (r() > 0.62) this.bloom(w * 0.42, h * 0.72, d / 2 + 0.03, 0.95);
  }
  hull(L: number, W: number, H: number, c: string) {
    const n = 18,
      m = 9,
      pos: number[] = [],
      idx: number[] = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        x = (t - 0.5) * L,
        wd = W * Math.pow(Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.92)), 0.62),
        sh = H * (0.82 + 0.55 * Math.pow(Math.abs(t - 0.42) * 1.6, 2));
      for (let j = 0; j <= m; j++) {
        const a = (j / m) * Math.PI;
        pos.push(x, sh - Math.pow(Math.sin(a), 0.7) * (sh + H * 0.25), (Math.cos(a) * wd) / 2);
      }
    }
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const a = i * (m + 1) + j,
          b = a + m + 1;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    this.put(g, c, { grad: 0.25 });
    // Close the stern, lay the deck to the same outline, and run a pale rail round the edge.
    const at = (i: number, j: number) => new THREE.Vector3().fromArray(pos, (i * (m + 1) + j) * 3);
    const stern: number[] = [];
    for (let j = 1; j < m; j++) for (const q of [at(0, 0), at(0, j + 1), at(0, j)]) stern.push(q.x, q.y, q.z);
    const deck: number[] = [];
    const inset = (i: number, j: number) =>
      at(i, j)
        .multiply(new THREE.Vector3(1, 1, 0.94))
        .setY(H * 0.72);
    for (let i = 0; i < n; i++)
      for (const q of [inset(i, 0), inset(i + 1, 0), inset(i, m), inset(i, m), inset(i + 1, 0), inset(i + 1, m)]) deck.push(q.x, q.y, q.z);
    for (const [list, ink] of [
      [stern, c],
      [deck, "#d9b98a"],
    ] as const) {
      const f = new THREE.BufferGeometry();
      f.setAttribute("position", new THREE.Float32BufferAttribute(list, 3));
      f.computeVertexNormals();
      this.put(f, ink, { grad: 0 });
    }
    for (const j of [0, m]) {
      const edge = new THREE.CatmullRomCurve3(Array.from({ length: n + 1 }, (_, i) => at(i, j)));
      this.put(new THREE.TubeGeometry(edge, 30, 0.032, 6), C.white, { grad: 0 });
    }
  }
  // One flat, compact buffer per material, ready to hand from the worker to the page.
  pack(): Packed {
    const out: Packed = {};
    for (const key of ["solid", "glass"] as const) {
      const list = this.b[key];
      if (!list.length) continue;
      const n = list.reduce((a, g) => a + g.attributes.position.count, 0);
      const pos = new Float32Array(n * 3),
        nor = new Int8Array(n * 4),
        col = new Uint8Array(n * 4);
      let o = 0;
      for (const g of list) {
        const p = g.attributes.position,
          q = g.attributes.normal,
          c = g.attributes.color;
        pos.set(p.array as Float32Array, o * 3);
        for (let i = 0; i < p.count; i++) {
          nor[(o + i) * 4] = q.getX(i) * 127;
          nor[(o + i) * 4 + 1] = q.getY(i) * 127;
          nor[(o + i) * 4 + 2] = q.getZ(i) * 127;
          col[(o + i) * 4] = c.getX(i) * 255;
          col[(o + i) * 4 + 1] = c.getY(i) * 255;
          col[(o + i) * 4 + 2] = c.getZ(i) * 255;
          col[(o + i) * 4 + 3] = 255;
        }
        o += p.count;
      }
      out[key] = { pos, nor, col };
    }
    return out;
  }
}
