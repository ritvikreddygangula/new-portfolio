import { Kit, C } from "./kit";
import { HOUSE, ROOMS } from "./plan";
import { DRAW, type Moving } from "./rooms";

const WALL = "#c9785a";
const PAPER: Record<string, string> = {
  veto: "#d9b08e",
  stencil: "#9dbcc4",
  forge: "#b9694a",
  tagalong: C.ochre,
  deltaledger: C.blush,
  "meeting-intelligence": C.sage,
  chatify: "#b5cdbf",
  "stock-forecasting": C.cream,
};

/** One warehouse for every project: three floors of three rooms, open at the front so all nine can be seen at work. */
export function drawWarehouse(k: Kit, moving: Moving) {
  const { wide, room, front, back, floors, top } = HOUSE;
  const deep = front - back;
  const mid = (front + back) / 2;
  const base = floors[0];
  const edge = wide / 2;
  const tall = top - base;

  // ---- shell: back, two ends, the walls between rooms, and the floors
  k.box(wide, tall, 0.3, WALL, { y: base, z: back, r: 0.03 });
  for (const s of [-1, 1]) {
    k.box(0.34, tall, deep, WALL, { x: s * edge, y: base, z: mid, r: 0.03 });
    k.box(0.26, floors[2] - base, deep - 0.3, C.cream, { x: (s * room) / 2, y: base, z: mid, r: 0.02 });
    k.box(0.3, top - floors[2], deep, WALL, { x: (s * room) / 2, y: floors[2], z: mid, r: 0.02 });
  }
  floors.forEach((y, i) => {
    k.box(wide, 0.26, deep + 0.1, C.wood, { y: y - 0.26, z: mid, r: 0.02 });
    for (let x = -edge + 0.35; x < edge - 0.2; x += 0.45) k.box(0.02, 0.01, deep - 0.3, "#b98d63", { x, y: y + 0.001, z: mid, r: 0, grad: 0 });
    k.box(wide - 0.3, 0.02, deep - 0.3, "#dcb98b", { y: y - 0.012, z: mid, r: 0, grad: 0 });
    if (i) k.box(wide + 0.3, 0.3, 0.26, C.lime, { y: y - 0.3, z: front, r: 0.03 });
  });

  // ---- each room has its own wall colour and two windows that light up after dark
  for (const [name, { at }] of Object.entries(ROOMS)) {
    const c = PAPER[name];
    if (!c) continue;
    const floor = floors.indexOf(at[1]);
    const h = (floors[floor + 1] ?? top) - at[1] - (floor < 2 ? 0.28 : 0);
    k.box(room - 0.3, h, 0.06, c, { x: at[0], y: at[1], z: back + 0.18, r: 0, grad: 0.1 });
    for (const s of [-1, 1]) k.win(at[0] + s * 2.15, at[1] + h - 1.75, back + 0.22, { w: 0.72, h: 1.25 });
  }

  // ---- the front: brick piers with braces, so the openings read as loading bays
  for (const x of [-edge, -room / 2, room / 2, edge]) {
    k.box(0.52, tall, 0.5, WALL, { x, y: base, z: front, r: 0.04 });
    k.box(0.66, 0.3, 0.64, C.lime, { x, y: base, z: front, r: 0.03 });
    for (const y of [floors[1], floors[2], top]) k.box(0.66, 0.16, 0.64, C.lime, { x, y: y - 0.42, z: front, r: 0.03 });
  }
  for (const x of [-room, 0, room])
    for (const [i, y] of [floors[1], floors[2], top].entries()) {
      if (!x && i === 2) continue;
      for (const s of [-1, 1]) k.box(0.12, 1.05, 0.14, C.dark, { x: x + s * 2.92, y: y - 1.16, z: front, rz: s * 0.78, r: 0.01 });
    }

  // ---- the end that faces the sea: three rows of tall windows
  for (const s of [-1, 1])
    k.at(s * (edge + 0.17), 0, mid, (s * Math.PI) / 2, () => {
      for (const y of floors) {
        for (const x of [-2, 0, 2]) k.win(x, y + 0.9, 0.005, { w: 0.85, h: 1.7 });
        k.box(deep, 0.12, 0.1, C.lime, { y: y - 0.2, z: 0.02 });
      }
    });

  // ---- roofs: a gable over each side, and an open deck between them for the observatory
  for (const s of [-1, 1])
    k.at(s * room, top, mid, Math.PI / 2, () => {
      k.gable(deep + 0.3, room + 0.3, 2.15, C.clay, { wall: WALL, o: 0.16 });
    });
  for (const s of [-1, 1])
    k.at(s * room, top, front + 0.18, 0, () => {
      k.box(room + 0.2, 0.2, 0.2, C.lime, { y: -0.1 });
      k.cyl(0.52, 0.52, 0.06, C.lime, { y: 0.85, z: -0.03, rx: Math.PI / 2, seg: 28 });
      k.cyl(0.42, 0.42, 0.04, "#4a5a5c", { y: 0.85, z: 0.02, rx: Math.PI / 2, seg: 28, to: "glass", grad: 0 });
      k.box(0.05, 0.84, 0.03, C.lime, { y: 0.43, z: 0.07, r: 0 });
      k.box(0.84, 0.05, 0.03, C.lime, { y: 0.83, z: 0.07, r: 0 });
    });
  const rail = floors[2];
  k.box(room - 0.5, 0.07, 0.12, C.lime, { y: rail + 0.5, z: front });
  for (let x = -2.7; x <= 2.71; x += 0.27) k.box(0.06, 0.5, 0.06, C.lime, { x, y: rail, z: front, r: 0.01 });

  // ---- what goes on in the rooms
  for (const [name, { at, size, turn = 0 }] of Object.entries(ROOMS))
    k.at(at[0], at[1], at[2], turn, () => k.sized(size, () => DRAW[name](k, moving)));
}
