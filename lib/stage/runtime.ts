// One WebGL renderer for the whole site. Each stage owns a plain 2D canvas in the page; while it is
// on screen its scene is drawn here and copied across. That keeps every stage locked to the scroll,
// needs one GPU context instead of five, and leaves the last picture in place if the context dies.
import { gsap } from "gsap";
import { ACESFilmicToneMapping, DirectionalLight, PCFShadowMap, PerspectiveCamera, PMREMGenerator, Scene, Texture, WebGLRenderer } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type StageScene = {
  scene: Scene;
  camera: PerspectiveCamera;
  /** Advance by dt seconds. `still` means reduced motion: jump to the final state, no idle movement. */
  step(dt: number, time: number, still: boolean): void;
  fit(aspect: number): void;
  /** Where the subject sits, as a fraction of the stage: [right, up]. */
  shift?(aspect: number): [number, number];
  theme?(dark: boolean): void;
  /** Pointer in -1..1 stage space, or null when it leaves. Return a CSS cursor. */
  point?(x: number, y: number, kind: "move" | "down" | "up"): string | void;
  leave?(): void;
  /** A click or a tap, but not the start of a scroll. */
  tap?(x: number, y: number): void;
  /** The scene is dragged, so it follows a finger too. Others only follow a mouse. */
  drags?: boolean;
  /** Set by the stage. Verbs call it so a still scene is redrawn. */
  changed?(): void;
};

export type Stage = { destroy(): void };

let renderer: WebGLRenderer | null = null;
let env: Texture | null = null;
let W = 0, H = 0;
let quality = 1;
let slow = 0;
const scenes = new Set<StageScene>();

function light() {
  if (!renderer) return;
  const pmrem = new PMREMGenerator(renderer);
  env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scenes.forEach((s) => (s.scene.environment = env));
}

function boot() {
  if (renderer) return renderer;
  renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.setScissorTest(true);
  renderer.domElement.addEventListener("webglcontextrestored", light);
  light();
  return renderer;
}

export function baseScene(shadow = { x: 14, y: 9 }) {
  const scene = new Scene();
  scene.environmentIntensity = 0.55;
  const key = new DirectionalLight("#fff6ea", 3.1);
  key.position.set(-7, 11, 10);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -shadow.x, right: shadow.x, top: shadow.y, bottom: -shadow.y, near: 0.5, far: 50 });
  key.shadow.radius = 5;
  key.shadow.normalBias = 0.03;
  const rim = new DirectionalLight("#cfdcff", 1.5);
  rim.position.set(9, 4, -9);
  scene.add(key, rim);
  return { scene, camera: new PerspectiveCamera(24, 1, 0.1, 200), key };
}

export const damp = (a: number, b: number, rate: number, dt: number) => b + (a - b) * Math.exp(-rate * dt);

/** Throws if WebGL is not available; the caller keeps the poster. */
export function mountStage(canvas: HTMLCanvasElement, s: StageScene, onFirst: () => void): Stage {
  const gl = boot();
  const out = canvas.getContext("2d")!;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const small = matchMedia("(max-width: 760px)").matches;
  s.scene.environment = env;
  scenes.add(s);
  let visible = false, dirty = true, first = true, last = 0, w = 0, h = 0;

  const size = () => {
    const r = canvas.getBoundingClientRect();
    // Resizing would wipe the picture, and a lost context could not redraw it.
    if (!r.width || !r.height || gl.getContext().isContextLost()) return;
    const cap = Math.sqrt((small ? 1.1e6 : 4.2e6) / (r.width * r.height));
    const dpr = Math.min(devicePixelRatio || 1, small ? 1.75 : 2, cap) * quality;
    w = Math.round(r.width * dpr);
    h = Math.round(r.height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    if (w > W || h > H) {
      W = Math.max(W, w);
      H = Math.max(H, h);
      gl.setPixelRatio(1);
      gl.setSize(W, H, false);
    }
    s.camera.aspect = w / h;
    s.fit(w / h);
    const [sx, sy] = s.shift?.(w / h) ?? [0, 0];
    s.camera.setViewOffset(w, h, -sx * w, sy * h, w, h);
    dirty = true;
  };
  const draw = () => {
    if (!w || gl.getContext().isContextLost()) return;
    gl.setViewport(0, 0, w, h);
    gl.setScissor(0, 0, w, h);
    gl.render(s.scene, s.camera);
    out.clearRect(0, 0, w, h);
    out.drawImage(gl.domElement, 0, H - h, w, h, 0, 0, w, h);
    if (first) {
      first = false;
      onFirst();
    }
  };
  const tick = (time: number) => {
    if (!visible || document.hidden) {
      last = 0;
      return;
    }
    if (still.matches) {
      if (!dirty) return;
      dirty = false;
      for (let i = 0; i < 4; i++) s.step(10, 0, true);
      draw();
      return;
    }
    const raw = last ? time - last : 1 / 60;
    last = time;
    // Slow device: give up resolution before giving up frames.
    slow = raw > 0.026 && raw < 0.2 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 40 && quality > 0.6) {
      quality *= 0.8;
      slow = 0;
      size();
    }
    s.step(Math.min(raw, 0.05), time, false);
    draw();
  };
  const theme = () => {
    s.theme?.(!document.documentElement.classList.contains("light"));
    dirty = true;
  };
  const io = new IntersectionObserver(([e]) => ((visible = e.isIntersecting), (dirty = true)), { rootMargin: "80px" });
  const ro = new ResizeObserver(size);
  const spot = (e: PointerEvent): [number, number] => {
    const r = canvas.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2];
  };
  const at = (e: PointerEvent, kind: "move" | "down" | "up") => {
    if (e.pointerType === "touch" && !s.drags) return;
    const cursor = s.point?.(...spot(e), kind);
    canvas.style.cursor = cursor || "";
    dirty = true;
  };
  const move = (e: PointerEvent) => at(e, "move");
  let pressed: [number, number] | null = null;
  const down = (e: PointerEvent) => {
    if (e.button) return;
    canvas.setPointerCapture(e.pointerId);
    pressed = [e.clientX, e.clientY];
    at(e, "down");
  };
  const up = (e: PointerEvent) => {
    at(e, "up");
    if (e.type === "pointerup" && pressed && Math.hypot(e.clientX - pressed[0], e.clientY - pressed[1]) < 10) s.tap?.(...spot(e));
    pressed = null;
    dirty = true;
  };
  const leave = () => {
    s.leave?.();
    dirty = true;
  };
  s.changed = () => (dirty = true);
  theme();
  size();
  io.observe(canvas);
  ro.observe(canvas);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("pointerleave", leave);
  window.addEventListener("themechange", theme);
  gl.domElement.addEventListener("webglcontextrestored", size);
  gsap.ticker.add(tick);

  return {
    destroy() {
      gsap.ticker.remove(tick);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("pointerleave", leave);
      window.removeEventListener("themechange", theme);
      gl.domElement.removeEventListener("webglcontextrestored", size);
      scenes.delete(s);
      s.scene.traverse((o) => {
        // Lights hold shadow maps, instanced meshes hold buffers, materials hold textures.
        const m = o as { geometry?: { dispose(): void }; material?: { dispose(): void }; dispose?(): void };
        for (const t of Object.values(m.material ?? {}) as unknown[]) if (t instanceof Texture) t.dispose();
        m.geometry?.dispose();
        m.material?.dispose();
        m.dispose?.();
      });
    },
  };
}
