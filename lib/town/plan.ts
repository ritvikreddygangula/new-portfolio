import * as THREE from "three";

// The town's ground plan. x runs right, z runs toward the viewer, y is up.

/** Height of each terrace, and how far it reaches along x and z. */
export const H = [0.9, 2.5, 4.4, 6.5, 8.8];
export const E = [
  [13, 13],
  [8.6, 8.2],
  [4.2, 3.8],
  [-0.2, -0.6],
  [-4.7, -5],
];

/** The line that carries Chatify's messages from tower to tower. */
export function wire() {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    pts.push(new THREE.Vector3(6.4, H[1] + 3.95 - Math.sin(Math.PI * t) * 0.55, -7.4 + t * 4.1));
  }
  return new THREE.CatmullRomCurve3(pts);
}

export type View = { t: [number, number, number]; d: number; az: number; el: number };

/** Where the camera stands for each place. Angles in degrees; d is distance. */
export const VIEWS: Record<string, View> = {
  town: { t: [0.4, 3.6, 0.4], d: 110, az: 45, el: 30 },
  veto: { t: [1.2, 2.5, 10.2], d: 25, az: 14, el: 17 },
  tagalong: { t: [-7.6, 2, 9.9], d: 25, az: 22, el: 31 },
  forge: { t: [10.8, 3.2, 0], d: 33, az: 66, el: 19 },
  deltaledger: { t: [-3.4, 5.6, 1], d: 24, az: 24, el: 34 },
  "deep-research": { t: [-7.6, 10.2, -7.6], d: 31, az: 40, el: 24 },
  "meeting-intelligence": { t: [1.8, 5.6, -4.6], d: 20, az: 28, el: 21 },
  chatify: { t: [6.6, 6, -5.4], d: 27, az: 103, el: 19 },
  "career-assistant": { t: [-5.2, 3.5, 5.8], d: 20, az: 30, el: 32 },
  "stock-forecasting": { t: [10.3, 1.6, 10.3], d: 25, az: 45, el: 26 },
  rooftops: { t: [0.5, 5, -1], d: 74, az: 52, el: 34 },
  harbour: { t: [16, 1.2, 1.6], d: 43, az: 66, el: 17 },
  about: { t: [-2.1, 8.2, -2.2], d: 23, az: 47, el: 21 },
  contact: { t: [8.2, 3, 20.4], d: 33, az: 30, el: 12 },
};

/** What a pointer can pick up in the picture: centre and size of a box around each place. */
export const PICK: Record<string, [number[], number[]]> = {
  veto: [
    [1.2, 2.9, 11.1],
    [4.8, 4.2, 1.6],
  ],
  tagalong: [
    [-7.6, 2.8, 9.9],
    [4.6, 4, 3.4],
  ],
  forge: [
    [10.6, 3.6, 0],
    [2.8, 5.8, 7.8],
  ],
  deltaledger: [
    [-3.4, 6.1, 1.3],
    [4.6, 3.6, 3.2],
  ],
  "deep-research": [
    [-7.6, 11, -7.8],
    [5.4, 4.6, 5.4],
  ],
  "meeting-intelligence": [
    [1.8, 6, -4.6],
    [3.4, 3.4, 3.4],
  ],
  chatify: [
    [6.4, 5, -5.4],
    [1.7, 6.6, 7],
  ],
  "career-assistant": [
    [-5.2, 3.8, 5.8],
    [5, 2.6, 2],
  ],
  "stock-forecasting": [
    [10.2, 1.9, 10.3],
    [4.2, 2, 4.2],
  ],
  harbour: [
    [16.2, 2, 1.6],
    [3, 4, 13],
  ],
  boat0: [
    [15.7, 2.1, 5.6],
    [2.6, 3.6, 2.6],
  ],
  boat1: [
    [15.6, 2.1, 1.2],
    [2.6, 3.6, 2.6],
  ],
  boat2: [
    [15.7, 2.1, -3.2],
    [2.6, 3.6, 2.6],
  ],
  boat3: [
    [24.5, 2.1, 10.5],
    [3, 3.8, 3],
  ],
  about: [
    [-2.5, 8.6, -2.7],
    [2.9, 4.4, 2.8],
  ],
  contact: [
    [8.2, 3, 20.4],
    [3.6, 6.8, 3.6],
  ],
};
