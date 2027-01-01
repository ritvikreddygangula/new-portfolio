import * as THREE from "three";
import { Kit, C, rng } from "./kit";
import { wire } from "./plan";
import { DESK, EASEL } from "./shop";

// The nine rooms of the warehouse. Each is drawn round its own middle, with its floor at y = 0 and its open side toward +z.
// Forge and Chatify are drawn facing +x and turned by the plan.

export type Moving = (name: string, fn: (q: Kit) => void, at?: number[]) => void;

export const DRAW: Record<string, (k: Kit, moving: Moving) => void> = {
  // A gate across the doorway. What is allowed goes through to the back of the room.
  veto(k, moving) {
    k.arch(3.7, 2.9, 0.9, [[0, 1.35, 1.95]], C.rose);
    k.box(3.9, 0.12, 1.06, C.lime, { y: 2.86 });
    k.frame(0, 1.35, 1.95, 0, 0.46, C.lime, true, 0.14, 0.1);
    for (const s of [-1, 1]) {
      k.box(1.05, 3.5, 1.3, C.rose, { x: s * 1.75, r: 0.05 });
      k.win(s * 1.75, 1.0, 0.65, { h: 0.6 });
      k.win(s * 1.75, 2.3, 0.65, { h: 0.5, w: 0.3 });
      k.box(1.2, 0.1, 1.45, C.lime, { x: s * 1.75, y: 3.45 });
      for (const t of [-0.4, 0, 0.4]) k.box(0.22, 0.2, 1.3, C.rose, { x: s * 1.75 + t, y: 3.55, r: 0.02 });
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
    moving("gate", (q) => {
      for (let i = 0; i < 6; i++) q.box(0.045, 1.9, 0.045, C.dark, { x: -0.55 + i * 0.22, r: 0.01 });
      for (let i = 0; i < 6; i++) q.box(1.3, 0.045, 0.05, C.dark, { y: 0.15 + i * 0.32, r: 0.01 });
    });
  },

  // A classroom facing its board.
  tagalong(k) {
    k.box(2.6, 1.2, 0.05, C.wood, { z: -1.31, y: 0.75 });
    k.box(2.44, 1.05, 0.05, C.deep, { z: -1.28, y: 0.82, grad: 0 });
    for (const x of [-1, 0, 1])
      for (const z of [0, 0.75]) {
        k.box(0.55, 0.05, 0.32, C.wood, { x, y: 0.42, z });
        k.box(0.05, 0.42, 0.28, C.dark, { x: x - 0.2, z });
        k.box(0.05, 0.42, 0.28, C.dark, { x: x + 0.2, z });
        if (!(x === 1 && z)) k.person(x, 0.2, z + 0.26, [C.teal, C.clay, C.pine, C.blue][(Math.abs(x * 2 + z * 4) % 4) | 0], 1.35);
      }
  },

  // A print room: a table, an easel and a line of prints.
  stencil(k) {
    // lit from within after dark, so the shape cut in the stencil glows
    k.box(3.3, 1.95, 0.02, "#f2cf96", { z: -0.78, y: 0.1, r: 0, to: "glass", grad: 0 });
    // shelves of paper and pots of ink inside
    for (const y of [0.75, 1.25]) {
      k.box(2.7, 0.05, 0.3, C.wood, { y, z: -0.6 });
      for (let i = 0; i < 8; i++)
        if ((i + (y > 1 ? 1 : 0)) % 3)
          k.cyl(0.08, 0.08, 0.19, [C.clay, C.blue, C.ochre, C.pine][i % 4], { x: -1.15 + i * 0.33, y: y + 0.05, z: -0.58, seg: 12 });
        else k.box(0.26, 0.12, 0.22, C.white, { x: -1.15 + i * 0.33, y: y + 0.05, z: -0.58, r: 0 });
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
  },

  // Three beacon towers on one foundry, with kilns along the front.
  forge(k) {
    k.at(0, 0, 0, Math.PI / 2, () => {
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
      }
    });
    for (let i = 0; i < 6; i++)
      k.at(1.8, 0, 3.1 - i * 1.24, Math.PI / 2, () => {
        k.dome(0.36, C.lime, { sy: 1.1 });
        k.pane(0, 0.26, 0.3, 0, 0.35, "#3a2620");
        k.cyl(0.05, 0.06, 0.25, C.clay, { y: 0.34, seg: 8 });
      });
  },

  // A reading room: two filings on a stand, and shelves of older ones behind.
  deltaledger(k) {
    k.box(3.3, 0.16, 1.5, C.lime, { z: -0.4 });
    k.box(3.0, 0.5, 0.7, C.wood, { y: 0.16, z: -0.62 });
    for (const s of [-1, 1]) {
      k.cyl(0.11, 0.135, 1.9, C.lime, { x: s * 1.9, y: 0.1, z: -0.4, seg: 16 });
      k.box(0.34, 0.1, 0.34, C.lime, { x: s * 1.9, z: -0.4 });
      k.box(0.34, 0.12, 0.34, C.lime, { x: s * 1.9, y: 2, z: -0.4 });
    }
    k.box(4.2, 0.16, 0.4, C.lime, { y: 2.12, z: -0.4 });
    const r = rng(9);
    for (let s = 0; s < 4; s++) {
      k.box(3.7, 0.05, 0.34, C.wood, { y: 0.35 + s * 0.48, z: -2.3 });
      for (let i = 0; i < 24; i++)
        k.box(0.11, 0.28 + r() * 0.1, 0.24, [C.clay, C.teal, C.ochre, C.pine, C.blue, C.cream][(i * 5 + s * 3) % 6], {
          x: -1.73 + i * 0.15,
          y: 0.4 + s * 0.48,
          z: -2.28,
          r: 0,
          grad: 0.05,
        });
    }
    for (const s of [-1, 1]) k.box(0.07, 2.1, 0.36, C.wood, { x: s * 1.88, z: -2.3 });
  },

  // The observatory stands on the open deck, one great dome and three small ones.
  "deep-research"(k, moving) {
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
    [
      [2, 1.9],
      [-1.8, 2.1],
      [2.1, -1.7],
    ].forEach(([x, z], i) => {
      k.at(x, 0, z, 0, () => {
        k.cyl(0.68, 0.74, 1.0, C.cream, { seg: 24 });
        k.cyl(0.78, 0.78, 0.09, C.lime, { y: 0.98 });
        k.at(0, 0, 0, 0.3, () => k.door(0, 0.7, { h: 0.7, w: 0.32 }));
      });
      moving(
        `scope${i}`,
        (q) => {
          q.dome(0.64, C.teal);
          q.cyl(0.13, 0.17, 1.15, C.brass, { rz: -0.85, x: 0.1, y: 0.25 });
        },
        [x, 1.06, z],
      );
    });
  },

  // One round table, everyone at it.
  "meeting-intelligence"(k) {
    k.cyl(1.5, 1.6, 0.2, C.lime, { seg: 36 });
    k.cyl(1.25, 1.25, 0.015, C.sage, { y: 0.2, seg: 36, grad: 0 });
    k.cyl(0.62, 0.62, 0.06, C.wood, { y: 0.62 });
    k.cyl(0.09, 0.2, 0.42, C.dark, { y: 0.2 });
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      k.person(Math.cos(a) * 0.9, 0.2, Math.sin(a) * 0.9, [C.clay, C.teal, C.ochre][i % 3], 1.45);
    }
  },

  // Two towers and the line between them.
  chatify(k, moving) {
    for (const [z, c] of [
      [-2.65, C.blush],
      [2.65, C.lime],
    ] as [number, string][])
      k.at(0, 0, z, 0, () => {
        k.box(1.35, 3.3, 1.35, c, { r: 0.05 });
        k.at(0, 0, 0, Math.PI / 2, () => {
          k.door(0, 0.675, { c: C.teal });
          k.win(0, 1.6, 0.675, { shut: C.teal });
        });
        k.box(1.55, 0.12, 1.55, C.lime, { y: 3.28 });
        for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(0.13, 0.8, 0.13, C.lime, { x: a * 0.56, z: b * 0.56, y: 3.4 });
        k.box(1.4, 0.1, 1.4, C.lime, { y: 4.18 });
        k.at(0, 4.27, 0, 0, () => k.hip(1.3, 0.75, C.clay));
      });
    k.put(new THREE.TubeGeometry(wire(), 30, 0.014, 5), C.dark, { grad: 0 });
    for (const i of [0, 1])
      moving(`note${i}`, (q) => {
        q.box(0.07, 0.34, 0.5, i ? C.ochre : C.white, { y: -0.38, r: 0, grad: 0 });
        q.box(0.08, 0.035, 0.3, i ? C.dark : C.teal, { y: -0.18, r: 0, grad: 0 });
        q.box(0.08, 0.035, 0.2, i ? C.dark : C.teal, { y: -0.27, r: 0, grad: 0 });
      });
  },

  // A market of three stalls.
  "stock-forecasting"(k, moving) {
    (
      [
        [-1.8, C.clay],
        [0, C.teal],
        [1.8, C.ochre],
      ] as [number, string][]
    ).forEach(([x, c], i) => {
      k.at(x, 0, 0, 0, () => {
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
    moving("flag", (q) => {
      q.cyl(0.014, 0.014, 1.0, C.dark, { seg: 5 });
      const s = new THREE.Shape();
      s.moveTo(0, 0);
      s.lineTo(0.5, 0.14);
      s.lineTo(0, 0.3);
      s.closePath();
      q.put(new THREE.ShapeGeometry(s), C.pink, { y: 0.66, x: 0.02, grad: 0 });
    });
  },
};
