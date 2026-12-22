// The belt: a strip of stitched cotton that follows any centreline. Everything 3D on the site
// is made from it. Its geometry is rebuilt in place each frame, which is cheap (a few thousand
// vertices), so scenes only have to say where the middle of the belt is and which way it faces.
import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DataTexture,
  DoubleSide,
  LinearMipmapLinearFilter,
  LinearFilter,
  Mesh,
  MeshPhysicalMaterial,
  RepeatWrapping,
  RGBAFormat,
  SRGBColorSpace,
  type Texture,
} from "three";

/** Writes the centre (o[0..2]) and width direction (o[3..5]) of the belt at sample i of n. */
export type Path = (i: number, n: number, o: Float32Array) => void;

// Cross-section: a thin slab with rounded edges. [across, up, normal across, normal up]
const SECTION: [number, number, number, number][] = (() => {
  const out: [number, number, number, number][] = [];
  const flat = 5;
  for (let i = 0; i <= flat; i++) out.push([-0.94 + (1.88 * i) / flat, 1, 0, 1]);
  for (const a of [60, 30, 0, -30, -60]) out.push([0.94 + 0.06 * Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]);
  for (let i = 0; i <= flat; i++) out.push([0.94 - (1.88 * i) / flat, -1, 0, -1]);
  for (const a of [240, 210, 180, 150, 120]) out.push([-0.94 + 0.06 * Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]);
  out.push([-0.94, 1, 0, 1]);
  return out;
})();
const M = SECTION.length;

let weave: { normal: Texture; tone: Texture } | null = null;

/** Height field of a karate belt: twill cotton pulled in by rows of stitching. */
function weaveMaps() {
  if (weave) return weave;
  const S = 512;
  const h = new Float32Array(S * S);
  const rows = 9;
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const v = (y / S) * rows;
      const near = Math.abs(v - Math.floor(v) - 0.5) * 2; // 0 on a stitch row, 1 between rows
      const pillow = Math.sqrt(1 - (1 - near) ** 2);
      const twill = 0.5 + 0.5 * Math.sin(((x + y * 2) / S) * Math.PI * 2 * 64);
      const thread = 0.5 + 0.5 * Math.sin((y / S) * Math.PI * 2 * 128);
      const stitch = near < 0.17 ? Math.max(0, Math.sin((x / S) * Math.PI * 2 * 26 + Math.floor(v) * 1.7)) ** 0.5 * (1 - near / 0.17) : 0;
      h[y * S + x] = pillow * 3.4 + twill * 0.42 + thread * 0.12 + stitch * 2.1;
    }
  const n = new Uint8Array(S * S * 4);
  const t = new Uint8Array(S * S * 4);
  const at = (x: number, y: number) => h[((y + S) % S) * S + ((x + S) % S)];
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const dx = at(x - 1, y) - at(x + 1, y);
      const dy = at(x, y - 1) - at(x, y + 1);
      const l = Math.hypot(dx, dy, 1.5);
      const i = (y * S + x) * 4;
      n[i] = (dx / l) * 127 + 128;
      n[i + 1] = (dy / l) * 127 + 128;
      n[i + 2] = (1.5 / l) * 127 + 128;
      n[i + 3] = 255;
      const c = 150 + Math.min(1, at(x, y) / 4) * 105;
      t[i] = t[i + 1] = t[i + 2] = c;
      t[i + 3] = 255;
    }
  const make = (data: Uint8Array) => {
    const tex = new DataTexture(data, S, S, RGBAFormat);
    tex.wrapS = tex.wrapT = RepeatWrapping;
    tex.generateMipmaps = true;
    tex.minFilter = LinearMipmapLinearFilter;
    tex.magFilter = LinearFilter;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  };
  weave = { normal: make(n), tone: make(t) };
  return weave;
}

export const BLACK = { color: "#141518", sheen: "#868d9a" };
export const WHITE = { color: "#e9e8e2", sheen: "#ffffff" };

export function cottonMaterial(tint = BLACK) {
  const maps = weaveMaps();
  const m = new MeshPhysicalMaterial({
    color: tint.color,
    map: maps.tone,
    normalMap: maps.normal,
    roughness: 0.82,
    sheen: 0.38,
    sheenRoughness: 0.45,
    sheenColor: new Color(tint.sheen),
    side: DoubleSide,
  });
  m.normalScale.set(0.9, 0.9);
  return m;
}

export function setTint(m: MeshPhysicalMaterial, tint: { color: string; sheen: string }) {
  m.color.set(tint.color);
  m.sheenColor.set(tint.sheen);
}

