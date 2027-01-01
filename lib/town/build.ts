import * as THREE from "three";
import { Kit, C, rng, type Packed } from "./kit";
import { BERTHS, ISLES, LAND } from "./plan";
import { drawWarehouse } from "./warehouse";

type Part = Packed & { at: number[] };
export type Town = Record<string, Part>;
type Isle = keyof typeof ISLES;

/** Everything still goes into one mesh; everything that moves comes back as its own named part. */
export function buildTown(): Town {
  const k = new Kit(),
    parts: Town = {};
  const dyn = (name: string, fn: (q: Kit) => void, at = [0, 0, 0]) => {
    const q = new Kit();
    fn(q);
    parts[name] = { ...q.pack(), at };
  };

  // ---- ground: a stone quay with a pale lip and sandy paving, and loose rock where it meets the water
  const ground = (name: Isle, top: string) => {
    const [x, z, a, b, round] = ISLES[name];
    k.plate(a * 2, b * 2, round, LAND + 1.2, C.stone, { x, y: -1.2, z, grad: 0.3 });
    k.plate(a * 2 + 0.16, b * 2 + 0.16, round + 0.08, 0.13, C.lime, { x, y: LAND - 0.1, z, grad: 0 });
    k.plate(a * 2 - 0.3, b * 2 - 0.3, round - 0.15, 0.03, top, { x, y: LAND + 0.012, z, grad: 0 });
  };
  const sand = "#e8d3ae";
  const grass = "#a9b07c";
  ground("projects", sand);
  ground("dock", sand);
  ground("about", grass);
  const r = rng(5);
  const rocks = (x: number, z: number, n: number, a: number, b: number) => {
    for (let i = 0; i < n; i++)
      k.at(x + (r() - 0.5) * a, -0.42 + r() * 0.16, z + (r() - 0.5) * b, r() * 3, () => {
        const s = 0.45 + r() * 0.75;
        k.box(s, s * 0.8, s * 0.9, r() > 0.5 ? C.rock : C.stone, { r: 0.14 });
      });
  };
  rocks(-11.9, 6.6, 9, 2.2, 2.2);
  rocks(12.1, 6.9, 8, 1.8, 2);
  rocks(-2.5, 8.8, 7, 5, 0.5);
  rocks(12.6, -3, 7, 0.5, 5);
  rocks(16.7, 15.5, 7, 0.6, 4);
  rocks(18.5, 18.1, 6, 2.6, 0.6);
  rocks(10, -11, 9, 4, 1.2);
  rocks(17.7, -13, 8, 1, 4);

  // ---- Projects: the warehouse and its quay
  k.at(0, LAND, 0, 0, () => {
    // paving joints along the quay
    for (let x = -11; x <= 11; x += 0.7) k.box(0.018, 0.012, 4.2, "#c9a87c", { x, y: 0.035, z: 5.9, r: 0, grad: 0 });
    for (let z = 4.2; z <= 8; z += 0.7) k.box(21, 0.012, 0.018, "#c9a87c", { y: 0.035, z, r: 0, grad: 0 });
  });
  drawWarehouse(k, (name, fn, at) => dyn(name, fn, at));
  const crate = (x: number, z: number, s: number, ry: number, y = LAND) =>
    k.at(x, y, z, ry, () => {
      k.box(s, s, s, C.wood, { r: 0.02 });
      for (const a of [-1, 1]) for (const b of [0.02, s - 0.12]) k.box(s + 0.05, 0.1, 0.06, "#b07a4e", { y: b, z: (a * s) / 2, r: 0.01 });
      for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(0.1, s, 0.06, "#b07a4e", { x: (a * (s - 0.1)) / 2, z: (b * s) / 2, r: 0.01 });
    });
  crate(-10.5, 4.6, 0.95, 0.2);
  crate(-10.7, 3.5, 0.8, -0.3);
  crate(-10.5, 4.5, 0.65, 0.5, LAND + 0.95);
  crate(10.6, 4.9, 0.95, -0.25);
  crate(10.9, 3.7, 0.75, 0.3);
  crate(9.7, 5.9, 0.6, 0.6);
  for (const [x, z] of [
    [3.6, 7.4],
    [4.3, 7.7],
    [-3.3, 7.5],
  ])
    k.at(x, LAND, z, 0, () => {
      k.cyl(0.26, 0.26, 0.62, "#9b6a44", { seg: 18 });
      for (const y of [0.1, 0.44]) k.cyl(0.275, 0.275, 0.06, C.dark, { y, seg: 18 });
    });
  // the crane at the corner of the quay, with a crate on its hook
  k.at(11, LAND, 0.4, 0.5, () => {
    k.cyl(0.42, 0.5, 0.3, C.lime, { seg: 20 });
    k.cyl(0.13, 0.17, 4.6, C.teal, { y: 0.3, seg: 12 });
    k.box(0.16, 0.18, 3.6, C.teal, { y: 4.8, z: 1.1 });
    k.box(0.1, 0.1, 2.7, C.teal, { y: 4, z: 0.95, rx: -0.62 });
    k.box(0.4, 0.4, 0.5, C.clay, { y: 4.66, z: -0.65 });
    k.box(0.02, 1.7, 0.02, C.dark, { y: 3.1, z: 2.7, r: 0 });
    k.box(0.7, 0.6, 0.7, C.wood, { y: 2.5, z: 2.7 });
  });
  for (const [x, z, h] of [
    [-10.9, 0.6, 2.9],
    [-10.9, -1.6, 2.5],
    [10.7, -2.4, 2.7],
    [10.8, -4.2, 2.3],
    [-9, 7, 1.8],
    [10.3, 7, 1.8],
  ])
    k.cypress(h, x, LAND, z);
  for (const [x, z, s] of [
    [-10.7, -3.6, 1.35],
    [-10.6, 2.1, 1.1],
    [10.9, 2.2, 1],
    [-10.6, 6.3, 1.1],
  ])
    k.tree(s, x, LAND, z);
  for (const x of [-9.4, -3.15, 3.15, 9.4]) k.pot(x, LAND + 0.02, 3.75, 1.5);
  [-8.3, -2.4, 1.6, 5.2, 7.7].forEach((x, i) => k.person(x, LAND + 0.03, 6.2 + (i % 2) * 0.7, [C.teal, C.clay, C.pine, C.ochre, C.blue][i], 1.9));
  for (const x of [-7.4, -2.2, 2.6, 7.4]) k.lamp(x, LAND, 8.05);

  // ---- Experience: the dock. The four-tower gate is after Hyderabad's Charminar.
  k.at(19.4, LAND, 9.4, 0, () => {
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
  k.at(19.2, LAND, 15, 0, () => {
    // the harbour office
    k.house(2.4, 2.4, 2, C.lime, { roof: "hip", seed: 4, shut: C.teal });
  });
  for (const [, z] of BERTHS)
    k.at(ISLES.dock[0] + ISLES.dock[2], 0, z + 1.2, Math.PI / 2, () => {
      k.box(0.8, 0.12, 2.3, C.wood, { y: 0.72, z: 0.95 });
      for (let i = 0; i < 7; i++) k.box(0.81, 0.02, 0.02, C.dark, { y: 0.845, z: 0.05 + i * 0.3, r: 0 });
      for (const s of [-1, 1]) for (const d of [0.7, 1.95]) k.cyl(0.07, 0.07, 2.15, C.dark, { x: s * 0.36, y: -1, z: d, seg: 7 });
    });
  crate(21.9, 13.4, 0.6, 0.2);
  crate(21.7, 9.9, 0.55, -0.4);
  for (const [x, z, h] of [
    [17.6, 12.2, 2.3],
    [17.7, 7.4, 1.9],
  ])
    k.cypress(h, x, LAND, z);
  k.tree(1.05, 18, LAND, 17);
  for (const z of [6.7, 10.9, 15, 17.4]) k.lamp(22.7, LAND, z);
  k.person(21.9, LAND + 0.03, 11.6, C.clay, 1.9);
  k.person(21.6, LAND + 0.03, 16.3, C.pine, 1.9);

  // ---- About: a house with one tall arch, in its own garden
  const [hx, hz] = ISLES.about;
  for (let i = 0; i < 5; i++)
    k.cyl(0.3, 0.3, 0.05, C.stone, { x: hx + Math.sin(i * 1.3) * 0.16, y: LAND + 0.02, z: hz + 1.85 + i * 0.66, seg: 14, grad: 0 });
  k.at(hx, LAND, hz, 0, () =>
    k.sized(1.15, () => {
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
    }),
  );
  k.saguaro(hx - 2.5, LAND, hz + 2, 1.25, 1.2);
  for (const [x, z, s] of [
    [-3.1, -0.9, 1.5],
    [3, -1.9, 1.3],
    [3.2, 2.1, 1],
  ])
    k.tree(s, hx + x, LAND, hz + z);
  for (const [x, z, h] of [
    [-2.3, -2.7, 2.9],
    [2, -2.9, 2.5],
    [-3.5, 1.1, 2],
  ])
    k.cypress(h, hx + x, LAND, hz + z);
  k.at(hx + 2.4, LAND, hz + 2.9, -0.5, () => {
    k.box(1.1, 0.07, 0.34, C.wood, { y: 0.3 });
    k.box(1.1, 0.34, 0.06, C.wood, { y: 0.4, z: -0.2 });
    for (const s of [-0.4, 0.4]) k.box(0.07, 0.3, 0.3, C.dark, { x: s });
  });
  k.lamp(hx - 1, LAND, hz + 3.5);

  // ---- Contact: the lighthouse on its rock
  k.at(ISLES.contact[0], 0, ISLES.contact[1], 0, () => {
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

  parts.town = { ...k.pack(), at: [0, 0, 0] };
  return parts;
}
