import * as THREE from "three";
import type { Town } from "./build";
import { ISLES, PICK, VIEWS, type View } from "./plan";
import { solidMaterial, waterMaterial } from "./materials";
import { makeActs } from "./acts";

export type Goal = { from: string; to: string; mix: number };
type Pin = { name: string; el: HTMLElement };
type Cam = { x: number; y: number; z: number; d: number; az: number; el: number; up: number };
export type TownScene = ReturnType<typeof createScene>;

const KEYS = ["x", "y", "z", "d", "az", "el", "up"] as const;
const rad = Math.PI / 180;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export function createScene(
  canvas: HTMLCanvasElement,
  town: Town,
  opts: { reduced: boolean; night: boolean; say: (name: string, text: string) => void },
) {
  const { reduced } = opts;
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  R.shadowMap.enabled = true;
  R.shadowMap.type = THREE.PCFShadowMap;
  R.shadowMap.autoUpdate = false;
  R.toneMapping = THREE.NeutralToneMapping;

  const S = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(20, 1, 4, 420);
  const paper = new THREE.Color();
  S.background = paper;
  // A little air behind whatever the camera is looking at, so it stands out from the town.
  const air = new THREE.Fog(0xffffff, 100, 200);
  air.color = paper;
  S.fog = air;

  // ---- light. One sun or moon, sky and ground bounce, and a few lamps that come on at night.
  const sun = new THREE.DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(innerWidth < 760 ? 2048 : 4096);
  Object.assign(sun.shadow.camera, { left: -31, right: 31, top: 30, bottom: -30, near: 1, far: 95 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 3;
  const sky = new THREE.HemisphereLight();
  const fill = new THREE.DirectionalLight();
  fill.position.set(30, 12, -4);
  const lamps = [
    [-6.3, 5, 6],
    [0.2, 5, 6],
    [6.5, 5, 6],
    [0, 12.6, 5],
    [22.4, 3.2, 12.4],
    [13.6, 3.6, -11.2],
  ].map(([x, y, z]) => {
    const l = new THREE.PointLight("#ffab57", 0, 13, 1.6);
    l.position.set(x, y, z);
    return l;
  });
  S.add(sun, sky, fill, ...lamps);

  // ---- the model
  const solid = solidMaterial();
  const glass = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, emissive: "#ffb45e", emissiveIntensity: 0 });
  const parts: Record<string, THREE.Group> = {};
  for (const [name, part] of Object.entries(town)) {
    const group = new THREE.Group();
    for (const key of ["solid", "glass"] as const) {
      const b = part[key];
      if (!b) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(b.pos, 3));
      g.setAttribute("normal", new THREE.BufferAttribute(b.nor, 4, true));
      g.setAttribute("color", new THREE.BufferAttribute(b.col, 4, true));
      const mesh = new THREE.Mesh(g, key === "solid" ? solid : glass);
      mesh.castShadow = key === "solid";
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    group.position.set(part.at[0], part.at[1], part.at[2]);
    parts[name] = group;
    S.add(group);
  }

  // ---- water, with a mirrored render of the town in it
  const mirrorTarget = new THREE.WebGLRenderTarget(1024, 640, { samples: 2 });
  const mirror = new THREE.PerspectiveCamera();
  const flip = new THREE.Matrix4().makeScale(1, -1, 1);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(420, 420).rotateX(-Math.PI / 2), waterMaterial(mirrorTarget.texture, paper));
  const w = (water.material as THREE.ShaderMaterial).uniforms;
  const above = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.02)];
  S.add(water);
  let mirrored = true;

  function reflect() {
    mirror.matrixAutoUpdate = false;
    mirror.matrixWorldAutoUpdate = false;
    mirror.matrixWorld.multiplyMatrices(flip, cam.matrixWorld);
    mirror.matrixWorldInverse.copy(mirror.matrixWorld).invert();
    mirror.projectionMatrix.copy(cam.projectionMatrix);
    w.uMirror.value
      .set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1)
      .multiply(mirror.projectionMatrix)
      .multiply(mirror.matrixWorldInverse);
    if (!mirrored) return;
    water.visible = lighthouse.visible = false;
    R.clippingPlanes = above;
    R.toneMapping = THREE.NoToneMapping;
    R.setRenderTarget(mirrorTarget);
    R.render(S, mirror);
    R.setRenderTarget(null);
    R.toneMapping = THREE.NeutralToneMapping;
    R.clippingPlanes = [];
    water.visible = lighthouse.visible = true;
  }

  // ---- day and night are one number, so everything turns together
  const mixes = (() => {
    const pair = (a: string, b: string) => [new THREE.Color(a), new THREE.Color(b)] as const;
    return {
      paper: pair("#f6ead8", "#17233f"),
      sun: pair("#ffe2b4", "#a9bdf2"),
      sky: pair("#cfe0ff", "#7288cc"),
      ground: pair("#e7a27c", "#5a4258"),
      fill: pair("#ffd0b0", "#6a78bd"),
      deep: pair("#3f9a98", "#1d3f6b"),
      shallow: pair("#9fd6c4", "#3f7698"),
    };
  })();
  let night = opts.night ? 1 : 0;
  let nightTo = night;
  let shadowsStale = true;
  const lighthouse = new THREE.Mesh(
    new THREE.ConeGeometry(1.7, 15, 40, 1, true).translate(0, -7.5, 0).rotateZ(Math.PI / 2),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { k: { value: 0 } },
      // Faint, and faded along its length and toward its sides, so it reads as lit air and not as a shape.
      vertexShader:
        "varying float a;varying vec3 n,v;void main(){a=1.-abs(position.x)/15.;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}",
      fragmentShader:
        "varying float a;varying vec3 n,v;uniform float k;void main(){float side=abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(1.,.8,.5,pow(max(a,0.),1.5)*pow(side,2.6)*.3*k);}",
    }),
  );
  lighthouse.position.set(ISLES.contact[0], 5.35, ISLES.contact[1]);
  S.add(lighthouse);
  function applyLight() {
    const n = night;
    paper.lerpColors(...mixes.paper, n);
    sun.color.lerpColors(...mixes.sun, n);
    sun.intensity = lerp(3.5, 1.55, n);
    // The sun swings low across the harbour on its way out.
    sun.position.set(lerp(-5, 16, n), lerp(27, 26, n) - Math.sin(n * Math.PI) * 15, lerp(25, 19, n));
    sky.color.lerpColors(...mixes.sky, n);
    sky.groundColor.lerpColors(...mixes.ground, n);
    sky.intensity = lerp(1.55, 1.5, n);
    fill.color.lerpColors(...mixes.fill, n);
    fill.intensity = lerp(0.55, 0.45, n);
    glass.emissiveIntensity = Math.max(0, n - 0.25) * 2.1;
    lamps.forEach((l) => (l.intensity = Math.max(0, n - 0.3) * 46));
    w.uDeep.value.lerpColors(...mixes.deep, n);
    w.uShallow.value.lerpColors(...mixes.shallow, n);
    w.uNight.value = n;
    shadowsStale = true;
  }
  applyLight();

  // ---- the guided camera
  let goal: Goal = { from: "town", to: "town", mix: 0 };
  let phone = false;
  const drag = { az: 0, to: 0 };
  const hand = { x: 0, y: 0 };
  const near = {
    cur: { x: 0, y: 0, z: 0, d: 100, az: 45, el: 30, up: 0 } as Cam,
    vel: { x: 0, y: 0, z: 0, d: 0, az: 0, el: 0, up: 0 } as Cam,
    set: false,
  };

  const bleed = Number(document.documentElement.dataset.bleed) || 1;
  function framed(name: string): Cam {
    const v: View = VIEWS[name] ?? VIEWS.town;
    const wide = name === "town" || name === "rooftops" || name === "harbour";
    const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
    // Step back on a narrow window, and on a low one so the top sign clears the menu.
    // The still picture in globals.css (.town__still) is sized by this same rule, so the two line up exactly.
    const high = canvas.clientHeight;
    const low = name === "town" ? high / Math.max(high / 1.3, Math.min(high, 2 * high - 800)) : 1;
    const k = phone ? (name === "town" ? 2.2 : wide ? 1.95 : 2.1) : Math.max(1.62 / aspect, low);
    // A tall screen has the islands in its middle, not beside the text.
    const aside = phone && name === "town" ? 2 : 0;
    return { x: v.t[0] + aside, y: v.t[1], z: v.t[2], d: v.d * k, az: v.az, el: v.el, up: name === "town" ? -0.195 : 0.27 };
  }
  function wanted(): Cam {
    const a = framed(goal.from);
    const b = framed(goal.to);
    const k = goal.mix;
    const out = {} as Cam;
    for (const key of KEYS) out[key] = lerp(a[key], b[key], k);
    // Rise a little between two far places, so the eye keeps its bearings.
    out.d += Math.sin(k * Math.PI) * Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) * 0.9;
    out.az += drag.az + hand.x * 1.6;
    out.el += hand.y * 1.1;
    return out;
  }
  // A critically damped spring: starts gently, can be redirected mid-flight, never overshoots.
  function settle(to: Cam, dt: number) {
    if (reduced || !near.set) {
      Object.assign(near.cur, to);
      near.set = true;
      return;
    }
    const time = 0.42;
    const om = 2 / time;
    const x = om * dt;
    const ex = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    for (const key of KEYS) {
      const change = near.cur[key] - to[key];
      const temp = (near.vel[key] + om * change) * dt;
      near.vel[key] = (near.vel[key] - om * temp) * ex;
      near.cur[key] = to[key] + (change + temp) * ex;
    }
  }
  function place() {
    const c = near.cur;
    const W = canvas.clientWidth;
    const Hh = canvas.clientHeight;
    const a = c.az * rad;
    const e = c.el * rad;
    cam.position.set(c.x + Math.sin(a) * Math.cos(e) * c.d, c.y + Math.sin(e) * c.d, c.z + Math.cos(a) * Math.cos(e) * c.d);
    cam.lookAt(c.x, c.y, c.z);
    // The subject sits beside the card on a wide screen, above it on a phone, and below the name on the first screen.
    if (phone) cam.setViewOffset(W, Hh, 0, Hh * c.up, W, Hh);
    // Stills are taken with extra town around the edges, so one picture suits every window shape.
    else cam.setViewOffset(W / bleed, Hh / bleed, W * (0.5 / bleed - 0.66), Hh * (0.5 / bleed - 0.5), W, Hh);
    air.near = c.d + 2;
    air.far = c.d + 58;
    cam.updateMatrixWorld();
  }

  // ---- small moving things
  const acts = makeActs({ S, parts, reduced, say: opts.say, stale: () => (shadowsStale = true) });

  // ---- pins and picking
  let pins: Pin[] = [];
  const v3 = new THREE.Vector3();
  const boxes = Object.entries(PICK).map(([name, [c, s]]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...(s as [number, number, number])), new THREE.MeshBasicMaterial());
    m.position.set(c[0], c[1], c[2]);
    m.updateMatrixWorld();
    m.name = name;
    return m;
  });
  // The harbour is reached through its boats, and those move.
  const targets = boxes.filter((m) => m.name !== "harbour");
  const boats = boxes.filter((m) => m.name.startsWith("boat"));
  const ray = new THREE.Raycaster();
  const pick = (x: number, y: number) => {
    ray.setFromCamera(new THREE.Vector2((x / canvas.clientWidth) * 2 - 1, 1 - (y / canvas.clientHeight) * 2), cam);
    const hits = ray.intersectObjects(targets);
    if (!hits[0]?.object.name.startsWith("boat")) return hits[0]?.object.name ?? null;
    // Boats overlap from here, so the one whose middle is nearest the pointer wins.
    const off = (m: THREE.Object3D) => {
      v3.copy(m.position).project(cam);
      return Math.hypot(((v3.x + 1) / 2) * canvas.clientWidth - x, ((1 - v3.y) / 2) * canvas.clientHeight - y);
    };
    const near = hits.map((h) => h.object).filter((m) => m.name.startsWith("boat"));
    return near.sort((a, b) => off(a) - off(b))[0].name;
  };
  function movePins() {
    for (const m of boats) {
      const at = parts[m.name].position;
      m.position.set(at.x, 2.1, at.z);
      m.updateMatrixWorld();
    }
    for (const p of pins) {
      const box = boxes.find((m) => m.name === p.name)!;
      v3.copy(box.position)
        .setY(box.position.y + PICK[p.name][1][1] / 2 + 0.35)
        .project(cam);
      // Signs stay whole at the edge of a phone.
      if (phone) v3.x = Math.max(-0.74, Math.min(0.74, v3.x));
      p.el.style.transform = `translate(${(((v3.x + 1) / 2) * canvas.clientWidth).toFixed(1)}px,${(((1 - v3.y) / 2) * canvas.clientHeight).toFixed(1)}px)`;
    }
  }

  // ---- size, clock, and a quality step for slow machines
  let ratio = Math.min(devicePixelRatio, 2);
  function resize() {
    const was = phone;
    phone = innerWidth < 900 && innerHeight > innerWidth;
    if (phone !== was) near.set = false;
    R.setPixelRatio(ratio);
    R.setSize(canvas.clientWidth, canvas.clientHeight, false);
    cam.aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
  }
  let slow = 0;
  let last = 0;
  let raf = 0;
  let clock = 0;
  let first: (() => void) | null = null;
  function frame(now: number) {
    raf = 0;
    const real = last ? (now - last) / 1000 : 1 / 60;
    const dt = Math.min(real, 0.05);
    last = now;
    clock += reduced ? 0 : dt;
    // Two seconds of poor frames drop the sharpness, then the reflections.
    if (real < 0.2) slow = real > 0.024 ? slow + real : Math.max(0, slow - real * 2);
    if (slow > 2 && !reduced) {
      slow = 0;
      if (ratio > 1) R.setPixelRatio((ratio = Math.max(1, ratio - 0.5)));
      else mirrored = false;
      R.setSize(canvas.clientWidth, canvas.clientHeight, false);
    }
    if (night !== nightTo) {
      const step = reduced ? 1 : dt / 1.6;
      night = nightTo > night ? Math.min(nightTo, night + step) : Math.max(nightTo, night - step);
      applyLight();
    }
    drag.az += (drag.to - drag.az) * (reduced ? 1 : 1 - Math.exp(-dt * 8));
    const at = goal.mix > 0.5 ? goal.to : goal.from;
    acts.frame(clock, dt, at, goal);
    lighthouse.rotation.y = 0.9 + clock * 0.32;
    (lighthouse.material as THREE.ShaderMaterial).uniforms.k.value = night * 0.9 + acts.beam();
    w.uTime.value = clock;
    settle(wanted(), dt);
    place();
    if (shadowsStale) {
      R.shadowMap.needsUpdate = true;
      shadowsStale = false;
    }
    reflect();
    R.render(S, cam);
    movePins();
    if (first) {
      first();
      first = null;
    }
    if (!reduced || night !== nightTo) invalidate();
  }
  function invalidate() {
    if (!raf && !document.hidden) raf = requestAnimationFrame(frame);
  }
  const wake = () => {
    last = 0;
    invalidate();
  };
  document.addEventListener("visibilitychange", wake);
  // Resizing clears the canvas, so draw again before the browser paints. A phone does this whenever its address bar moves.
  const watch = new ResizeObserver(() => {
    if (Math.abs(canvas.width - Math.floor(canvas.clientWidth * ratio)) < 2 && Math.abs(canvas.height - Math.floor(canvas.clientHeight * ratio)) < 2)
      return;
    resize();
    cancelAnimationFrame(raf);
    frame(performance.now());
  });
  resize();
  watch.observe(canvas);

  return {
    ready: (fn: () => void) => ((first = fn), invalidate()),
    go(next: Goal) {
      if (next.to !== goal.to && next.to !== "town") drag.to = 0;
      goal = next;
      invalidate();
    },
    act: (name: string, value: string) => (acts.run(name, value), invalidate()),
    night: (on: boolean) => ((nightTo = on ? 1 : 0), invalidate()),
    pins: (list: Pin[]) => ((pins = list), invalidate()),
    refresh: () => ((shadowsStale = true), invalidate()),
    pick,
    look(x: number, y: number) {
      if (reduced) return;
      hand.x = x;
      hand.y = y;
    },
    drag(by: number) {
      drag.to = Math.max(-34, Math.min(34, drag.to + by));
      invalidate();
    },
    dispose() {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", wake);
      watch.disconnect();
      S.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        for (const mat of [m.material].flat()) {
          (mat as THREE.MeshStandardMaterial)?.map?.dispose();
          mat?.dispose();
        }
      });
      boxes.forEach((m) => m.geometry.dispose());
      sun.dispose();
      mirrorTarget.dispose();
      R.dispose();
    },
  };
}
