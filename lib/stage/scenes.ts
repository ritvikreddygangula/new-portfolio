// The five things the belt does. Each scene owns its state and exposes a few verbs to the page.
import { BoxGeometry, CanvasTexture, Color, Group, InstancedMesh, MathUtils, Matrix4, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, Quaternion, Raycaster, ShadowMaterial, SRGBColorSpace, Vector2, Vector3, Euler } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Belt, BLACK, WHITE, cottonMaterial, setTint, type Path } from "./belt";
import { knotPath } from "./knot";
import { baseScene, damp, type StageScene } from "./runtime";

const smooth = MathUtils.smoothstep;

/* ---------------------------------------------------------------- knot */

export type KnotScene = StageScene & { pull(amount: number): void; scroll(p: number): void };

/** The hero and the footer. Loose until something pulls on it. */
export function knotScene(opts: { rest: number; label: string; labelAt: number; labelSize?: number; onTension?: (t: number) => void; close?: boolean; undone?: boolean; shift?: (aspect: number) => [number, number] }): KnotScene {
  const { scene, camera } = baseScene();
  const mat = cottonMaterial();
  const belt = new Belt({ n: 620, material: mat, thickness: 0.15 });
  if (opts.label) belt.embroider({ text: opts.label, at: opts.labelAt, size: opts.labelSize ?? 0.52 });
  const rig = new Group();
  rig.add(belt.mesh);
  scene.add(rig);
  let tight = opts.rest, speed = 0, scroll = 0, drag = 0, pulse = 0, from: number | null = null;
  let px = 0, py = 0, tx = 0, ty = 0;
  let portrait = false;

  const loose: Path = (i, n, o) => {
    const u = i / (n - 1);
    const x = -16 + u * 32;
    const e = Math.exp(-((x / 6) ** 2));
    o[0] = x;
    o[1] = Math.sin(x * 0.75 + 0.6) * 1.5 * e - 0.4;
    o[2] = Math.cos(x * 0.6) * 1.6 * e;
    const a = Math.sin(x * 0.5) * 1.1 * e;
    o[3] = 0;
    o[4] = Math.cos(a);
    o[5] = Math.sin(a);
  };

  return {
    scene,
    camera,
    theme: (dark) => setTint(mat, dark ? WHITE : BLACK),
    shift: opts.shift,
    drags: true,
    fit(aspect) {
      portrait = aspect < 1.1;
      // Keep the knot whole on narrow screens; let the belt run off both edges on wide ones.
      const half = opts.close ? Math.max(5.6, 2.6 * aspect) : portrait ? 6.1 : Math.max(8.6, 4.3 * aspect);
      camera.position.z = half / aspect / Math.tan((camera.fov * Math.PI) / 360);
    },
    step(dt, time, still) {
      px = damp(px, tx, 4, dt);
      py = damp(py, ty, 4, dt);
      if (!still) pulse = damp(pulse, 0, 2.2, dt); // a still knot stays where it was pulled
      const want = MathUtils.clamp(opts.rest + scroll + drag + pulse, 0, 1);
      if (still) {
        tight = want;
        speed = 0;
      } else {
        // A stiff, slightly springy rope: it overshoots a little when let go.
        speed += ((want - tight) * 60 - speed * 9.5) * dt;
        tight = MathUtils.clamp(tight + speed * dt, 0, 1);
      }
      const breathe = still ? 0 : Math.sin(time * 0.7) * 0.012;
      belt.update(opts.undone ? loose : knotPath(tight + breathe * (1 - tight)));
      rig.rotation.y = -0.12 + px * 0.16 + (still ? 0 : Math.sin(time * 0.35) * 0.035);
      rig.rotation.x = 0.2 - py * 0.1 + (still ? 0 : Math.sin(time * 0.47) * 0.02);
      opts.onTension?.(tight);
    },
    pull(amount) {
      pulse = pulse === amount ? 0 : amount;
      this.changed?.();
    },
    scroll(p) {
      scroll = p;
      this.changed?.();
    },
    point(x, y, kind) {
      tx = x;
      ty = y;
      if (kind === "down") from = x;
      if (kind === "up") {
        from = null;
        drag = 0;
      }
      if (from !== null) drag = Math.min(1, Math.abs(x - from) * (portrait ? 0.9 : 1.5));
      return from !== null ? "grabbing" : "grab";
    },
    leave() {
      tx = ty = 0;
      if (from === null) drag = 0;
    },
  };
}

