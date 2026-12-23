import * as THREE from "three";
import { Kit, C, rng, type Packed } from "./kit";
import { E, H, wire } from "./plan";
import { DESK, EASEL, SHOP } from "./shop";

export type Part = Packed & { at: number[] };
export type Town = Record<string, Part>;
/** Everything still goes into one mesh; everything that moves comes back as its own named part. */
export function buildTown(): Town {
  const k = new Kit(),
    parts: Town = {};
  const dyn = (name: string, fn: (q: Kit) => void, at = [0, 0, 0]) => {
    const q = new Kit();
    fn(q);
    parts[name] = { ...q.pack(), at };
  };
  // ---- ground
  const B = -14;
  const slab = (i: number, c: string) => {
    const [x, z] = E[i],
      y0 = i ? H[i - 1] : -1.2,
      h = H[i] - y0;
    if (!i) {
      for (const [a, b] of [
        [x, 9.6],
        [9.6, z],
      ]) {
        k.box(a - B, h, b - B, c, { x: (a + B) / 2, y: y0, z: (b + B) / 2, r: 0.12, grad: 0.3 });
        k.box(a - B + 0.16, 0.13, b - B + 0.16, C.lime, { x: (a + B) / 2, y: H[0] - 0.1, z: (b + B) / 2, r: 0.04, grad: 0 });
        k.box(a - B - 0.2, 0.03, b - B - 0.2, "#e8d3ae", { x: (a + B) / 2, y: H[0] + 0.012, z: (b + B) / 2, r: 0, grad: 0 });
      }
      return;
    }
    k.box(x - B, h, z - B, c, { x: (x + B) / 2, y: y0, z: (z + B) / 2, r: 0.12, grad: 0.3 });
    k.box(x - B + 0.16, 0.13, z - B + 0.16, C.lime, { x: (x + B) / 2, y: H[i] - 0.1, z: (z + B) / 2, r: 0.04, grad: 0 });
    k.box(x - B - 0.2, 0.03, z - B - 0.2, i % 2 ? "#e2c79b" : "#e8d3ae", { x: (x + B) / 2, y: H[i] + 0.012, z: (z + B) / 2, r: 0, grad: 0 });
  };
  [C.stone, "#ecd2ad", "#efc9a8", "#f1dcbc", "#edc6a2"].forEach((c, i) => slab(i, c));
  // The shore: a round corner square, a planted point at each end, steps to the water and loose rock.
  k.cyl(4.75, 4.85, 2.1, C.stone, { x: 9.6, y: -1.2, z: 9.6, seg: 64, grad: 0.3 });
  k.cyl(4.83, 4.83, 0.13, C.lime, { x: 9.6, y: H[0] - 0.1, z: 9.6, seg: 64, grad: 0 });
  k.cyl(4.7, 4.7, 0.03, "#e8d3ae", { x: 9.6, y: H[0] + 0.012, z: 9.6, seg: 64, grad: 0 });
  for (let i = 0; i < 4; i++) k.cyl(5.05 + i * 0.32, 5.05 + i * 0.32, 0.9, i % 2 ? C.sand : C.stone, { x: 9.6, y: -0.38 - i * 0.2, z: 9.6, seg: 64 });
  for (const [x, z, w, d] of [
    [-11.2, 14.6, 5.4, 4.4],
    [14.6, -11.2, 4.4, 5.4],
  ]) {
    k.box(w, 1.7, d, C.rock, { x, y: -1.2, z, r: 0.5, grad: 0.35 });
    k.box(w - 0.7, 0.12, d - 0.7, "#a9b07c", { x, y: 0.47, z, r: 0.05, grad: 0 });
  }
  {
    const r = rng(5);
    const rocks = (x: number, z: number, n: number, a: number, b: number) => {
      for (let i = 0; i < n; i++)
        k.at(x + (r() - 0.5) * a, -0.42 + r() * 0.16, z + (r() - 0.5) * b, r() * 3, () => {
          const s = 0.45 + r() * 0.75;
          k.box(s, s * 0.8, s * 0.9, r() > 0.5 ? C.rock : C.stone, { r: 0.14 });
        });
    };
    rocks(-13.9, 14.6, 9, 0.9, 5);
    rocks(-11.2, 17, 9, 5.4, 0.8);
    rocks(-8.3, 15.2, 6, 0.8, 3.4);
    rocks(17, -11.2, 9, 0.8, 5.4);
    rocks(15.2, -8.2, 6, 3.4, 0.8);
    rocks(-1.8, 13.5, 7, 4.6, 0.5);
    rocks(13.5, -6, 6, 0.5, 2.6);
  }
  for (const [x, z, s] of [
    [-12.6, 14.2, 1.5],
    [-10.2, 15.6, 1.2],
    [14.3, -12.6, 1.5],
    [15.6, -10.2, 1.2],
  ])
    k.tree(s, x, 0.55, z);
  for (const [x, z, h] of [
    [-11.6, 15.9, 2.6],
    [-9.4, 14, 2.1],
    [15.9, -11.7, 2.6],
    [14, -9.4, 2.1],
  ])
    k.cypress(h, x, 0.55, z);
  k.box(1.1, 0.07, 0.34, C.wood, { x: -11, y: 0.85, z: 14.2 });
  k.box(1.1, 0.34, 0.06, C.wood, { x: -11, y: 0.95, z: 14 });
  for (const s of [-0.4, 0.4]) k.box(0.07, 0.3, 0.3, C.dark, { x: -11 + s, y: 0.56, z: 14.2 });
  // paving joints
  for (let i = 0; i < 5; i++) {
    const [x, z] = E[i],
      y = H[i] + 0.03;
    for (let u = B; u < x - 0.3; u += 0.7) k.box(0.018, 0.012, 4.2, "#c9a87c", { x: u, y, z: z - 2.3, r: 0, grad: 0 });
    for (let u = B; u < z - 0.3; u += 0.7) k.box(4.2, 0.012, 0.018, "#c9a87c", { x: x - 2.3, y, z: u, r: 0, grad: 0 });
  }
  // retaining walls carry blind arches; the two seen faces are +z and +x
  const arcade = (i: number, skip: number[][]) => {
    const [x, z] = E[i],
      y = H[i - 1],
      h = H[i] - y;
    for (const side of [0, 1]) {
      const end = side ? z : x;
      for (let u = B + 1.2; u < end - 0.7; u += 1.32) {
        if (skip.some(([s, a, b]) => s === side && u > a && u < b)) continue;
        k.at(side ? x : u, y, side ? u : z, side ? Math.PI / 2 : 0, () => {
          k.pane(0, 0.72, h * 0.66, 0, 0.012, "#7b5a48");
          k.frame(0, 0.72, h * 0.66, 0, 0, C.lime, true, 0.08, 0.07);
        });
      }
    }
  };
  arcade(1, [[0, -0.6, 3]]);
  arcade(2, [[0, 1.4, 4]]);
  arcade(3, [[1, -3.6, -0.4]]);
  arcade(4, [[0, -9.6, -7]]);
  // balustrades on each lip
  const rail = (i: number, gaps: number[][]) => {
    const [x, z] = E[i],
      y = H[i] + 0.03;
    const run = (a: number, b: number, fx: number) => {
      const L = b - a;
      if (L < 0.5) return;
      const put = (w: number, h: number, d: number, c: string, u: number, yy: number) =>
        fx ? k.box(d, h, w, c, { x: x - 0.12, y: yy, z: u, r: 0.012 }) : k.box(w, h, d, c, { x: u, y: yy, z: z - 0.12, r: 0.012 });
      put(L, 0.06, 0.12, C.lime, (a + b) / 2, y + 0.3);
      for (let u = a + 0.1; u < b; u += 0.2) put(0.055, 0.3, 0.055, C.lime, u, y);
      for (let u = a; u <= b + 0.01; u += L / Math.max(1, Math.round(L / 2.2))) put(0.15, 0.46, 0.15, C.lime, u, y);
    };
    for (const fx of [0, 1]) {
      let a = B + 0.2;
      const end = (fx ? z : x) - 0.12;
      for (const [, g0, g1] of gaps.filter((g) => g[0] === fx)) {
        run(a, g0, fx);
        a = g1;
      }
      run(a, end, fx);
    }
  };
  rail(1, [[0, 0.3, 2.1]]);
  rail(2, [[0, 1.9, 3.5]]);
  rail(3, [[1, -2.8, -1.2]]);
  rail(4, [[0, -9.1, -7.5]]);
  // stairs between terraces
  k.at(1.2, H[0], 8.2 + 2.5, 0, () => k.stairs(1.5, H[1] - H[0], 2.5, C.lime, { wall: C.cream }));
  k.at(2.7, H[1], 3.8 + 2.6, 0, () => k.stairs(1.35, H[2] - H[1], 2.6, C.lime, { wall: C.blush }));
  k.at(-0.2 + 2.7, H[2], -2, Math.PI / 2, () => k.stairs(1.35, H[3] - H[2], 2.7, C.lime, { wall: C.cream }));
  k.at(-8.3, H[3], -5 + 2.8, 0, () => k.stairs(1.35, H[4] - H[3], 2.8, C.lime, { wall: C.cream }));

  // ---- Veto: a gatehouse astride the foot of the main stair
  k.at(1.2, H[0], 11.1, 0, () => {
    k.arch(3.7, 2.9, 0.9, [[0, 1.35, 1.95]], C.rose);
    k.box(3.9, 0.12, 1.06, C.lime, { y: 2.86 });
    k.frame(0, 1.35, 1.95, 0, 0.46, C.lime, true, 0.14, 0.1);
    for (const s of [-1, 1]) {
      k.box(1.05, 3.5, 1.3, C.rose, { x: s * 1.75, r: 0.05 });
      k.win(s * 1.75, 1.0, 0.65, { h: 0.6 });
      k.win(s * 1.75, 2.3, 0.65, { h: 0.5, w: 0.3 });
      k.box(1.2, 0.1, 1.45, C.lime, { x: s * 1.75, y: 3.45 });
      k.at(s * 1.75, 3.55, 0, 0, () => k.hip(1.1, 0.62, C.teal, { o: 0.08 }));
      k.cyl(0.012, 0.012, 0.6, C.brass, { x: s * 1.75, y: 4.1, seg: 5 });
    }
    k.at(1.75, 0, 0, Math.PI / 2, () => {
      k.win(0, 1.0, 0.53, { h: 0.6 });
      k.win(0, 2.3, 0.53, { h: 0.5, w: 0.3 });
    });
    for (let i = 0; i < 9; i++) k.box(0.2, 0.2, 0.12, C.lime, { x: -1.0 + i * 0.25, y: 2.96, z: 0.44, r: 0.02 });
    k.bloom(-1.12, 2.25, 0.5, 1.25);
    // the lantern the guard signals with
    k.box(0.05, 0.05, 0.3, C.dark, { y: 2.66, z: 0.58 });
    k.cyl(0.012, 0.012, 0.12, C.dark, { y: 2.56, z: 0.7, seg: 5 });
    k.cyl(0.02, 0.13, 0.09, C.dark, { y: 2.5, z: 0.7, seg: 6 });
    for (let i = 0; i < 6; i++)
      k.cyl(0.01, 0.01, 0.24, C.dark, { x: Math.cos(i * 1.047) * 0.115, y: 2.27, z: 0.7 + Math.sin(i * 1.047) * 0.115, seg: 4 });
    k.cyl(0.13, 0.1, 0.04, C.dark, { y: 2.24, z: 0.7, seg: 6 });
  });
  dyn(
    "gate",
    (q) => {
      for (let i = 0; i < 6; i++) q.box(0.045, 1.9, 0.045, C.dark, { x: -0.55 + i * 0.22, r: 0.01 });
      for (let i = 0; i < 6; i++) q.box(1.3, 0.045, 0.05, C.dark, { y: 0.15 + i * 0.32, r: 0.01 });
    },
    [1.2, H[0] + 0.03, 11.1],
  );

  // ---- TagAlong: a schoolroom with its front open to the light
  k.at(-7.6, H[0], 9.9, 0, () => {
    k.box(4.2, 0.1, 3, "#dcb98b", { r: 0.01 });
    k.box(4.2, 2.5, 0.16, C.lime, { z: -1.42 });
    k.box(0.16, 2.5, 3, C.ochre, { x: -2.02 });
    k.arch(
      4.2,
      2.5,
      0.16,
      [
        [-1.3, 1.1, 1.95],
        [0, 1.1, 1.95],
        [1.3, 1.1, 1.95],
      ],
      C.ochre,
      { z: 1.42 },
    );
    for (const x of [-1.3, 0, 1.3]) k.frame(x, 1.1, 1.95, 0, 1.5, C.lime, true, 0.08, 0.07);
    k.at(2.02, 0, 0, Math.PI / 2, () => {
      k.arch(
        3,
        2.5,
        0.16,
        [
          [-0.7, 1.05, 1.9],
          [0.7, 1.05, 1.9],
        ],
        C.ochre,
      );
      for (const x of [-0.7, 0.7]) k.frame(x, 1.05, 1.9, 0, 0.08, C.lime, true, 0.07, 0.06);
    });
    k.box(2.6, 1.2, 0.05, C.wood, { z: -1.31, y: 0.75 });
    k.box(2.44, 1.05, 0.05, C.deep, { z: -1.28, y: 0.82, grad: 0 });
    for (const x of [-1, 0, 1])
      for (const z of [0, 0.75]) {
        k.box(0.55, 0.05, 0.32, C.wood, { x, y: 0.42, z });
        k.box(0.05, 0.42, 0.28, C.dark, { x: x - 0.2, z });
        k.box(0.05, 0.42, 0.28, C.dark, { x: x + 0.2, z });
        if (!(x === 1 && z)) k.person(x, 0.2, z + 0.26, [C.teal, C.clay, C.pine, C.blue][(Math.abs(x * 2 + z * 4) % 4) | 0], 1.35);
      }
  });

  dyn(
    "schoolroof",
    (k) => {
      k.gable(4.2, 3, 0.95, C.clay, { y: 2.5, wall: C.ochre });
      k.box(0.7, 0.75, 0.7, C.lime, { y: 3.2 });
      k.at(0, 3.95, 0, 0, () => k.hip(0.7, 0.5, C.teal, { o: 0.07 }));
      k.at(0, 3.32, 0.352, 0, () => k.pane(0, 0.36, 0.5, 0, 0.01, C.dark));
      k.at(0.352, 3.32, 0, Math.PI / 2, () => k.pane(0, 0.36, 0.5, 0, 0.01, C.dark));
      k.ball(0.11, C.brass, { y: 3.55, z: 0.36 });
    },
    [-7.6, H[0], 9.9],
  );

  // ---- Stencil: a print shop with a saw-tooth roof, open to the quay
  k.at(SHOP[0], SHOP[1], SHOP[2], 0, () => {
    const wall = "#4a7391";
    k.box(3.5, 0.1, 1.9, "#dcb98b", { r: 0.01 });
    k.box(3.5, 2.85, 0.16, wall, { z: -0.87 });
    // lit from within after dark, so the shape cut in the stencil glows
    k.box(3.3, 1.9, 0.02, "#f2cf96", { z: -0.78, y: 0.1, r: 0, to: "glass", grad: 0 });
    for (const s of [-1, 1]) {
      k.box(0.16, 2.85, 1.9, wall, { x: s * 1.67 });
      k.box(0.34, 2.85, 0.2, wall, { x: s * 1.58, z: 0.87 });
      k.box(0.42, 0.14, 0.28, C.lime, { x: s * 1.58, z: 0.87 });
    }
    k.box(3.5, 0.98, 0.2, wall, { y: 1.9, z: 0.87 });
    k.box(2.86, 0.1, 0.28, C.lime, { y: 1.84, z: 0.87 });
    k.box(3.66, 0.12, 2.1, C.lime, { y: 2.84 });
    k.at(1.75, 0, 0, Math.PI / 2, () => k.win(0, 0.85, 0.005, { h: 0.85, w: 0.5, shut: C.clay }));
    k.at(-1.75, 0, 0, -Math.PI / 2, () => k.win(0, 0.85, 0.005, { h: 0.85, w: 0.5, shut: C.clay }));
    // shelves of paper and pots of ink inside
    for (const y of [0.75, 1.25]) {
      k.box(2.7, 0.05, 0.3, C.wood, { y, z: -0.6 });
      for (let i = 0; i < 8; i++)
        if ((i + (y > 1 ? 1 : 0)) % 3)
          k.cyl(0.08, 0.08, 0.19, [C.clay, C.blue, C.ochre, C.pine][i % 4], { x: -1.15 + i * 0.33, y: y + 0.05, z: -0.58, seg: 12 });
        else k.box(0.26, 0.12, 0.22, C.white, { x: -1.15 + i * 0.33, y: y + 0.05, z: -0.58, r: 0 });
    }
    // two teeth of roof, each with a tall north light
    for (const x of [-1.75, 0]) {
      const s = new THREE.Shape();
      s.moveTo(0, 0);
      s.lineTo(1.75, 0);
      s.lineTo(0, 0.78);
      s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: 1.84, bevelEnabled: false });
      g.translate(x, 2.95, -0.92);
      k.put(g, wall, { grad: 0 });
      k.slope(2.1, Math.hypot(1.75, 0.78) + 0.1, Math.atan2(0.78, 1.75), C.clay, { x: x - 0.02, y: 3.76, ry: Math.PI / 2 });
      k.box(0.03, 0.56, 1.6, "#cfe3df", { x: x - 0.015, y: 3.04, r: 0, to: "glass", grad: 0 });
      for (let i = 0; i < 4; i++) k.box(0.05, 0.6, 0.05, C.lime, { x: x - 0.02, y: 3.02, z: -0.78 + i * 0.52, r: 0 });
    }
    // the line the prints hang from
    for (const s of [-1, 1]) k.box(0.05, 0.05, 0.3, C.dark, { x: s * 1.66, y: 2.8, z: 1.06 });
    k.box(3.36, 0.018, 0.018, C.dark, { y: 2.81, z: 1.13, r: 0 });
    // the sloped table on the right, the easel on the left
    k.at(DESK.x, DESK.y, DESK.z, 0, () => {
      k.box(1.24, 1.36, 0.07, C.wood, { y: -Math.cos(DESK.tilt) * 0.68, z: -Math.sin(DESK.tilt) * 0.68 - 0.035, rx: DESK.tilt });
      for (const s of [-1, 1]) {
        k.box(0.08, 0.62, 0.08, C.dark, { x: s * 0.52, y: -DESK.y, z: 0.26 });
        k.box(0.08, 1.5, 0.08, C.dark, { x: s * 0.52, y: -DESK.y, z: -0.3 });
      }
    });
    k.at(EASEL.x, EASEL.y, EASEL.z, 0, () => {
      for (const s of [-1, 1]) k.box(0.07, 1.85, 0.06, C.dark, { x: s * 0.42, y: -EASEL.y, z: 0.22, rx: EASEL.tilt });
      k.box(0.06, 1.7, 0.06, C.dark, { y: -EASEL.y, z: -0.72, rx: 0.2 });
      k.box(1.16, 0.07, 0.14, C.wood, { y: -0.68, z: 0.17 });
    });
    // tins of ink on the ground
    k.cyl(0.13, 0.13, 0.24, C.clay, { x: 1.62, z: 1.6, seg: 16 });
    k.cyl(0.13, 0.13, 0.24, C.blue, { x: 1.7, z: 1.95, seg: 16 });
  });

  // ---- Forge: three beacon towers on one foundry; kilns stand along the quay
  k.at(10.4, H[0], 0, Math.PI / 2, () => {
    k.box(7.4, 1.7, 2.3, C.clay, { r: 0.06, z: 0 });
    k.box(7.6, 0.12, 2.5, C.lime, { y: 1.68 });
    for (let i = 0; i < 7; i++) {
      const x = -3 + i;
      k.pane(x, 0.6, 1.05, 0.12, 1.165, "#5b3a2c");
      k.frame(x, 0.6, 1.05, 0.12, 1.15, C.lime, true, 0.07, 0.08);
    }
    for (const x of [-2.4, 0, 2.4]) {
      k.cyl(0.52, 0.72, 2.6, "#cf7550", { x, y: 1.75, z: -0.15, seg: 28 });
      for (const y of [2.3, 3.1]) k.cyl(0.66 - y * 0.022, 0.67 - y * 0.02, 0.1, C.lime, { x, y, z: -0.15 });
      k.cyl(0.72, 0.6, 0.16, C.lime, { x, y: 4.32, z: -0.15 });
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        k.cyl(0.035, 0.035, 0.55, C.lime, { x: x + Math.cos(a) * 0.48, z: -0.15 + Math.sin(a) * 0.48, y: 4.46, seg: 6 });
      }
      k.cyl(0.62, 0.62, 0.08, C.lime, { x, y: 5.0, z: -0.15 });
      k.dome(0.56, C.teal, { x, y: 5.07, z: -0.15, sy: 0.85 });
      k.cyl(0.015, 0.015, 0.4, C.brass, { x, y: 5.5, z: -0.15, seg: 5 });
    }
  });
  for (let i = 0; i < 6; i++) {
    const z = 3.1 - i * 1.24;
    k.at(12.2, H[0], z, Math.PI / 2, () => {
      k.dome(0.36, C.lime, { sy: 1.1 });
      k.pane(0, 0.26, 0.3, 0, 0.35, "#3a2620");
      k.cyl(0.05, 0.06, 0.25, C.clay, { y: 0.34, seg: 8 });
    });
  }

  // ---- DeltaLedger: a reading room with columns
  k.at(-3.4, H[2], 1.3, 0, () => {
    k.box(4.4, 0.26, 3, C.lime);
    k.box(4, 0.1, 2, "#dcb98b", { y: 0.26, z: -0.35 });
    for (const [w, d, x, z] of [
      [4, 0.14, 0, -1.28],
      [4, 0.14, 0, 0.58],
      [0.14, 2, -1.93, -0.35],
      [0.14, 2, 1.93, -0.35],
    ])
      k.box(w, 2.1, d, C.blush, { x, z, y: 0.26 });
    for (let i = 0; i < 6; i++) {
      const x = -1.85 + i * 0.74;
      k.cyl(0.11, 0.135, 1.9, C.lime, { x, y: 0.36, z: 1.05, seg: 16 });
      k.box(0.34, 0.1, 0.34, C.lime, { x, y: 0.26, z: 1.05 });
      k.box(0.34, 0.12, 0.34, C.lime, { x, y: 2.24, z: 1.05 });
    }
    k.door(0, 0.655, { h: 1.35, w: 0.7, y: 0.26, c: C.pine });
    for (const x of [-1.35, 1.35]) k.win(x, 0.75, 0.655, { w: 0.42, h: 0.95 });
    k.at(2, 0.26, -0.35, Math.PI / 2, () => {
      k.win(-0.5, 0.5, 0, { w: 0.4, h: 0.95 });
      k.win(0.4, 0.5, 0, { w: 0.4, h: 0.95 });
    });
  });

  dyn(
    "archiveroof",
    (k) => {
      k.box(4.4, 0.24, 2.95, C.lime, { y: 2.36, z: -0.05 });
      k.at(0, 2.6, -0.05, Math.PI / 2, () => k.gable(2.95, 4.4, 0.85, C.clay, { wall: C.lime, o: 0.06 }));
      k.cyl(0.26, 0.26, 0.05, C.brass, { y: 2.92, z: 1.43, rx: Math.PI / 2 });
    },
    [-3.4, H[2], 1.3],
  );

  // ---- Deep Research: the observatory at the top, three small domes and one great one
  k.at(-7.8, H[4], -8, 0, () => {
    k.cyl(2.15, 2.25, 1.7, C.lime, { seg: 40 });
    k.cyl(2.3, 2.3, 0.14, C.cream, { y: 1.66, seg: 40 });
    for (let i = 0; i < 12; i++)
      k.at(0, 0, 0, (i * Math.PI) / 6 + 0.13, () => {
        k.pane(0, 0.5, 1.12, 0.14, 2.24, "#4a5a5c");
        k.frame(0, 0.5, 1.12, 0.14, 2.21, C.white, true, 0.06, 0.08);
      });
    k.cyl(1.75, 1.75, 0.35, C.lime, { y: 1.78, seg: 40 });
    k.dome(1.74, C.teal, { y: 2.12 });
    for (let i = 0; i < 16; i++)
      k.at(0, 2.12, 0, (i * Math.PI) / 8, () => {
        const t = new THREE.TorusGeometry(1.75, 0.016, 5, 20, Math.PI / 2);
        k.put(t, "#5ba39b", { grad: 0 });
      });
    k.ball(0.12, C.brass, { y: 3.92 });
  });
  [
    [-4.9 - 0.9, -6.1, 0.5],
    [-9.6, -5.9, -0.2],
    [-5.7, -9.7, 1.4],
  ].forEach(([x, z], i) => {
    k.at(x, H[4], z, 0, () => {
      k.cyl(0.68, 0.74, 1.0, C.cream, { seg: 24 });
      k.cyl(0.78, 0.78, 0.09, C.lime, { y: 0.98 });
      k.at(0, 0, 0, 0.7, () => k.door(0, 0.7, { h: 0.7, w: 0.32 }));
    });
    dyn(
      `scope${i}`,
      (q) => {
        q.dome(0.64, C.teal);
        q.cyl(0.13, 0.17, 1.15, C.brass, { rz: -0.85, x: 0.1, y: 0.25 });
      },
      [x, H[4] + 1.06, z],
    );
  });

  // ---- Meeting Intelligence: a round pavilion with one table
  k.at(1.8, H[2], -4.6, 0, () => {
    k.cyl(1.65, 1.75, 0.2, C.lime, { seg: 36 });
    for (let i = 0; i < 9; i++) {
      const a = (i * Math.PI * 2) / 9;
      k.cyl(0.085, 0.1, 1.65, C.white, { x: Math.cos(a) * 1.38, z: Math.sin(a) * 1.38, y: 0.2, seg: 12 });
    }
    k.cyl(1.6, 1.6, 0.2, C.lime, { y: 1.85, seg: 36 });
    k.dome(1.48, C.sage, { y: 2.04, sy: 0.72 });
    k.ball(0.09, C.brass, { y: 3.16 });
    k.cyl(0.62, 0.62, 0.06, C.wood, { y: 0.62 });
    k.cyl(0.09, 0.2, 0.42, C.dark, { y: 0.2 });
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      k.person(Math.cos(a) * 0.9, 0.2, Math.sin(a) * 0.9, [C.clay, C.teal, C.ochre][i % 3], 1.45);
    }
  });

  // ---- Chatify: two towers and the line between them
  for (const [z, c] of [
    [-8, C.blush],
    [-2.7, C.lime],
  ] as [number, string][])
    k.at(6.4, H[1], z, 0, () => {
      k.box(1.35, 3.3, 1.35, c, { r: 0.05 });
      k.win(0, 0.6, 0.675, { shut: C.teal });
      k.win(0, 1.6, 0.675, { shut: C.teal });
      k.at(0, 0, 0, Math.PI / 2, () => {
        k.door(0, 0.675, { c: C.teal });
        k.win(0, 1.6, 0.675, { shut: C.teal });
      });
      k.box(1.55, 0.12, 1.55, C.lime, { y: 3.28 });
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ])
        k.box(0.13, 0.8, 0.13, C.lime, { x: a * 0.56, z: b * 0.56, y: 3.4 });
      k.box(1.4, 0.1, 1.4, C.lime, { y: 4.18 });
      k.at(0, 4.27, 0, 0, () => k.hip(1.3, 0.75, C.clay));
    });
  k.put(new THREE.TubeGeometry(wire(), 30, 0.014, 5), C.dark, { grad: 0 });
  for (const i of [0, 1])
    dyn(`note${i}`, (q) => {
      q.box(0.07, 0.34, 0.5, i ? C.ochre : C.white, { y: -0.38, r: 0, grad: 0 });
      q.box(0.08, 0.035, 0.3, i ? C.dark : C.teal, { y: -0.18, r: 0, grad: 0 });
      q.box(0.08, 0.035, 0.2, i ? C.dark : C.teal, { y: -0.27, r: 0, grad: 0 });
    });

  // ---- a pair of workshops, with someone at each door
  k.at(-5.2, H[1], 5.7, 0, () => {
    for (const [x, c] of [
      [-1.55, C.sage],
      [1.55, C.lime],
    ] as [number, string][])
      k.at(x, 0, 0, 0, () => {
        k.arch(1.7, 1.75, 1.6, [[0, 1.1, 1.4]], c);
        k.frame(0, 1.1, 1.4, 0, 0.8, C.white, true, 0.07, 0.07);
        k.pane(0, 1.1, 1.4, 0, -0.7, "#5b4636");
        k.box(0.85, 0.42, 0.4, C.wood, { z: 0.15 });
        k.person(x < 0 ? 0.38 : -0.38, 0.02, 1.15, x < 0 ? C.clay : C.teal, 2.3);
        k.at(0, 1.75, 0, 0, () => k.gable(1.7, 1.6, 0.52, C.clay, { wall: c }));
        k.at(0.85, 0, 0, Math.PI / 2, () => k.win(0, 0.6, 0.01, { shut: C.pine }));
      });
  });
  // ---- Stock Picker: a market of three stalls on the corner square
  (
    [
      [8.6, 11.4, C.clay],
      [10.9, 11.0, C.teal],
      [11.2, 8.6, C.ochre],
    ] as [number, number, string][]
  ).forEach(([x, z, c], i) => {
    k.at(x, H[0], z, i === 2 ? Math.PI / 2 : 0, () => {
      for (const s of [-1, 1]) for (const d of [0, 0.85]) k.cyl(0.03, 0.03, d ? 1.05 : 1.42, C.dark, { x: s * 0.68, z: d - 0.35, seg: 6 });
      k.box(1.4, 0.5, 0.55, C.wood, { z: 0.1 });
      const r = rng(i + 3);
      for (let a = 0; a < 6; a++)
        for (let b = 0; b < 3; b++)
          k.ball(0.075, [C.clay, C.ochre, C.sage][(i + (a >> 1)) % 3], { x: -0.55 + a * 0.22, y: 0.55 + r() * 0.02, z: -0.06 + b * 0.16 });
      k.awning(1.6, 1.2, c, { y: 1.5, z: -0.45 });
      k.person(-0.2, 0, -0.42, C.pine, 1.5);
    });
  });
  dyn(
    "flag",
    (q) => {
      q.cyl(0.014, 0.014, 1.0, C.dark, { seg: 5 });
      const s = new THREE.Shape();
      s.moveTo(0, 0);
      s.lineTo(0.5, 0.14);
      s.lineTo(0, 0.3);
      s.closePath();
      q.put(new THREE.ShapeGeometry(s), C.pink, { y: 0.66, x: 0.02, grad: 0 });
    },
    [10.9, H[0] + 1.45, 10.7],
  );

  // ---- About: the house on the third terrace, with one tall arch
  k.at(-2.5, H[3], -2.7, 0, () => {
    // The door stands open on a study: shelves, a desk and a screen left on.
    k.box(2.7, 2.4, 1.6, C.lime, { z: -0.45, r: 0.06 });
    k.arch(2.7, 2.4, 0.2, [[0, 1.05, 1.77]], C.lime, { z: 1.15 });
    for (const s of [-1, 1]) k.box(0.7, 2.38, 0.9, C.lime, { x: s * 1.0, z: 0.72, r: 0.02 });
    k.box(1.4, 0.04, 0.9, C.wood, { z: 0.72, r: 0 });
    k.box(2.68, 0.06, 1.2, C.lime, { y: 2.35, z: 0.62, r: 0 });
    k.box(1.34, 2.3, 0.02, "#e9b777", { z: 0.36, r: 0, to: "glass", grad: 0 });
    for (let s = 0; s < 3; s++) {
      k.box(1.2, 0.035, 0.16, C.wood, { y: 0.92 + s * 0.3, z: 0.45, r: 0 });
      for (let i = 0; i < 9; i++)
        k.box(0.07, 0.17 + ((i * 7 + s * 3) % 4) * 0.02, 0.12, [C.clay, C.teal, C.ochre, C.pine, C.blue][(i + s * 2) % 5], {
          x: -0.4 + i * 0.1,
          y: 0.955 + s * 0.3,
          z: 0.46,
          r: 0,
          grad: 0,
        });
    }
    k.box(0.86, 0.05, 0.34, C.dark, { y: 0.48, z: 0.78 });
    for (const s of [-1, 1]) k.box(0.05, 0.48, 0.28, C.dark, { x: s * 0.38, z: 0.78 });
    k.box(0.34, 0.23, 0.02, C.deep, { y: 0.55, z: 0.72, r: 0.005 });
    k.box(0.3, 0.19, 0.01, "#bfe6dc", { y: 0.57, z: 0.735, r: 0, to: "glass", grad: 0 });
    k.box(0.34, 0.015, 0.2, C.deep, { y: 0.53, z: 0.84, r: 0 });
    k.frame(0, 1.05, 1.75, 0.02, 1.25, C.clay, true, 0.13, 0.12);
    k.at(1.35, 0, 0, Math.PI / 2, () => {
      k.win(-0.55, 0.75, 0.005, { h: 0.9, w: 0.42, shut: C.pine });
      k.win(0.55, 0.75, 0.005, { h: 0.9, w: 0.42, shut: C.pine });
    });
    k.parapet(2.7, 2.5, 2.4, C.lime, 0.22);
    k.box(1.3, 1.1, 1.2, C.blush, { x: -0.5, y: 2.4, z: -0.4 });
    k.win(-0.5, 2.7, 0.21, { shut: C.pine });
    k.at(-0.5, 3.5, -0.4, 0, () => k.hip(1.3, 0.55, C.clay));
    k.bloom(0.98, 1.95, 1.29, 1.9);
    // he studies in Arizona, so the garden has saguaros
    k.saguaro(1.75, 0, 1.15, 1.15, 0.6);
    k.saguaro(1.1, 0, 1.72, 0.8, -0.4);
    k.saguaro(0.75, 2.4, 0.55, 0.7, 0.9);
  });

  // ---- by the boats, a four-tower gate after Hyderabad's Charminar
  k.at(10.6, H[0], 5.7, 0, () => {
    const c = "#f3dcb0";
    for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2])
      k.at(0, 0, 0, a, () => {
        k.arch(1.9, 1.75, 0.2, [[0, 0.95, 1.45]], c, { z: 0.85 });
        k.frame(0, 0.95, 1.45, 0, 0.96, C.lime, true, 0.08, 0.06);
        for (let i = 0; i < 5; i++) {
          k.pane(-0.6 + i * 0.3, 0.17, 0.32, 1.98, 0.8, "#6b4a37");
          k.frame(-0.6 + i * 0.3, 0.17, 0.32, 1.98, 0.79, C.lime, true, 0.03, 0.03);
        }
      });
    k.box(2, 0.1, 2, C.lime, { y: 1.75 });
    k.box(1.6, 0.6, 1.6, c, { y: 1.85 });
    k.box(1.85, 0.08, 1.85, C.lime, { y: 2.42 });
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        k.at(a * 0.93, 0, b * 0.93, 0, () => {
          k.cyl(0.13, 0.19, 3.1, c, { seg: 14 });
          for (const y of [1.0, 1.8, 2.5, 3.05]) k.cyl(0.24, 0.17, 0.1, C.lime, { y, seg: 14 });
          k.cyl(0.1, 0.1, 0.3, c, { y: 3.12, seg: 12 });
          k.dome(0.16, C.lime, { y: 3.42, sy: 1.25 });
          k.cyl(0.01, 0.01, 0.22, C.brass, { y: 3.58, seg: 5 });
        });
  });

  // ---- filler houses, clear of the landmarks and stairs
  const houses: [number, number, number, number, number, number, string, string][] = [
    [0, -12, 11.2, 2.2, 2.2, 2.1, C.blush, "tile"],
    [0, -3.4, 10.6, 2, 2, 1.6, C.lime, "flat"],
    [0, 5, 10.9, 0, 0, 0, C.lime, "none"], // the print shop stands here
    [0, 11, -6.2, 2.2, 2.4, 2.6, C.lime, "tile"],
    [0, 11, -9.2, 2.1, 2.2, 1.8, C.ochre, "flat"],
    [0, 10.8, -12.2, 2.2, 2.4, 2.8, C.rose, "tile"],
    [1, -12.2, 6, 2.2, 2, 2.9, C.lime, "tile"],
    [1, -9.4, 5.8, 2, 2, 2.2, C.rose, "flat"],
    [1, -1.4, 6.2, 2.1, 2, 2.7, C.cream, "dome"],
    [1, 6.4, 6.0, 2.4, 2.3, 2.5, C.lime, "tile"],
    [1, 6.4, 2.3, 2, 2.2, 3.0, C.blush, "hip"],
    [1, 6.3, -11.3, 2.2, 2.4, 2.4, C.lime, "flat"],
    [1, 6.4, -0.2, 1.7, 1.6, 1.7, C.ochre, "flat"],
    [2, -12.4, 1.6, 2, 2, 2.2, C.ochre, "tile"],
    [2, -9.6, 1.5, 2.3, 2.2, 3.1, C.lime, "tile"],
    [2, -7, 1.7, 1.8, 1.9, 2.3, C.blush, "flat"],
    [2, 0.6, 1.9, 1.8, 1.8, 2.1, C.lime, "flat"],
    [2, 2, -8.2, 2.2, 2.2, 2.7, C.rose, "tile"],
    [2, 2, -11.6, 2.2, 2.4, 3.3, C.lime, "dome"],
    [3, -12.4, -2.7, 2.1, 2.1, 2.5, C.lime, "tile"],
    [3, -5.4, -2.8, 1.9, 1.9, 2.1, C.blush, "tile"],
    [3, -2.4, -6.6, 2.1, 2, 2.4, C.ochre, "flat"],
    [3, -2.3, -9.4, 2.2, 2.2, 3.2, C.lime, "tile"],
    [3, -2.5, -12.3, 2, 2, 2.2, C.blush, "flat"],
    [4, -12.4, -7, 1.9, 2, 1.9, C.blush, "tile"],
    [4, -12, -11.6, 2.2, 2.2, 2.6, C.lime, "flat"],
    [4, -6.3, -12.6, 2, 2, 2.2, C.rose, "tile"],
  ];
  houses.forEach(([t, x, z, w, d, h, c, roof], i) => w && k.at(x, H[t], z, 0, () => k.house(w, d, h, c, { roof, seed: i + 1 })));
  // ---- planting
  const r = rng(21);
  for (const [t, x, z, h] of [
    [4, -5.2, -7.6, 2.4],
    [4, -10.4, -5.7, 2.7],
    [4, -10.9, -6.0, 2.1],
    [4, -5.3, -5.6, 2.2],
    [3, -0.7, -4.9, 2.4],
    [3, -7, -1.3, 2.2],
    [3, -10.3, -1.6, 2.5],
    [3, -10.8, -2.2, 2],
    [2, 3.6, -6.4, 2.2],
    [2, 3.6, -2.6, 1.9],
    [2, -0.7, 3.1, 1.7],
    [2, -6, 3.0, 1.9],
    [1, 8, -6.7, 2.2],
    [1, 8, -4.1, 1.8],
    [1, 8, 4.4, 2.1],
    [1, 4.8, 7.4, 1.7],
    [1, -7.9, 7.3, 2.0],
    [1, 0, 7.4, 1.6],
    [0, -10.4, 11.9, 2.1],
    [0, -4.8, 12.1, 1.9],
    [0, 12.2, -4.6, 2.1],
    [0, 12.2, 5.2, 1.8],
    [0, -0.9, 12.4, 1.5],
    [0, 3.3, 12.4, 1.5],
  ])
    k.cypress(h, x, H[t], z);
  for (const [t, x, z, s] of [
    [0, 7.75, 9.1, 1.2],
    [0, -9.9, 12, 1.1],
    [1, 7.6, 7.3, 1.2],
    [2, 3.3, -9.9, 1.1],
    [2, 1.2, 3, 1.0],
    [2, -11, 2.9, 1.1],
    [3, -4.1, -1.3, 1.0],
    [3, -1, -7.9, 1.1],
    [0, 12.1, 7.2, 1.15],
    [0, 12, -7.7, 1.1],
    [1, 7.7, 0.7, 0.95],
  ])
    k.tree(s, x, H[t], z);
  for (let i = 0; i < 70; i++) {
    const t = Math.floor(r() * 5),
      s = r() > 0.5,
      [ex, ez] = E[t];
    const u = -13 + r() * ((s ? ez : ex) + 12);
    k.pot(s ? ex - 0.42 : u, H[t] + 0.02, s ? u : ez - 0.42, 0.8 + r() * 0.5);
  }
  for (let i = 0; i < 26; i++) {
    const t = Math.floor(r() * 4),
      s = r() > 0.5,
      [ex, ez] = E[t];
    const u = -12 + r() * ((s ? ez : ex) + 11);
    k.person(s ? ex - 0.8 : u, H[t] + 0.03, s ? u : ez - 0.8, [C.teal, C.clay, C.pine, C.ochre, C.blue][i % 5], 1.35);
  }
  for (const [x, z] of [
    [-11, 12.6],
    [-5.6, 12.6],
    [-2.2, 12.6],
    [8, 12.6],
    [12.6, 11.6],
    [12.6, 4],
    [12.6, -2.6],
    [12.6, -8.6],
  ])
    k.lamp(x, H[0], z);

  // ---- the pier and the lighthouse
  k.at(8.2, 0, 13, 0, () => {
    k.box(1.7, 0.16, 5.6, C.wood, { y: 0.62, z: 2.8 });
    for (let i = 0; i < 18; i++) k.box(1.72, 0.02, 0.02, C.dark, { y: 0.785, z: 0.3 + i * 0.3, r: 0 });
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) k.cyl(0.08, 0.08, 2, C.dark, { x: s * 0.72, y: -1.1, z: 0.6 + i * 1.2, seg: 8 });
  });
  k.at(8.2, 0, 20.4, 0, () => {
    for (let i = 0; i < 26; i++) {
      const a = i * 0.61,
        q = 1.5 + (i % 3) * 0.32;
      k.at(Math.cos(a) * q, -0.3 + (i % 4) * 0.05, Math.sin(a) * q, i, () => k.box(0.8, 0.6, 0.7, i % 2 ? C.rock : C.stone, { r: 0.12 }));
    }
    k.cyl(1.7, 1.85, 1.1, C.stone, { y: -0.3, seg: 30 });
    k.cyl(0.56, 0.86, 4.1, C.white, { y: 0.8, seg: 32 });
    for (const y of [1.9, 3.3]) {
      const q = 0.86 - ((y - 0.8) / 4.1) * 0.3;
      k.cyl(q - 0.036, q + 0.012, 0.62, C.clay, { y, seg: 32 });
    }
    k.at(0, 0, 0, 0.5, () => {
      k.at(0, 0.8, 0, 0, () => k.door(0, 0.85, { c: C.pine }));
      k.win(0, 2.75, 0.73, { w: 0.2, h: 0.34 });
    });
    k.cyl(0.82, 0.62, 0.14, C.lime, { y: 4.88 });
    for (let i = 0; i < 14; i++) {
      const a = (i * Math.PI) / 7;
      k.cyl(0.014, 0.014, 0.28, C.deep, { x: Math.cos(a) * 0.76, z: Math.sin(a) * 0.76, y: 5, seg: 4 });
    }
    k.put(new THREE.TorusGeometry(0.76, 0.016, 5, 40), C.deep, { y: 5.28, rx: Math.PI / 2, grad: 0 });
    k.cyl(0.36, 0.36, 0.62, "#ffe7b0", { y: 5.02, seg: 12, to: "glass", grad: 0 });
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      k.cyl(0.018, 0.018, 0.62, C.deep, { x: Math.cos(a) * 0.38, z: Math.sin(a) * 0.38, y: 5.02, seg: 4 });
    }
    k.dome(0.48, C.clay, { y: 5.63, sy: 0.9 });
    k.ball(0.06, C.brass, { y: 6.12 });
  });

  // ---- boats: one per job; the last is still on its way in
  const boat = (c: string, sail: string, L: number) => (q: Kit) => {
    q.hull(L, L * 0.34, 0.52, c);
    q.cyl(0.035, 0.05, L * 1.15, C.wood, { x: 0.1, y: 0.3, seg: 7 });
    const tri = (pts: number[][], col: string, belly: number) => {
      const g = new THREE.PlaneGeometry(1, 1, 8, 10),
        p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const u = p.getX(i) + 0.5,
          v = p.getY(i) + 0.5;
        const x = pts[0][0] + (pts[1][0] - pts[0][0]) * u * (1 - v),
          y = pts[0][1] + (pts[2][1] - pts[0][1]) * v;
        p.setXYZ(i, x + (pts[2][0] - pts[0][0]) * v, y, Math.sin(Math.PI * u) * Math.sin(Math.PI * Math.min(1, v * 0.9 + 0.1)) * belly);
      }
      g.computeVertexNormals();
      q.put(g, col, { grad: 0.08 });
    };
    tri(
      [
        [0.02, 0.75],
        [-L * 0.44, 0.75],
        [0.06, L * 1.18],
      ],
      sail,
      0.26,
    );
    tri(
      [
        [0.2, 0.7],
        [L * 0.44, 0.62],
        [0.16, L * 0.98],
      ],
      C.white,
      0.2,
    );
    q.box(0.7, 0.2, 0.46, C.wood, { x: -L * 0.2, y: 0.42 });
    q.person(-L * 0.33, 0.4, 0, C.pine, 1.3);
  };
  (
    [
      ["#2f6f74", C.white, 3.3],
      ["#4f7a55", "#f0d9a8", 2.7],
      ["#b5532f", C.white, 2.9],
      ["#e0a84e", "#ffe08a", 3.2],
    ] as [string, string, number][]
  ).forEach(([c, s, L], i) => dyn(`boat${i}`, boat(c, s, L)));
  for (const z of [6.9, 2.4, -2])
    k.at(13, 0, z, Math.PI / 2, () => {
      k.box(0.7, 0.12, 2.4, C.wood, { y: 0.55, z: 1.2 });
      for (const s of [-1, 1]) for (const d of [0.8, 2.1]) k.cyl(0.06, 0.06, 1.8, C.dark, { x: s * 0.3, y: -1, z: d, seg: 7 });
    });

  parts.town = { ...k.pack(), at: [0, 0, 0] };
  return parts;
}
