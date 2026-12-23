import * as THREE from "three";
import { H } from "./plan";

// Stencil's print shop: a stencil is cut once by a person, and after that the roller prints it alone.

type Point = [number, number];
type Print = "leaf" | "fish" | "boat";
type Tools = {
  add: <T extends THREE.Object3D>(o: T, x?: number, y?: number, z?: number) => T;
  model: (fn: (k: import("./kit").Kit) => void) => THREE.Mesh;
  tween: (tag: string, len: number, fn: (k: number) => void, done?: () => void, delay?: number) => void;
  stop: (tag: string) => void;
  say: (name: string, text: string) => void;
  stale: () => void;
  reduced: boolean;
};

export const SHOP = [5.45, H[0], 9.6] as const;
/** The sloped printing table, measured from the middle of the shop. */
export const DESK = { x: 0.72, y: 1.12, z: 1.75, tilt: -0.5 };
export const EASEL = { x: -0.72, y: 1.12, z: 1.75, tilt: -0.22 };

const ease = (k: number) => k * k * (3 - 2 * k);
const ink: Record<Print, string> = { leaf: "#dd5a37", fish: "#2b6c93", boat: "#2f7d55" };

// ---- the pictures, as closed shapes with bridges between them, the way a real stencil has to be cut
const petal = (x: number, y: number, turn: number, long: number, wide: number): Point[] => {
  const out: Point[] = [];
  for (let i = 0; i <= 24; i++) {
    const k = i / 24;
    const side = k <= 0.5 ? 1 : -1;
    const u = k <= 0.5 ? k * 2 : 2 - k * 2;
    const v = Math.sin(Math.PI * Math.pow(u, 0.85)) * wide * side;
    out.push([x + Math.cos(turn) * u * long - Math.sin(turn) * v, y + Math.sin(turn) * u * long + Math.cos(turn) * v]);
  }
  return out;
};
const CUTS: Record<Print, Point[][]> = {
  leaf: [
    [
      [0.485, 0.93],
      [0.47, 0.6],
      [0.485, 0.34],
      [0.515, 0.34],
      [0.505, 0.6],
      [0.52, 0.93],
    ],
    petal(0.5, 0.31, -Math.PI / 2, 0.25, 0.085),
    petal(0.44, 0.52, -Math.PI * 0.8, 0.3, 0.075),
    petal(0.555, 0.46, -Math.PI * 0.2, 0.3, 0.075),
    petal(0.435, 0.75, -Math.PI * 0.84, 0.31, 0.075),
    petal(0.56, 0.69, -Math.PI * 0.16, 0.31, 0.075),
  ],
  fish: [
    [
      [0.09, 0.5],
      [0.17, 0.39],
      [0.29, 0.31],
      [0.33, 0.42],
      [0.33, 0.58],
      [0.29, 0.69],
      [0.17, 0.61],
    ],
    [
      [0.35, 0.29],
      [0.46, 0.265],
      [0.49, 0.4],
      [0.49, 0.6],
      [0.46, 0.735],
      [0.35, 0.71],
      [0.385, 0.58],
      [0.385, 0.42],
    ],
    [
      [0.52, 0.27],
      [0.62, 0.31],
      [0.71, 0.41],
      [0.71, 0.59],
      [0.62, 0.69],
      [0.52, 0.73],
      [0.55, 0.6],
      [0.55, 0.4],
    ],
    [
      [0.75, 0.5],
      [0.92, 0.29],
      [0.87, 0.5],
      [0.92, 0.71],
    ],
  ],
  boat: [
    [
      [0.47, 0.12],
      [0.47, 0.6],
      [0.14, 0.6],
      [0.3, 0.4],
    ],
    [
      [0.53, 0.2],
      [0.73, 0.4],
      [0.84, 0.6],
      [0.53, 0.6],
    ],
    [
      [0.1, 0.67],
      [0.9, 0.67],
      [0.78, 0.84],
      [0.24, 0.84],
    ],
  ],
};
const W = 256;
const T = 288;
const trace = (c: CanvasRenderingContext2D, pts: Point[], upto = 1) => {
  c.beginPath();
  const n = Math.max(1, Math.ceil(pts.length * upto));
  pts.slice(0, n).forEach(([x, y], i) => (i ? c.lineTo(x * W, y * T) : c.moveTo(x * W, y * T)));
  if (upto >= 1) c.closePath();
};

