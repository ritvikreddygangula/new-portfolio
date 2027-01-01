import * as THREE from "three";

// The ground plan: four islands in open water. x runs right, z runs toward the viewer, y is up.

/** How high the islands stand above the water. */
export const LAND = 0.9;

/** The islands: middle, half width, half depth and how round the corners are. The sea reads these too, for its shallows. */
export const ISLES = {
  projects: [0, 1, 12.4, 7.6, 3.4],
  dock: [20, 12, 3.2, 6, 1.6],
  about: [13, -15, 5, 4.6, 4],
  contact: [-5.5, 18.5, 2.15, 2.15, 2.15],
} as const;

/** The warehouse: three rooms across, three floors up. */
export const HOUSE = { wide: 18.9, room: 6.3, front: 3.1, back: -3.5, floors: [0.95, 5.5, 9.15], top: 12.5 };

type Room = { at: [number, number, number]; size: number; turn?: number };
const [LOW, MID, HIGH] = HOUSE.floors;

/** Where each project's room stands, and how big. Inside, everything is measured from the room's own middle. */
export const ROOMS: Record<string, Room> = {
  veto: { at: [-6.3, LOW, 1.9], size: 1.08 },
  stencil: { at: [0, LOW, -0.5], size: 1.3 },
  forge: { at: [6.3, LOW, 0.3], size: 0.74, turn: -Math.PI / 2 },
  tagalong: { at: [-6.3, MID, -0.7], size: 1.4 },
  deltaledger: { at: [0, MID, 0.6], size: 1.35 },
  "meeting-intelligence": { at: [6.3, MID, 0.2], size: 1.5 },
  chatify: { at: [-6.3, HIGH, 0.4], size: 0.66, turn: -Math.PI / 2 },
  "deep-research": { at: [0, HIGH, -0.5], size: 0.95 },
  "stock-forecasting": { at: [6.3, HIGH, 0.6], size: 1.05 },
};

/** Where each boat is tied up: x, z and heading. */
export const BERTHS = [
  [25.7, 16, 1.75],
  [25.6, 11.8, 1.5],
  [25.7, 7.6, 1.68],
];

/** The line that carries Chatify's messages from tower to tower. */
export function wire() {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    pts.push(new THREE.Vector3(0, 3.95 - Math.sin(Math.PI * t) * 0.55, -2.05 + t * 4.1));
  }
  return new THREE.CatmullRomCurve3(pts);
}

export type View = { t: [number, number, number]; d: number; az: number; el: number };

const room = (name: string, d: number, az: number, el: number, up = 1.7): View => {
  const [x, y] = ROOMS[name].at;
  return { t: [x, y + up, 1.5], d, az, el };
};

/** Where the camera stands for each place. Angles in degrees; d is distance. */
export const VIEWS: Record<string, View> = {
  town: { t: [3, 4.2, 2], d: 124, az: 20, el: 23 },
  veto: room("veto", 27, 12, 9, 1.9),
  stencil: room("stencil", 26, 10, 9, 1.9),
  forge: room("forge", 27, 14, 10, 2),
  tagalong: room("tagalong", 23, 9, 9, 1.5),
  deltaledger: room("deltaledger", 23, 10, 12, 1.5),
  "meeting-intelligence": room("meeting-intelligence", 23, 12, 14, 1.4),
  chatify: room("chatify", 25, 10, 8, 1.7),
  "deep-research": room("deep-research", 30, 14, 15, 1.9),
  "stock-forecasting": room("stock-forecasting", 23, 12, 12, 1.5),
  rooftops: { t: [0, 7.2, 0], d: 62, az: 20, el: 14 },
  harbour: { t: [24, 1.4, 13], d: 46, az: 46, el: 17 },
  about: { t: [13.4, 2.6, -14.5], d: 24, az: 34, el: 20 },
  contact: { t: [-5.5, 3, 18.5], d: 33, az: 54, el: 12 },
};

/** What a pointer can pick up in the picture: centre and size of a box around each place. */
export const PICK: Record<string, [number[], number[]]> = {
  ...Object.fromEntries(
    Object.entries(ROOMS).map(([name, { at }]) => {
      const tall = at[1] === LOW ? 4.3 : 3.4;
      return [
        name,
        [
          [at[0], at[1] + tall / 2, HOUSE.front],
          [5.9, tall, 1],
        ],
      ];
    }),
  ),
  projects: [
    [0, 8, -0.3],
    [19, 14, 6],
  ],
  harbour: [
    [20, 2.4, 12],
    [6, 5, 12],
  ],
  boat0: [
    [25.7, 2.1, 16],
    [1.7, 3.8, 2.1],
  ],
  boat1: [
    [25.6, 2.1, 11.8],
    [1.7, 3.8, 2.1],
  ],
  boat2: [
    [25.7, 2.1, 7.6],
    [1.7, 3.8, 2.1],
  ],
  boat3: [
    [12, 2.1, 21],
    [2, 3.8, 1.9],
  ],
  about: [
    [13, 3.2, -15],
    [3.4, 4.8, 3.2],
  ],
  contact: [
    [-5.5, 3, 18.5],
    [3.6, 6.8, 3.6],
  ],
};