type Label = { text: string; at: number; size?: number; font?: string; color?: string; face?: 1 | -1; flip?: boolean };

export class Belt {
  mesh: Mesh<BufferGeometry, MeshPhysicalMaterial>;
  readonly n: number;
  width: number;
  thickness: number;
  /** Frames from the last update: centre, side, normal, arc length. */
  readonly frame: Float32Array;
  readonly length: Float32Array;
  private pos: Float32Array;
  private nor: Float32Array;
  private uv: Float32Array;
  private o = new Float32Array(6);
  private labels: { mesh: Mesh; at: number; w: number; h: number; face: number; flip: boolean; pos: Float32Array; nor: Float32Array }[] = [];

  constructor(opts: { n: number; width?: number; thickness?: number; material: MeshPhysicalMaterial }) {
    const n = (this.n = opts.n);
    this.width = opts.width ?? 1;
    this.thickness = opts.thickness ?? 0.15;
    this.frame = new Float32Array(n * 9);
    this.length = new Float32Array(n);
    const verts = n * M + 2 * M;
    this.pos = new Float32Array(verts * 3);
    this.nor = new Float32Array(verts * 3);
    this.uv = new Float32Array(verts * 2);
    const idx: number[] = [];
    for (let i = 0; i < n - 1; i++)
      for (let j = 0; j < M - 1; j++) {
        const a = i * M + j, b = a + 1, c = a + M, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    // Flat caps, so a cut or finished end reads as cloth with thickness.
    for (const base of [n * M, n * M + M]) for (let j = 1; j < M - 2; j++) idx.push(base, base + j, base + j + 1);
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(this.pos, 3));
    g.setAttribute("normal", new BufferAttribute(this.nor, 3));
    g.setAttribute("uv", new BufferAttribute(this.uv, 2));
    g.setIndex(idx);
    this.mesh = new Mesh(g, opts.material);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
  }

  /** Gold embroidery, sewn on at a distance along the belt. */
  embroider(l: Label) {
    const size = l.size ?? 0.5;
    const px = 160;
    const canvas = document.createElement("canvas");
    let c = canvas.getContext("2d")!;
    const font = `${l.font ?? "700"} ${px * 0.74}px ${getComputedStyle(document.body).fontFamily}`;
    c.font = font;
    c.letterSpacing = "10px";
    canvas.width = Math.ceil(c.measureText(l.text).width) + 40;
    canvas.height = px;
    c = canvas.getContext("2d")!;
    c.font = font;
    c.letterSpacing = "10px";
    c.textBaseline = "middle";
    c.fillStyle = l.color ?? "#dd9a22";
    c.fillText(l.text, 20, px / 2 + 4);
    // Satin stitch: fine slanted threads, light and dark.
    c.globalCompositeOperation = "source-atop";
    c.lineWidth = 1.6;
    for (let x = -px; x < canvas.width; x += 4) {
      c.strokeStyle = x % 8 ? "rgba(70,40,0,.42)" : "rgba(255,240,190,.4)";
      c.beginPath();
      c.moveTo(x, px);
      c.lineTo(x + px * 0.35, 0);
      c.stroke();
    }
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 8;
    const h = size * this.width;
    const w = (h * canvas.width) / px;
    const seg = 60;
    const pos = new Float32Array((seg + 1) * 6);
    const nor = new Float32Array((seg + 1) * 6);
    const uv = new Float32Array((seg + 1) * 4);
    const idx: number[] = [];
    for (let i = 0; i <= seg; i++) {
      const u = l.flip ? 1 - i / seg : i / seg;
      uv.set([u, l.flip ? 1 : 0, u, l.flip ? 0 : 1], i * 4);
      if (i < seg) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(pos, 3));
    g.setAttribute("normal", new BufferAttribute(nor, 3));
    g.setAttribute("uv", new BufferAttribute(uv, 2));
    g.setIndex(idx);
    const mesh = new Mesh(g, new MeshPhysicalMaterial({ map, transparent: true, alphaTest: 0.35, roughness: 0.42, metalness: 0.25, side: DoubleSide }));
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    this.mesh.add(mesh);
    this.labels.push({ mesh, at: l.at, w, h, face: l.face ?? 1, flip: !!l.flip, pos, nor });
    return w;
  }