export function makeShop({ add, model, tween, stop, say, stale, reduced }: Tools) {
  const [X, Y, Z] = SHOP;
  const sheet = () => {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = T;
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    return { c: c.getContext("2d")!, map };
  };
  /** Paper with as much of the picture on it as the roller has passed. */
  const draw = (c: CanvasRenderingContext2D, what: Print, passed: number) => {
    c.fillStyle = "#fffaf0";
    c.fillRect(0, 0, W, T);
    c.save();
    c.beginPath();
    c.rect(0, 0, W, T * passed);
    c.clip();
    c.fillStyle = ink[what];
    for (const pts of CUTS[what]) (trace(c, pts), c.fill());
    c.restore();
  };
  const size = [0.94, 1.06] as const;
  const face = () => new THREE.PlaneGeometry(size[0], size[1]);

  // ---- the stencil itself, with holes that really go through
  const plateArt = sheet();
  const plate = add(
    new THREE.Mesh(
      new THREE.PlaneGeometry(1.08, 1.2),
      new THREE.MeshStandardMaterial({ map: plateArt.map, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.55, metalness: 0.1 }),
    ),
  );
  plate.castShadow = true;
  /** Cuts the first `k` of the outline and returns where the knife is, from -0.5 to 0.5 each way. */
  const cutPlate = (what: Print, k: number) => {
    const c = plateArt.c;
    c.globalCompositeOperation = "source-over";
    c.clearRect(0, 0, W, T);
    c.fillStyle = "#e9b04a";
    c.fillRect(0, 0, W, T);
    c.strokeStyle = "#b67f26";
    c.lineWidth = 6;
    c.strokeRect(6, 6, W - 12, T - 12);
    const cuts = CUTS[what];
    const total = k * cuts.length;
    let tip: Point = [0.5, 0.5];
    cuts.forEach((pts, i) => {
      const part = Math.max(0, Math.min(1, total - i));
      if (!part) return;
      trace(c, pts, part);
      if (part >= 1) {
        c.globalCompositeOperation = "destination-out";
        c.fill();
        c.globalCompositeOperation = "source-over";
      } else {
        c.strokeStyle = "#4b3527";
        c.lineWidth = 7;
        c.stroke();
        tip = pts[Math.min(pts.length - 1, Math.floor(part * pts.length))];
      }
    });
    plateArt.map.needsUpdate = true;
    return [tip[0] - 0.5, 0.5 - tip[1]];
  };
  const pose = (at: typeof DESK, off: number) => {
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(at.tilt, 0, 0));
    return { p: new THREE.Vector3(0, 0, off).applyQuaternion(q).add(new THREE.Vector3(X + at.x, Y + at.y, Z + at.z)), q };
  };
  const onEasel = pose(EASEL, 0.05);
  const onDesk = pose(DESK, 0.055);
  const movePlate = (k: number) => {
    plate.position.lerpVectors(onEasel.p, onDesk.p, k);
    plate.position.z += Math.sin(k * Math.PI) * 0.35;
    plate.position.y += Math.sin(k * Math.PI) * 0.25;
    plate.quaternion.slerpQuaternions(onEasel.q, onDesk.q, k);
    stale();
  };
  const spark = add(
    new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 10, 8),
      new THREE.MeshStandardMaterial({ color: "#fff0b8", emissive: "#ffb52e", emissiveIntensity: 4 }),
    ),
  );
  spark.visible = false;

  // ---- the table: blank paper, and a roller that needs nobody
  const desk = add(new THREE.Group(), X + DESK.x, Y + DESK.y, Z + DESK.z);
  desk.rotation.x = DESK.tilt;
  const wet = sheet();
  const paper = new THREE.Mesh(face(), new THREE.MeshStandardMaterial({ map: wet.map, roughness: 0.9 }));
  paper.position.z = 0.035;
  paper.receiveShadow = true;
  const roller = model((k) => {
    k.cyl(0.085, 0.085, 1.0, "#dd5a37", { x: 0.5, rz: Math.PI / 2, seg: 20, grad: 0 });
    for (const s of [-1, 1]) k.cyl(0.05, 0.05, 0.12, "#4b3527", { x: s * 0.56 + 0.06, rz: Math.PI / 2, seg: 12 });
    k.box(1.3, 0.05, 0.05, "#4b3527", { z: 0.13, y: -0.025 });
    for (const s of [-1, 1]) k.box(0.05, 0.05, 0.16, "#4b3527", { x: s * 0.63, z: 0.06, y: -0.025 });
  });
  roller.castShadow = true;
  desk.add(paper, roller);
  const roll = (k: number) => {
    roller.position.set(0, 0.64 - Math.sin(k * Math.PI) * 1.24, 0.15);
    stale();
  };

  // ---- finished prints, pegged to the line over the door
  const looks = Object.fromEntries(
    (["leaf", "fish", "boat"] as Print[]).map((what) => {
      const s = sheet();
      draw(s.c, what, 1);
      return [what, new THREE.MeshStandardMaterial({ map: s.map, roughness: 0.9, side: THREE.DoubleSide })];
    }),
  ) as Record<Print, THREE.MeshStandardMaterial>;
  const small = 0.66;
  const spot = (i: number) => new THREE.Vector3(X + 1.2 - i * 0.8, Y + 2.47, Z + 1.12);
  const hung = [0, 1, 2, 3, 4].map((i) => {
    const m = add(new THREE.Mesh(face(), looks.leaf), 0, 0, 0);
    m.castShadow = true;
    m.scale.setScalar(i < 4 ? small : 0.0001);
    m.position.copy(spot(Math.min(3, i)));
    return m;
  });
  /** The newest print flies up from the table; the rest move along and the oldest is taken down. */
  const hang = (what: Print, then?: () => void) => {
    const m = hung.pop()!;
    hung.unshift(m);
    m.material = looks[what];
    const from = pose(DESK, 0.06);
    const to = spot(0);
    const flat = new THREE.Quaternion();
    const were = hung.slice(1).map((x) => x.position.x);
    tween(
      "print",
      0.75,
      (raw) => {
        const k = ease(raw);
        m.position.lerpVectors(from.p, to, k);
        m.position.z += Math.sin(k * Math.PI) * 0.3;
        m.quaternion.slerpQuaternions(from.q, flat, k);
        m.scale.setScalar(1 + (small - 1) * k);
        hung.slice(1).forEach((x, i) => {
          x.position.x = were[i] + (spot(Math.min(3, i + 1)).x - were[i]) * k;
          if (i === 3) x.scale.setScalar(Math.max(0.0001, small * (1 - k)));
        });
        stale();
      },
      then,
    );
  };

  // ---- the person who cuts. They are only there when something new has to be cut.
  const cutter = model((k) => k.person(0, 0, 0, "#3f8a86", 3.1));
  add(cutter, X + EASEL.x - 0.86, Y + 0.02, Z + 1.9);
  cutter.castShadow = true;
  const work = (k: number) => {
    cutter.position.z = Z + 0.5 + k * 1.4;
    cutter.position.x = X + EASEL.x + 0.1 - k * 0.96;
    cutter.scale.setScalar(Math.max(0.0001, Math.min(1, k * 4)));
    stale();
  };

  const kept = new Set<Print>(["leaf"]);
  let now: Print = "leaf";
  let busy = false;
  /** Everything back in its place, whatever was going on. */
  const tidy = () => {
    stop("print");
    busy = false;
    cutPlate(now, 1);
    movePlate(0);
    roll(0);
    work(0);
    spark.visible = false;
    draw(wet.c, now, 0);
    wet.map.needsUpdate = true;
    hung.forEach((m, i) => {
      m.position.copy(spot(Math.min(3, i)));
      m.quaternion.identity();
      m.scale.setScalar(i < 4 ? small : 0.0001);
    });
  };
  const press = (what: Print, after?: string) => {
    tween(
      "print",
      0.45,
      (k) => movePlate(ease(k)),
      () =>
        tween(
          "print",
          0.8,
          (k) => {
            roll(k);
            draw(wet.c, what, Math.min(1, k * 2.2));
            wet.map.needsUpdate = true;
          },
          () => {
            tween("print", 0.4, (k) => movePlate(1 - ease(k)));
            tween(
              "print",
              0.01,
              () => {},
              () => {
                draw(wet.c, what, 0);
                wet.map.needsUpdate = true;
                hang(what, () => {
                  busy = false;
                  if (after) say("stencil", after);
                });
              },
              0.45,
            );
          },
        ),
    );
  };
  tidy();

  let still = 0;
  return {
    print(value: string) {
      if (!(value in CUTS)) return;
      const what = value as Print;
      tidy();
      still = -4;
      busy = true;
      now = what;
      if (kept.has(what)) {
        cutPlate(what, 1);
        say("stencil", "Already cut, so it just prints. No AI, no tokens.");
        return press(what);
      }
      say("stencil", "New one. An agent cuts the stencil once and checks it.");
      cutPlate(what, 0);
      tween("print", 0.45, (k) => work(ease(k)));
      tween(
        "print",
        1.9,
        (k) => {
          const [x, y] = cutPlate(what, k);
          spark.visible = k < 1;
          spark.position
            .set(x * 1.08, y * 1.2, 0.03)
            .applyQuaternion(onEasel.q)
            .add(onEasel.p);
          spark.scale.setScalar(0.8 + Math.random() * 0.7);
          stale();
        },
        () => {
          kept.add(what);
          tween("print", 0.45, (k) => work(1 - ease(k)));
          press(what, "Printed. Ask for it again and it skips the cutting.");
        },
        0.35,
      );
    },
    /** With nobody asking, the shop goes on printing by itself. */
    frame(dt: number, here: boolean) {
      if (reduced || busy) return;
      still = here ? still + dt : 0;
      if (still < 4) return;
      still = -2;
      busy = true;
      press(now);
    },
  };
}