/* ---------------------------------------------------------------- veto */

export type Verdict = "allow" | "ask" | "block";
export type VetoScene = StageScene & { send(call: number, verdict: Verdict): void; approve(): void };

/** A tool call is a belt pushed at a gate. It runs through, waits, or crumples against it. */
export function vetoScene(calls: string[]): VetoScene {
  const { scene, camera } = baseScene();
  const mat = cottonMaterial();
  // Lit from above the belt would read as grey, so it is dyed darker here.
  mat.color.set("#090a0c");
  mat.sheen = 0.12;
  mat.envMapIntensity = 0.5;
  const belt = new Belt({ n: 420, material: mat, width: 1.9, thickness: 0.2 });
  const labels = calls.map((text) => {
    belt.embroider({ text, at: -0.5, size: 0.34 });
    return belt.mesh.children[belt.mesh.children.length - 1];
  });
  const rig = new Group();
  scene.add(rig);
  rig.add(belt.mesh);

  const plaster = new MeshPhysicalMaterial({ color: "#f4f3ef", roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.5 });
  const box = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const m = new Mesh(new RoundedBoxGeometry(w, h, d, 4, 0.12), plaster);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    rig.add(m);
    return m;
  };
  box(1.5, 4.6, 1.0, 0, 0.9, -1.75);
  box(1.5, 4.6, 1.0, 0, 0.9, 1.75);
  box(1.5, 1.5, 4.5, 0, 2.6, 0);
  box(1.5, 1.05, 4.5, 0, -0.9, 0);
  const shutter = new Mesh(new RoundedBoxGeometry(0.34, 2.4, 2.6, 3, 0.06), new MeshStandardMaterial({ color: "#15161a", roughness: 0.35, metalness: 0.2 }));
  shutter.castShadow = shutter.receiveShadow = true;
  rig.add(shutter);
  const floor = new Mesh(new PlaneGeometry(80, 40), new ShadowMaterial({ opacity: 0.26 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.42;
  floor.receiveShadow = true;
  rig.add(floor);

  const OUT = -9.5, THROUGH = 6.6;
  let call = 0, verdict: Verdict = "allow";
  let next: [number, Verdict] | null = null;
  let tip = THROUGH, goal = THROUGH, buckle = 0, gate = 1, px = 0, tx = 0;
  const show = () => labels.forEach((l, i) => (l.visible = i === call));
  show();

  return {
    scene,
    camera,
    shift: (aspect) => (aspect > 1.2 ? [0.09, -0.02] : [-0.02, 0]),
    fit(aspect) {
      const half = aspect < 1 ? 4.7 : Math.max(6.6, 4.1 * aspect);
      const d = half / aspect / Math.tan((camera.fov * Math.PI) / 360);
      const v = new Vector3(-0.42, 0.5, 1).normalize().multiplyScalar(d);
      camera.position.copy(v);
      camera.position.x -= 0.4;
      camera.lookAt(-0.4, 0.55, 0);
    },
    step(dt, time, still) {
      px = damp(px, tx, 3, dt);
      if (next) {
        // Pull the last call out before the next one goes in.
        tip = still ? OUT : tip - dt * 26;
        buckle = damp(buckle, 0, 12, dt);
        if (tip <= OUT) {
          tip = OUT;
          [call, verdict] = next;
          next = null;
          show();
          goal = verdict === "allow" ? THROUGH : verdict === "ask" ? -1.35 : -0.95;
        }
      } else {
        tip = damp(tip, goal, verdict === "block" ? 5.5 : 4.2, dt);
        const hit = verdict === "block" && tip > goal - 1.2;
        buckle = damp(buckle, hit ? 1 : 0, 6, dt);
      }
      gate = damp(gate, verdict === "allow" && !next ? 1 : verdict === "ask" ? 0 : next ? 0.4 : 0, 9, dt);
      shutter.position.set(0, 0.55 + gate * 2.1, 0);
      const wait = verdict === "ask" && !still ? Math.sin(time * 1.6) * 0.12 : 0;
      const end = tip + wait;
      belt.update((i, n, o) => {
        const u = i / (n - 1);
        const x = -26 + u * (end + 26);
        // Buckling: folds pile up toward the gate, tallest just behind the front.
        const b = Math.max(0, (x + 7.2) / (end + 7.2));
        const fold = b > 0 ? Math.sin(b ** 1.7 * Math.PI * 4) : 0;
        const lift = b > 0 ? Math.sin(Math.min(1, b) * Math.PI) ** 0.6 : 0;
        const breeze = still ? 0 : Math.sin(x * 0.7 - time * 1.4) * 0.05;
        o[0] = x + buckle * fold * 0.42 * lift;
        o[1] = -0.02 + breeze + buckle * lift * (0.75 + 0.95 * fold);
        o[2] = 0;
        o[3] = 0;
        o[4] = buckle * lift * 0.12 * Math.sin(x * 2.2);
        o[5] = -1;
      });
      rig.rotation.y = px * 0.09;
    },
    send(c, v) {
      next = [c, v];
      this.changed?.();
    },
    approve() {
      if (next) next[1] = "allow"; // approved while the call is still on its way in
      else {
        verdict = "allow";
        goal = THROUGH;
      }
      this.changed?.();
    },
    point(x) {
      tx = x;
    },
    leave() {
      tx = 0;
    },
  };
}

/* ---------------------------------------------------------------- forge */

export type ForgeScene = StageScene & { cut(i?: number): void };

/** Three belts hold a tray of jobs. Cut any one and the others take the load. */
export function forgeScene(on: { cut(i: number, leader: number): void; healed(): void }): ForgeScene {
  const { scene, camera } = baseScene();
  const rig = new Group();
  scene.add(rig);
  const mat = cottonMaterial();
  const X = [-3.1, 0, 3.1];
  const TOP = 11, CUT = 1.9, DECK = -1.55;
  const belts = X.map(() => {
    const upper = new Belt({ n: 130, material: mat, width: 1.15, thickness: 0.17 });
    const lower = new Belt({ n: 90, material: mat, width: 1.15, thickness: 0.17 });
    upper.embroider({ text: "LEADER", at: 7.4, size: 0.46 });
    rig.add(upper.mesh, lower.mesh);
    return { upper, lower, mark: upper.mesh.children[0], state: "whole" as "whole" | "cut" | "new", t: 0 };
  });
  const tray = new Group();
  rig.add(tray);
  const deck = new Mesh(new RoundedBoxGeometry(9.4, 0.42, 3.2, 4, 0.14), new MeshPhysicalMaterial({ color: "#f4f3ef", roughness: 0.5, clearcoat: 0.3 }));
  deck.position.y = -0.4;
  deck.castShadow = deck.receiveShadow = true;
  tray.add(deck);
  const cols = 11, rows = 3, tall = 2;
  const jobs = new InstancedMesh(new RoundedBoxGeometry(0.58, 0.58, 0.58, 3, 0.07), new MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.4 }), cols * rows * tall);
  jobs.castShadow = jobs.receiveShadow = true;
  const home: [number, number, number, number][] = [];
  const tones = ["#d8901c", "#f4f3ef", "#f4f3ef", "#17181b", "#f4f3ef"];
  for (let y = 0; y < tall; y++)
    for (let z = 0; z < rows; z++)
      for (let x = 0; x < cols; x++) {
        const k = home.length;
        const r = Math.sin(k * 127.1) * 43758.5453;
        const f = r - Math.floor(r);
        jobs.setColorAt(k, new Color(tones[Math.floor(f * tones.length)]));
        // A gap in the pile wherever a belt meets the deck.
        const near = z === 1 && X.some((b) => Math.abs(b - (x - (cols - 1) / 2) * 0.78) < 0.75);
        home.push([(x - (cols - 1) / 2) * 0.78 + (f - 0.5) * 0.1, near || (y && f < 0.5) ? -99 : 0.12 + y * 0.6, (z - 1) * 0.86, (f - 0.5) * 0.35]);
      }
  tray.add(jobs);

  let leader = 1, y = 0, vy = 0, a = 0, va = 0, hop = 0, vh = 0, px = 0, tx = 0;
  const m = new Matrix4(), q = new Quaternion(), e = new Euler(), p = new Vector3(), one = new Vector3(1, 1, 1);
  const ray = new Raycaster(), at = new Vector2();
  const mark = () => belts.forEach((b, i) => (b.mark.visible = i === leader && b.state !== "cut"));
  mark();

  let frozen = true; // no clock to heal by: reduced motion, or no WebGL at all
  const cut = (i = leader) => {
    if (frozen) belts.forEach((b) => (b.state = "whole"));
    if (belts.some((b) => b.state !== "whole")) return; // one failure at a time: two of three must hold
    const b = belts[i];
    b.state = "cut";
    b.t = 0;
    vy -= 5.5;
    va += (1 - i) * -0.5;
    vh += 5;
    if (i === leader) leader = (i + 1) % 3;
    mark();
    on.cut(i, leader);
  };

  // Which whole belt is under the pointer, if any.
  const belt = (x: number, y2: number) => {
    ray.setFromCamera(at.set(x, y2), camera);
    return belts.findIndex((b) => {
      // The belts are flat and face us, so a plane test is enough.
      const t = -ray.ray.origin.z / ray.ray.direction.z;
      const wx = ray.ray.origin.x + ray.ray.direction.x * t;
      const wy = ray.ray.origin.y + ray.ray.direction.y * t;
      return b.state === "whole" && Math.abs(wx - X[belts.indexOf(b)]) < 0.8 && wy > DECK;
    });
  };

  return {
    scene,
    camera,
    shift: (aspect) => (aspect > 1.2 ? [0.185, -0.08] : [0, -0.1]),
    fit(aspect) {
      const half = aspect < 1.2 ? 5.3 : Math.max(6.4, 5.0 * aspect);
      camera.position.set(-2.6, 2.6, half / aspect / Math.tan((camera.fov * Math.PI) / 360));
      camera.lookAt(0, 0.45, 0);
    },
    step(dt, time, still) {
      frozen = still;
      px = damp(px, tx, 3, dt);
      const down = belts.findIndex((b) => b.state === "cut");
      const lean = down < 0 ? 0 : (down - 1) * -0.075;
      const sag = down < 0 ? 0 : -0.28;
      if (still) {
        y = sag; a = lean; vy = va = hop = vh = 0;
      } else {
        for (let k = 0; k < 3; k++) {
          const h = dt / 3;
          vy += ((sag - y) * 95 - vy * 7) * h; y += vy * h;
          va += ((lean - a) * 60 - va * 5) * h; a += va * h;
          vh += -26 * h; hop += vh * h;
          if (hop < 0) { hop = 0; vh = vh < -1.2 ? -vh * 0.32 : 0; }
        }
      }
      const idle = still ? 0 : Math.sin(time * 0.8) * 0.007;
      tray.position.y = DECK + y;
      tray.rotation.z = a + idle;
      for (let k = 0; k < home.length; k++) {
        const j = home[k];
        const own = hop * (0.5 + ((k * 37) % 10) / 14);
        jobs.setMatrixAt(k, m.compose(p.set(j[0], j[1] + own, j[2]), q.setFromEuler(e.set(own * 0.3, j[3], own * 0.24)), one));
      }
      jobs.instanceMatrix.needsUpdate = true;

      belts.forEach((b, i) => {
        if (b.state !== "whole") b.t = still ? 0.9 : b.t + dt;
        const ax = X[i] * Math.cos(tray.rotation.z);
        const ay = DECK + y - 0.25 + X[i] * Math.sin(tray.rotation.z);
        const sway = still ? 0 : Math.sin(time * 0.9 + i) * 0.03;
        if (b.state === "cut" && b.t > 1.9) {
          b.state = "new";
          b.t = 0;
          mark();
        }
        if (b.state === "new" && b.t > 0.75) {
          b.state = "whole";
          vy -= 1.4;
          on.healed();
        }
        const t = b.t;
        // Upper half: straight down to the deck, whipping up and away when cut, then fed back in.
        const bottom = b.state === "cut" ? CUT + smooth(t, 0.05, 0.8) * (TOP - CUT) : b.state === "new" ? TOP + (ay - TOP) * (1 - (1 - Math.min(1, t / 0.7)) ** 3) : ay;
        const whip = b.state === "cut" ? Math.exp(-t * 2.4) * 0.9 : b.state === "new" ? (1 - Math.min(1, t / 0.7)) * 0.4 : 0;
        b.upper.mesh.visible = TOP - bottom > 0.4;
        b.upper.update((k, n, o) => {
          const u = k / (n - 1);
          o[0] = X[i] + (ax - X[i]) * u + sway * Math.sin(u * Math.PI);
          o[1] = TOP + (bottom - TOP) * u;
          o[2] = whip * Math.sin(u * 7 - t * 22) * u * u;
          o[3] = 1; o[4] = o[5] = 0;
        });
        // Lower half: folds forward over the jobs, then is drawn away.
        const limp = b.state === "cut";
        b.lower.mesh.visible = limp;
        if (limp) {
          const fall = 1 - Math.exp(-t * 5);
          const long = (CUT - ay) * (1 - smooth(t, 1.2, 1.85) * 0.98);
          let cy = ay, cz = 0;
          b.lower.update((k, n, o) => {
            if (k === 0) { cy = ay; cz = 0; }
            const u = k / (n - 1);
            const ang = fall * (Math.max(0, u - 0.28) * 4.1);
            const s = long / (n - 1);
            if (k) { cy += Math.cos(ang) * s; cz += Math.sin(ang) * s; }
            o[0] = ax; o[1] = cy; o[2] = cz;
            o[3] = 1; o[4] = o[5] = 0;
          });
        }
      });
      rig.rotation.y = px * 0.12;
    },
    cut(i) {
      cut(i);
      this.changed?.();
    },
    point(x, y2) {
      tx = x;
      return belt(x, y2) >= 0 ? "pointer" : "";
    },
    tap(x, y2) {
      const hit = belt(x, y2);
      if (hit >= 0) cut(hit);
    },
    leave() {
      tx = 0;
    },
  };
}