  update(path: Path) {
    const { n, frame: f, length: len, o } = this;
    for (let i = 0; i < n; i++) {
      path(i, n, o);
      f.set(o, i * 9);
    }
    let run = 0;
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 1) * 9, b = Math.min(n - 1, i + 1) * 9, k = i * 9;
      let tx = f[b] - f[a], ty = f[b + 1] - f[a + 1], tz = f[b + 2] - f[a + 2];
      const tl = Math.hypot(tx, ty, tz) || 1;
      tx /= tl; ty /= tl; tz /= tl;
      let sx = f[k + 3], sy = f[k + 4], sz = f[k + 5];
      const d = sx * tx + sy * ty + sz * tz;
      sx -= d * tx; sy -= d * ty; sz -= d * tz;
      const sl = Math.hypot(sx, sy, sz) || 1;
      sx /= sl; sy /= sl; sz /= sl;
      f[k + 3] = sx; f[k + 4] = sy; f[k + 5] = sz;
      f[k + 6] = ty * sz - tz * sy;
      f[k + 7] = tz * sx - tx * sz;
      f[k + 8] = tx * sy - ty * sx;
      if (i) run += Math.hypot(f[k] - f[k - 9], f[k + 1] - f[k - 8], f[k + 2] - f[k - 7]);
      len[i] = run;
    }
    const hw = this.width / 2, ht = this.thickness / 2;
    const { pos, nor, uv } = this;
    for (let i = 0; i < n; i++) {
      const k = i * 9;
      for (let j = 0; j < M; j++) {
        const s = SECTION[j];
        const v = (i * M + j) * 3;
        const a = s[0] * hw, b = s[1] * ht;
        pos[v] = f[k] + f[k + 3] * a + f[k + 6] * b;
        pos[v + 1] = f[k + 1] + f[k + 4] * a + f[k + 7] * b;
        pos[v + 2] = f[k + 2] + f[k + 5] * a + f[k + 8] * b;
        nor[v] = f[k + 3] * s[2] + f[k + 6] * s[3];
        nor[v + 1] = f[k + 4] * s[2] + f[k + 7] * s[3];
        nor[v + 2] = f[k + 5] * s[2] + f[k + 8] * s[3];
        uv[(i * M + j) * 2] = len[i] / this.width;
        uv[(i * M + j) * 2 + 1] = (s[0] + 1) / 2;
      }
    }
    // Caps
    for (const [end, base, dir] of [[0, n * M, -1], [n - 1, n * M + M, 1]] as const) {
      const k = end * 9;
      const cx = f[k + 4] * f[k + 8] - f[k + 5] * f[k + 7], cy = f[k + 5] * f[k + 6] - f[k + 3] * f[k + 8], cz = f[k + 3] * f[k + 7] - f[k + 4] * f[k + 6];
      for (let j = 0; j < M; j++) {
        const from = (end * M + j) * 3, to = (base + j) * 3;
        pos[to] = pos[from]; pos[to + 1] = pos[from + 1]; pos[to + 2] = pos[from + 2];
        nor[to] = cx * dir; nor[to + 1] = cy * dir; nor[to + 2] = cz * dir;
      }
    }
    const g = this.mesh.geometry;
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = g.attributes.uv.needsUpdate = true;
    for (const l of this.labels) this.place(l);
  }

  /** Centre, side and normal at a distance along the belt. */
  at(dist: number, out: Float32Array) {
    const { length: len, frame: f, n } = this;
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (len[mid] > dist) hi = mid;
      else lo = mid;
    }
    const t = Math.max(0, Math.min(1, (dist - len[lo]) / (len[hi] - len[lo] || 1)));
    for (let c = 0; c < 9; c++) out[c] = f[lo * 9 + c] * (1 - t) + f[hi * 9 + c] * t;
    return out;
  }

  private tmp = new Float32Array(9);
  private place(l: (typeof this.labels)[number]) {
    const seg = l.pos.length / 6 - 1;
    const lift = (this.thickness / 2 + 0.012 * this.width) * l.face;
    const total = this.length[this.n - 1];
    const start = l.at < 0 ? total + l.at - l.w : l.at;
    for (let i = 0; i <= seg; i++) {
      const t = this.at(start + (l.w * i) / seg, this.tmp);
      for (let e = 0; e < 2; e++) {
        const a = (e ? 0.5 : -0.5) * l.h;
        for (let c = 0; c < 3; c++) {
          l.pos[i * 6 + e * 3 + c] = t[c] + t[3 + c] * a + t[6 + c] * lift;
          l.nor[i * 6 + e * 3 + c] = t[6 + c] * l.face;
        }
      }
    }
    l.mesh.geometry.attributes.position.needsUpdate = l.mesh.geometry.attributes.normal.needsUpdate = true;
  }
}
