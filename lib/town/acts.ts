import * as THREE from "three";
import type { Goal } from "./scene";
import { Kit, C } from "./kit";
import { H, wire } from "./plan";

type Ctx = { S: THREE.Scene; parts: Record<string, THREE.Group>; reduced: boolean; say: (name: string, text: string) => void; stale: () => void };
type Tween = { t: number; len: number; fn: (k: number) => void; done?: () => void; tag: string };

const ease = (k: number) => k * k * (3 - 2 * k);
const clamp = (k: number) => Math.max(0, Math.min(1, k));
const glow = (color: string, r: number, power = 2.2) =>
  new THREE.Mesh(
    new THREE.SphereGeometry(r, 16, 12),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: power, roughness: 0.4 }),
  );

/** What happens at each building: the parts that move by themselves, and the parts a visitor sets going. */
export function makeActs({ S, parts, reduced, say, stale }: Ctx) {
  // ---- a very small tween list on the scene's own clock
  let tweens: Tween[] = [];
  const tween = (tag: string, len: number, fn: (k: number) => void, done?: () => void, delay = 0) => {
    if (reduced) {
      fn(1);
      done?.();
      return;
    }
    tweens.push({ t: -delay, len, fn, done, tag });
  };
  const stop = (tag: string) => (tweens = tweens.filter((w) => w.tag !== tag));
  const add = <T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0) => {
    o.position.set(x, y, z);
    S.add(o);
    return o;
  };
  const clay = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
  const model = (fn: (k: Kit) => void) => {
    const k = new Kit();
    fn(k);
    const b = k.pack().solid!;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(b.pos, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(b.nor, 4, true));
    g.setAttribute("color", new THREE.BufferAttribute(b.col, 4, true));
    const m = new THREE.Mesh(g, clay);
    m.receiveShadow = true;
    return m;
  };
  const picture = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d")!);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };

  // ---- Veto: a cart comes up the quay to the gate
  const GX = 1.2;
  const gateDown = H[0] + 0.03;
  const lamp = add(glow("#e9dcc2", 0.095, 0.5), GX, H[0] + 2.38, 11.8);
  const lampMat = lamp.material as THREE.MeshStandardMaterial;
  const light = (c: string, power: number) => (lampMat.color.set(c), lampMat.emissive.set(c), (lampMat.emissiveIntensity = power));
  const cart = add(
    model((k) => {
      k.box(0.62, 0.1, 0.46, C.wood, { y: 0.2 });
      k.box(0.44, 0.34, 0.34, C.brass, { y: 0.3 });
      k.box(0.46, 0.05, 0.36, C.white, { y: 0.45 });
      for (const s of [-1, 1]) k.cyl(0.17, 0.17, 0.05, C.dark, { x: s * 0.02, y: 0.17, z: s * 0.28 - 0.025 * s, rx: Math.PI / 2, seg: 16 });
      k.at(0, 0, 0.62, 0, () => k.person(0, 0, 0, C.teal, 2.5));
      for (const s of [-1, 1]) k.box(0.03, 0.03, 0.6, C.dark, { x: s * 0.2, y: 0.36, z: 0.4 });
    }),
    GX,
    H[0] + 0.03,
    12.75,
  );
  cart.castShadow = true;
  // The verdict, stamped over the cart: a tick, a cross or a question.
  const INKS = { yes: "#2f8f5b", no: "#c2391f", ask: "#d98a12", back: "#c2391f" };
  const seal = (name: keyof typeof INKS) =>
    picture(192, 192, (c) => {
      c.fillStyle = "#fffaf0";
      c.beginPath();
      c.arc(96, 96, 92, 0, 7);
      c.fill();
      c.fillStyle = INKS[name];
      c.beginPath();
      c.arc(96, 96, 80, 0, 7);
      c.fill();
      c.strokeStyle = c.fillStyle = "#fffaf0";
      c.lineWidth = 19;
      c.lineCap = c.lineJoin = "round";
      c.beginPath();
      if (name === "yes") [c.moveTo(58, 100), c.lineTo(86, 128), c.lineTo(136, 68)];
      else if (name === "no") [c.moveTo(66, 66), c.lineTo(126, 126), c.moveTo(126, 66), c.lineTo(66, 126)];
      else if (name === "back")
        [
          c.arc(100, 106, 32, -Math.PI / 2, Math.PI / 2),
          c.lineTo(66, 138),
          c.moveTo(100, 74),
          c.lineTo(58, 74),
          c.moveTo(76, 54),
          c.lineTo(56, 74),
          c.lineTo(76, 94),
        ];
      else {
        c.font = "bold 128px Georgia, serif";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText("?", 96, 104);
      }
      if (name !== "ask") c.stroke();
    });
  const seals = Object.fromEntries(
    (["yes", "no", "ask"] as const).map((name) => {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: seal(name), toneMapped: false }));
      m.visible = false;
      cart.add(m);
      return [name, m];
    }),
  );
  const stamp = (which: string | null) => {
    for (const [name, m] of Object.entries(seals)) m.visible = name === which;
    if (which)
      tween("veto", 0.32, (k) => {
        seals[which].scale.setScalar(0.62 * (1 + (1 - k) * 0.7));
        seals[which].position.set(0, 1.25, 0);
      });
  };
  const gate = (k: number) => {
    parts.gate.position.y = gateDown + k * 1.62;
    stale();
  };
  const walk = (a: number, b: number) => (k: number) => {
    const z = a + (b - a) * k;
    cart.position.z = z;
    // Beyond the gate the road climbs the stair.
    cart.position.y = H[0] + 0.03 + clamp((10.5 - z) / 2.4) * (H[1] - H[0]);
    cart.scale.setScalar(clamp((z - 7.4) / 0.7));
    stale();
  };
  const through = (line: string) => {
    light("#2f9e63", 1.5);
    stamp("yes");
    say("veto", line);
    tween("veto", 0.55, (k) => gate(ease(k)));
    tween("veto", 1.9, (k) => walk(12.3, 7.4)(ease(k)), undefined, 0.35);
    tween("veto", 0.5, (k) => gate(1 - ease(k)), undefined, 1.6);
  };
  // A verdict belongs to the visit: once the visitor walks on, the gate goes back to waiting.
  let judged = false;
  let away = 0;
  const rest = () => {
    judged = false;
    stop("veto");
    gate(0);
    light("#e9dcc2", 0.5);
    stamp(null);
    walk(13, 12.3)(0);
    say("veto", "");
  };
  const veto = (what: string) => {
    judged = true;
    away = 0;
    stop("veto");
    if (what === "approve") return through("You approved it, so the refund goes through.");
    if (what === "refuse" || what === "blocked") {
      gate(0);
      light("#d8321f", 1.5);
      stamp("no");
      say("veto", what === "blocked" ? "Blocked. $900 is over the limit, so the refund never runs." : "You said no. The refund never runs.");
      tween("veto", 0.8, (k) => walk(12.3, 13)(ease(k)), undefined, 0.5);
      return;
    }
    gate(0);
    light("#e9dcc2", 0.5);
    stamp(null);
    say("veto", "Checking the rules.");
    cart.scale.setScalar(1);
    tween(
      "veto",
      0.7,
      (k) => walk(13, 12.3)(ease(k)),
      () => {
        if (what === "allow") through("Allowed. Looking up an order is safe, so it runs.");
        else if (what === "ask") {
          light("#f0a020", 1.5);
          stamp("ask");
          say("veto", "Waiting. A $250 refund needs a person to say yes.");
        } else veto("blocked");
      },
    );
  };

  // ---- TagAlong: the board, a pointer, and a voice in the student's ear
  const TERMS: Record<string, { x: number; y: number; w: number; h: number; hears: string }> = {
    top: { x: -0.52, y: 0.25, w: 0.74, h: 0.36, hears: "the x plus 3 on top" },
    bottom: { x: -0.52, y: -0.22, w: 0.74, h: 0.36, hears: "the x minus 1 underneath" },
    two: { x: 0.55, y: 0.01, w: 0.34, h: 0.4, hears: "the 2 on the right" },
  };
  const BX = -7.6;
  const BY = H[0] + 1.345;
  const BZ = 9.9 - 1.235;
  const chalk = picture(1024, 440, (c) => {
    c.fillStyle = "#223f35";
    c.fillRect(0, 0, 1024, 440);
    c.fillStyle = "#fbf3e2";
    c.strokeStyle = "#fbf3e2";
    c.lineWidth = 8;
    c.font = "italic 128px Georgia, serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("x + 3", 294, 112);
    c.fillText("x − 1", 294, 318);
    c.beginPath();
    c.moveTo(130, 215);
    c.lineTo(458, 215);
    c.stroke();
    c.fillText("=", 580, 212);
    c.fillText("2", 742, 212);
  });
  const board = add(new THREE.Mesh(new THREE.PlaneGeometry(2.42, 1.04), new THREE.MeshStandardMaterial({ map: chalk, roughness: 0.95 })), BX, BY, BZ);
  board.receiveShadow = true;
  const mark = add(
    new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: "#ffc658", transparent: true, opacity: 0 })),
    BX,
    BY,
    BZ + 0.012,
  );
  const dot = add(glow("#ff6a4a", 0.045, 3), BX, BY, BZ + 0.05);
  dot.visible = false;
  const student = new THREE.Vector3(BX, H[0] + 0.72, 9.9 + 0.26);
  const rings = [0, 1, 2].map(() => {
    const m = add(
      new THREE.Mesh(new THREE.TorusGeometry(1, 0.045, 6, 40), new THREE.MeshBasicMaterial({ color: "#ffd98a", transparent: true, opacity: 0 })),
      student.x,
      student.y,
      student.z,
    );
    m.rotation.x = -0.55;
    return m;
  });
  const point = (id: string) => {
    const t = TERMS[id];
    if (!t) return;
    stop("tag");
    const from = dot.visible ? dot.position.clone() : new THREE.Vector3(BX + 1.1, BY - 0.42, BZ + 0.05);
    dot.visible = true;
    say("tagalong", "The teacher points: “this”.");
    const op = mark.material as THREE.MeshBasicMaterial;
    op.opacity = 0;
    tween(
      "tag",
      0.4,
      (k) => dot.position.lerpVectors(from, new THREE.Vector3(BX + t.x, BY + t.y, BZ + 0.05), ease(k)),
      () => {
        mark.position.set(BX + t.x, BY + t.y, BZ + 0.012);
        mark.scale.set(t.w, t.h, 1);
        say("tagalong", `The student hears: “${t.hears}”.`);
        tween("tag", 0.25, (k) => (op.opacity = 0.42 * k));
        rings.forEach((r, i) =>
          tween(
            "tag",
            1.3,
            (k) => {
              r.scale.setScalar(0.14 + k * 0.62);
              (r.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.95;
            },
            undefined,
            i * 0.24,
          ),
        );
      },
    );
  };
  mark.scale.set(0.001, 0.001, 1);

  // ---- Forge: one lit tower hands work to six kilns
  const TZ = [2.4, 0, -2.4];
  const beacons = TZ.map((z) => add(glow("#ff9422", 0.29, 0), 10.25, H[0] + 4.74, z));
  const halo = add(new THREE.PointLight("#ff9a3c", 14, 7, 1.7), 10.7, H[0] + 4.9, TZ[0]);
  const kilns = Array.from({ length: 6 }, (_, i) => add(glow("#ffa648", 0.12, 0), 12.52, H[0] + 0.13, 3.1 - i * 1.24));
  const heat = kilns.map(() => 0);
  let leader = 0;
  let alive = [true, true, true];
  let fired = 0;
  const parcel = () =>
    new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.24, 0.24),
      new THREE.MeshStandardMaterial({ color: "#ffbf4d", emissive: "#ff9a1f", emissiveIntensity: 0.55, roughness: 0.6 }),
    );
  const jobs = Array.from({ length: 7 }, () => ({ m: add(parcel(), 0, -9, 0), from: 0, to: 0, k: 2 }));
  // Smoke over a tower that has gone out, and a soft glow round the one that is lit.
  const soft = picture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,.45)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const puffs = Array.from({ length: 6 }, () => {
    const m = add(
      new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: "#4d4644", transparent: true, opacity: 0, depthWrite: false })),
      0,
      -9,
      0,
    );
    return m;
  });
  const aura = add(
    new THREE.Sprite(
      new THREE.SpriteMaterial({ map: soft, color: "#ff8a1c", transparent: true, opacity: 0.75, depthWrite: false, toneMapped: false }),
    ),
    10.45,
    H[0] + 4.74,
    TZ[0],
  );
  aura.scale.setScalar(2.1);
  // Jobs wait in line on the roof, in front of whichever tower is lit.
  const line0 = Array.from({ length: 7 }, (_, i) => add(parcel(), 11.32, H[0] + 1.94, TZ[0] - i * 0.4));
  let step = 0;
  let told = false;
  const show = () => {
    beacons.forEach((b, i) => {
      const m = b.material as THREE.MeshStandardMaterial;
      const lit = alive[i] && i === leader;
      m.emissiveIntensity = lit ? 1.5 : 0;
      m.color.set(lit ? "#ff9422" : alive[i] ? "#d9c3a0" : "#4a3a34");
    });
    halo.position.z = TZ[Math.max(0, leader)];
    halo.intensity = leader < 0 ? 0 : 7;
    aura.visible = leader >= 0;
    aura.position.z = halo.position.z;
  };
  show();
  const cut = () => {
    if (leader < 0) return;
    // One tower is always left standing.
    if (alive.filter(Boolean).length < 2) {
      told = true;
      return say("forge", "Only one tower is up. Give the others a moment to relight.");
    }
    const gone = leader;
    alive[gone] = false;
    leader = -1;
    show();
    say("forge", "The leader is out.");
    // The real median failover is 145 ms, so that is how long the dark lasts here.
    tween(
      "forge",
      0.145,
      () => {},
      () => {
        leader = [1, 2, 0][gone];
        if (!alive[leader]) leader = alive.findIndex(Boolean);
        show();
        say("forge", "The next tower took over in 145 ms. No job was lost.");
      },
    );
    tween(
      "back",
      4.2,
      () => {},
      () => {
        alive[gone] = true;
        show();
        if (told && alive.every(Boolean)) {
          told = false;
          say("forge", "All three towers are ready again.");
        }
      },
    );
  };

  // ---- DeltaLedger: two filings side by side
  const page = (marks: number[]) =>
    picture(360, 480, (c) => {
      c.fillStyle = "#fffaf0";
      c.fillRect(0, 0, 360, 480);
      c.fillStyle = "#2f5140";
      c.fillRect(34, 36, 170, 20);
      for (let i = 0; i < 12; i++) {
        c.fillStyle = marks.includes(i) ? "#e0a84e" : "#cbbd9f";
        const w = marks.includes(i) ? 292 : 292 - ((i * 53) % 110);
        c.fillRect(34, 84 + i * 31, w, marks.includes(i) ? 19 : 11);
      }
    });
  const sheets = [
    [-1, [3, 8]],
    [1, [3, 8]],
  ].map(([s, marks]) => {
    const m = add(
      new THREE.Mesh(
        new THREE.BoxGeometry(1.25, 1.66, 0.05),
        [0, 1, 2, 3, 4, 5].map(
          (f) => new THREE.MeshStandardMaterial(f === 4 ? { map: page(marks as number[]), roughness: 0.9 } : { color: "#e9dcc2" }),
        ),
      ),
      -3.4 + (s as number) * 0.78,
      H[2] + 1.12,
      0.72,
    );
    m.rotation.x = -0.62;
    m.castShadow = true;
    return m;
  });
  const threads = [0, 1].map((i) => {
    const y = H[2] + 1.12 + (i ? -0.17 : 0.34);
    const z = 0.72 + 0.12 + (i ? 0.16 : -0.2);
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-4.1, y, z),
      new THREE.Vector3(-3.4, y + 0.85, z + 0.35),
      new THREE.Vector3(-2.7, y, z),
    );
    return add(
      new THREE.Mesh(
        new THREE.TubeGeometry(curve, 28, 0.024, 7),
        new THREE.MeshStandardMaterial({ color: i ? "#cf4a34" : "#d9a441", emissive: i ? "#cf4a34" : "#d9a441", emissiveIntensity: 0.5 }),
      ),
    );
  });

  // ---- Deep Research: one light goes out to three telescopes and one comes back
  const top = new THREE.Vector3(-7.8, H[4] + 4.25, -8);
  const scopes = [0, 1, 2].map((i) => parts[`scope${i}`].position.clone().add(new THREE.Vector3(0.5, 0.95, 0.3)));
  const asks = scopes.map(() => add(glow("#ffd27a", 0.13, 3), top.x, top.y, top.z));
  const answer = add(glow("#fff1c9", 0.2, 3), top.x, top.y, top.z);

  // ---- Meeting Intelligence: pages rise from the table and settle into a stack
  const paper = new THREE.MeshStandardMaterial({ color: "#fffaf0", roughness: 0.9, side: THREE.DoubleSide });
  const leaves = Array.from({ length: 9 }, () => add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.012, 0.4), paper), 0, -9, 0));

  // ---- Chatify
  const line = wire();

  // ---- Sidekick: a piece of work, and the verdict that hangs over it
  const verdicts = (["back", "yes"] as const).map((name) => {
    const m = add(new THREE.Sprite(new THREE.SpriteMaterial({ map: seal(name), toneMapped: false })), 0, -9, 0);
    m.scale.setScalar(0.5);
    return m;
  });
  const work = parts.work;

  // ---- Stock Picker
  const STALLS = [
    [8.6, 11.1],
    [10.9, 10.7],
    [10.9, 8.6],
  ];

  let arrive = 0;
  let beam = 0;
  const DOCKS = [
    [15.7, 5.6, 1.75],
    [15.6, 1.2, 1.5],
    [15.7, -3.2, 1.68],
  ];
  const lift: Record<string, number> = { schoolroof: 0, archiveroof: 0 };

  // A boat answers when its job is pointed at.
  const wave = [0, 0, 0, 0];
  const hail = (i: number) => {
    stop("boat");
    tween("boat", 1.1, (k) => (wave[i] = Math.sin(k * Math.PI)));
  };

  return {
    beam: () => beam,
    run(name: string, value: string) {
      if (name === "veto") veto(value);
      else if (name === "tagalong") point(value);
      else if (name === "forge") cut();
      else if (name === "boat") hail(Number(value));
    },
    frame(t: number, dt: number, at: string, goal: Goal) {
      if (tweens.length) {
        const now = tweens;
        tweens = [];
        for (const w of now) {
          w.t += dt;
          if (w.t >= 0) w.fn(clamp(w.t / w.len));
          if (w.t >= w.len) w.done?.();
          else tweens.push(w);
        }
      }
      away = at === "veto" ? 0 : away + dt;
      if (judged && away > 1) rest();
      const toward = (a: number, b: number, rate: number) => (reduced ? b : a + (b - a) * (1 - Math.exp(-dt * rate)));

      // Roofs lift off the rooms that are being visited.
      for (const [roof, place] of [
        ["schoolroof", "tagalong"],
        ["archiveroof", "deltaledger"],
      ]) {
        const to = at === place ? 1 : 0;
        if (Math.abs(lift[roof] - to) < 0.002) {
          if (lift[roof] === to) continue;
          lift[roof] = to;
        } else lift[roof] = toward(lift[roof], to, 4.5);
        const g = parts[roof];
        const base = roof === "schoolroof" ? H[0] : H[2];
        g.position.y = base + lift[roof] * 3.4;
        g.scale.setScalar(Math.max(0.0001, 1 - ease(clamp((lift[roof] - 0.35) / 0.6))));
        g.visible = lift[roof] < 0.97;
        stale();
      }

      // Forge: jobs hop from the lit tower to the kilns.
      fired += dt;
      if (leader >= 0 && fired > 0.42 && !reduced) {
        const j = jobs.find((x) => x.k > 1);
        if (j) {
          fired = 0;
          step = 1;
          j.from = leader;
          j.to = Math.floor(Math.random() * 6);
          j.k = 0;
        }
      }
      for (const j of jobs) {
        if (j.k > 1) continue;
        j.k += dt / 0.95;
        const k = Math.min(1, j.k);
        j.m.position.set(
          10.25 + 2.2 * k,
          H[0] + 4.74 * (1 - k) + 0.15 + Math.sin(k * Math.PI) * 1.5,
          TZ[j.from] + (3.1 - j.to * 1.24 - TZ[j.from]) * k,
        );
        j.m.rotation.set(k * 4, k * 5, 0);
        if (j.k >= 1) {
          heat[j.to] = 1;
          j.k = 2;
          j.m.position.y = -9;
        }
      }
      step = Math.max(0, step - dt / 0.35);
      if (leader >= 0)
        line0.forEach((m, i) => {
          // The line forms toward the middle of the roof, so it never runs off the end.
          const way = TZ[leader] > 0 ? -1 : 1;
          const spot = leader === 1 ? (i - 3) * 0.4 : TZ[leader] + way * (i + ease(step)) * 0.4;
          m.position.z = toward(m.position.z, spot, 6);
        });
      const dark = alive.indexOf(false);
      puffs.forEach((m, i) => {
        const k = (t * 0.45 + i / 6) % 1;
        const mat = m.material as THREE.SpriteMaterial;
        mat.opacity = dark < 0 || reduced ? 0 : Math.sin(k * Math.PI) * 0.95;
        if (dark >= 0) m.position.set(10.25 + k * 0.5, H[0] + 4.9 + k * 2, TZ[dark] + Math.sin(i * 4 + k * 3) * 0.2);
        m.scale.setScalar(0.9 + k * 1.7);
      });
      kilns.forEach((m, i) => {
        heat[i] = Math.max(0, heat[i] - dt * 0.7);
        (m.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.25 + heat[i] * 3.2;
      });

      // DeltaLedger: the cited thread stays, the unsupported one fades.
      const d = reduced ? 0.7 : (t * 0.22) % 1;
      threads[0].scale.setScalar(1);
      (threads[0].material as THREE.MeshStandardMaterial).emissiveIntensity = 0.35 + 0.35 * Math.sin(t * 2);
      threads[1].visible = d > 0.2 && d < 0.6;
      threads.forEach((x) => (x.visible = x.visible && lift.archiveroof > 0.6) || (x === threads[0] && (x.visible = lift.archiveroof > 0.6)));
      sheets.forEach((x) => (x.visible = lift.archiveroof > 0.05));

      const r = reduced ? 0.3 : (t * 0.2) % 1;
      asks.forEach((m, i) => {
        const k = r < 0.5 ? ease(clamp(r / 0.34 - i * 0.12)) : 1 - ease(clamp((r - 0.55) / 0.3 - i * 0.08));
        m.position.lerpVectors(top, scopes[i], k);
        m.position.y += Math.sin(k * Math.PI) * 0.7;
        m.visible = r < 0.93;
      });
      answer.scale.setScalar(r > 0.84 ? 0.4 + Math.sin(((r - 0.84) / 0.16) * Math.PI) * 1.2 : 0.4);

      leaves.forEach((m, i) => {
        const k = reduced ? i / 9 : (t * 0.13 + i / 9) % 1;
        const a = i * 2.4 + k * 5;
        const out = Math.sin(k * Math.PI) * 0.5;
        m.position.set(1.8 + Math.cos(a) * out, H[2] + 0.72 + Math.sin(k * Math.PI) * 0.72, -4.6 + Math.sin(a) * out);
        m.rotation.set(Math.sin(k * Math.PI) * 0.5, a * 0.6 * (1 - k), Math.sin(k * Math.PI) * 0.4);
      });

      [0, 1].forEach((i) => {
        const k = reduced ? 0.3 + i * 0.4 : ease(clamp(((t * 0.16 + i * 0.5) % 1) / 0.8));
        line.getPoint(i ? 1 - k : k, parts[`note${i}`].position);
      });

      // Sidekick: sent back once in red, then passed in green.
      const s = reduced ? 0.95 : (t * 0.15) % 1;
      const x =
        s < 0.2 ? ease(s / 0.2) : s < 0.36 ? 1 : s < 0.52 ? 1 - ease((s - 0.36) / 0.16) : s < 0.62 ? 0 : s < 0.8 ? ease((s - 0.62) / 0.18) : 1;
      work.position.set(-5.75 + x * 1.1, H[1] + 0.58, 6.85);
      const good = s > 0.8;
      // Only up close: from afar the stamp is a red dot with no meaning.
      const close = at === "career-assistant";
      verdicts[0].visible = close && s > 0.2 && s < 0.5;
      verdicts[1].visible = close && good;
      for (const m of verdicts) m.position.set(work.position.x, H[1] + 1.46, 6.85);

      const f = reduced ? 2.9 : (t * 0.4) % 5;
      const i = Math.min(2, Math.floor(f));
      const n = Math.min(2, i + 1);
      const hop = ease(clamp((f - i - 0.6) / 0.4));
      const pick = f > 3 ? 1 : 0;
      const a = pick ? STALLS[2] : STALLS[i];
      const b = pick ? STALLS[1] : STALLS[n];
      const q = pick ? ease(clamp((f - 3) / 0.4)) : i === 2 ? 0 : hop;
      parts.flag.position.set(a[0] + (b[0] - a[0]) * q, H[0] + 1.42 + Math.sin(q * Math.PI) * 0.8, a[1] + (b[1] - a[1]) * q);
      parts.flag.rotation.y = 0.5 + Math.sin(t * 2.2) * 0.18;

      // Boats rock at their moorings. The last one is still on its way in.
      arrive = toward(arrive, at === "harbour" ? 1 : 0, 0.7);
      DOCKS.forEach(([bx, bz, ry], j) => {
        const g = parts[`boat${j}`];
        g.position.set(bx, Math.sin(t * 0.9 + j * 2) * 0.05 + wave[j] * 0.3, bz);
        g.scale.setScalar(1 + wave[j] * 0.14);
        g.rotation.set(Math.sin(t * 0.7 + j) * 0.03, ry, Math.sin(t * 0.8 + j * 1.7) * 0.025);
      });
      const g = parts.boat3;
      g.position.set(24.5 - arrive * 1.6, Math.sin(t * 0.9) * 0.06 + wave[3] * 0.3, 10.5 - arrive * 9.6 + Math.sin(t * 0.1) * 0.3);
      g.rotation.set(Math.sin(t * 0.7) * 0.04, 2.95 - arrive * 1.05, 0.05 + Math.sin(t * 0.8) * 0.03);

      g.scale.setScalar(1 + wave[3] * 0.14);

      beam = toward(beam, goal.to === "contact" && goal.mix > 0.5 ? 0.42 : 0, 3);
    },
  };
}