/* ---------------------------------------------------------------- tagalong */

export type PointScene = StageScene & { aim(i: number): void };

// Terms on the board, in board units: [text, x, y, width]
const TERMS: [string, number, number, number][] = [
  ["(x + 3)", -3.25, 1.0, 2.5],
  ["(x − 2)", -0.55, 1.0, 2.5],
  ["(x + 3)", -1.9, -1.0, 2.5],
  ["x − 2", 3.7, 0, 1.85],
];

/** A blackboard, and a belt that points at one term on it. */
export function pointScene(on: { aim(i: number): void }): PointScene {
  const { scene, camera } = baseScene();
  const rig = new Group();
  scene.add(rig);
  const BW = 11, BH = 5.6, S = 150;
  const canvas = document.createElement("canvas");
  canvas.width = BW * S;
  canvas.height = BH * S;
  const c = canvas.getContext("2d")!;
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  let shown = -1;
  const paint = (hot: number) => {
    if (hot === shown) return;
    shown = hot;
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    c.globalCompositeOperation = "source-over";
    c.fillStyle = "#1d2a26";
    c.fillRect(0, 0, canvas.width, canvas.height);
    // Old chalk, wiped.
    for (let i = 0; i < 26; i++) {
      c.strokeStyle = `rgba(226,236,230,${0.012 + rnd() * 0.02})`;
      c.lineWidth = 40 + rnd() * 90;
      c.beginPath();
      const y = rnd() * canvas.height;
      c.moveTo(rnd() * canvas.width * 0.5, y);
      c.quadraticCurveTo(canvas.width * 0.5, y + (rnd() - 0.5) * 300, canvas.width * (0.5 + rnd() * 0.5), y + (rnd() - 0.5) * 160);
      c.stroke();
    }
    const X = (x: number) => (x + BW / 2) * S, Y = (y: number) => (BH / 2 - y) * S;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `italic 400 ${S * 0.92}px Georgia, "Times New Roman", serif`;
    TERMS.forEach(([t, x, y], i) => {
      c.fillStyle = i === hot ? "#f2c35c" : "#eef2ea";
      c.fillText(t, X(x), Y(y));
    });
    c.strokeStyle = c.fillStyle = "#eef2ea";
    c.lineCap = "round";
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(X(-4.6), Y(0.02));
    c.lineTo(X(0.8), Y(-0.02));
    c.stroke();
    c.fillText("=", X(1.85), Y(0));
    // Chalk is dusty: knock small holes in everything drawn so far.
    c.fillStyle = "rgba(29,42,38,.55)";
    for (let i = 0; i < 15000; i++) c.fillRect(rnd() * canvas.width, rnd() * canvas.height, 1 + rnd() * 2.4, 1 + rnd() * 2);
    if (hot >= 0) {
      const [, x, y, w] = TERMS[hot];
      c.strokeStyle = "#f2c35c";
      c.lineWidth = 6;
      c.beginPath();
      c.ellipse(X(x), Y(y), (w / 2 + 0.06) * S, 0.66 * S, -0.03, 0.2, Math.PI * 2 + 0.05);
      c.stroke();
    }
    tex.needsUpdate = true;
  };
  paint(0);
  const frame = new Mesh(new RoundedBoxGeometry(BW + 0.5, BH + 0.5, 0.4, 4, 0.1), new MeshPhysicalMaterial({ color: "#d9b27c", roughness: 0.55, clearcoat: 0.2 }));
  frame.position.z = -0.26;
  const face = new Mesh(new PlaneGeometry(BW, BH), new MeshStandardMaterial({ map: tex, roughness: 0.92 }));
  face.position.z = -0.045;
  const ledge = new Mesh(new BoxGeometry(BW + 0.5, 0.16, 0.7), frame.material);
  ledge.position.set(0, -BH / 2 - 0.2, 0.12);
  for (const o of [frame, face, ledge]) {
    o.receiveShadow = o.castShadow = true;
    rig.add(o);
  }
  face.castShadow = false;
  const mat = cottonMaterial();
  const belt = new Belt({ n: 220, material: mat, width: 0.8, thickness: 0.15 });
  belt.embroider({ text: "“THIS”", at: -0.3, size: 0.52 });
  belt.embroider({ text: "“THIS”", at: -0.3, size: 0.52, flip: true });
  const [below, above] = belt.mesh.children;
  rig.add(belt.mesh);

  let hot = 0, px = 0, tx = 0;
  // Top terms are pointed at from above and the rest from below, so the belt never covers its neighbours.
  let from = 1;
  const tip = new Vector3(TERMS[0][1], 1.6, 0.7), vel = new Vector3(), goal = new Vector3();
  const ray = new Raycaster(), at = new Vector2();
  const aim = (i: number) => {
    if (i === hot) return;
    hot = i;
    paint(i);
    on.aim(i);
  };
  return {
    scene,
    camera,
    theme: (dark) => setTint(mat, dark ? WHITE : BLACK),
    fit(aspect) {
      const half = aspect < 1.3 ? 6.6 : Math.max(6.5, 3.9 * aspect);
      const d = half / aspect / Math.tan((camera.fov * Math.PI) / 360);
      camera.position.set(-0.22 * d, 0.06 * d, d * 0.97);
      camera.lookAt(0, -0.55, 0);
    },
    step(dt, time, still) {
      px = damp(px, tx, 3, dt);
      const [, x, y] = TERMS[hot];
      const side = y > 0.5 ? 1 : -1;
      from = still ? side : damp(from, side, 7, dt);
      goal.set(x + 0.1, y + side * 0.66, 0.42 + (still ? 0 : Math.sin(time * 1.7) * 0.05));
      above.visible = from > 0;
      below.visible = !above.visible;
      if (still) tip.copy(goal);
      else {
        vel.addScaledVector(goal.clone().sub(tip), 70 * dt).multiplyScalar(Math.exp(-9 * dt));
        tip.addScaledVector(vel, dt);
      }
      const sx = tip.x * 0.4 + 5.2, sy = 9 * from, sz = 7;
      belt.update((i, n, o) => {
        const u = i / (n - 1), v = 1 - u;
        const ax = sx, ay = 4.8 * from, az = 5.4, bx = tip.x + 1.3, by = tip.y + 1.9 * from, bz = 2.2;
        const w0 = v * v * v, w1 = 3 * v * v * u, w2 = 3 * v * u * u, w3 = u * u * u;
        o[0] = sx * w0 + ax * w1 + bx * w2 + tip.x * w3;
        o[1] = sy * w0 + ay * w1 + by * w2 + tip.y * w3;
        o[2] = sz * w0 + az * w1 + bz * w2 + tip.z * w3;
        const roll = Math.sin(u * Math.PI) * 0.5;
        o[3] = Math.cos(roll);
        o[4] = 0;
        o[5] = Math.sin(roll);
      });
      rig.rotation.y = px * 0.07;
    },
    aim(i) {
      aim(i);
      this.changed?.();
    },
    point(x, y) {
      tx = x;
      ray.setFromCamera(at.set(x, y), camera);
      const hit = ray.intersectObject(face)[0];
      if (!hit) return "";
      const p = rig.worldToLocal(hit.point);
      let best = -1, d = 1.5;
      TERMS.forEach(([, X, Y, w], i) => {
        const k = Math.hypot(Math.max(0, Math.abs(p.x - X) - w / 2), (p.y - Y) * 0.9);
        if (k < d) { d = k; best = i; }
      });
      if (best >= 0) aim(best);
      return "pointer";
    },
    tap(x, y) {
      this.point?.(x, y, "move");
    },
    leave() {
      tx = 0;
    },
  };
}
