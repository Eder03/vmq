import { Box, Geometry, Mesh, Program, Transform, type OGLRenderingContext } from 'ogl';
import * as G from './glsl';

export type Uniform<T> = { value: T };
export type Ctx = { gl: OGLRenderingContext; scene: Transform; time: Uniform<number>; lite: boolean };
export type Vec = [number, number, number];

// Deterministic city: the same seed gives the same skyline on every visit.
export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// World layout in metres. The street camera looks down a canyon along -z; hero towers frame it.
export const L = {
  canyon: 44,
  base: -470,
  kaizen: { x: -68, z: 122, w: 42, d: 36, top: 380 },
  figure: { x: 46, z: 112, w: 44, d: 40, top: 300 },
  arasaka: { x: -72, z: -10, w: 54, d: 54, top: 600 },
  arcade: { x: -80, z: 185, w: 60, d: 64, top: 340 },
  room: { x: 0, y: 99, z: 224, w: 34, h: 7, d: 22 },
};

export const quad = (gl: OGLRenderingContext, attributes: Record<string, object>) =>
  new Geometry(gl, {
    corner: { size: 2, data: new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]) },
    index: { data: new Uint16Array([0, 1, 2, 0, 2, 3]) },
    ...attributes,
  });

export function additive(gl: OGLRenderingContext, vertex: string, fragment: string, uniforms: Record<string, Uniform<unknown>>) {
  const p = new Program(gl, { vertex, fragment, uniforms, transparent: true, depthWrite: false, cullFace: false });
  p.setBlendFunc(gl.ONE, gl.ONE);
  return p;
}

const inst = (data: number[], size: number) => ({ instanced: 1, size, data: new Float32Array(data) });

export function buildTowers(ctx: Ctx) {
  const r = rng(7);
  const off: number[] = [], scl: number[] = [], seeds: number[] = [];
  const tops: Vec[] = [];
  const push = (x: number, y: number, z: number, w: number, h: number, d: number, s: number[]) => {
    off.push(x, y, z); scl.push(w, h, d); seeds.push(...s);
  };
  const tower = (x: number, z: number, w: number, d: number, top: number, lit = .18 + r() * .3) => {
    const s = [r() * 100, r() < .6 ? Math.floor(r() * 4) : -1, lit, 5 + Math.floor(r() * 9)];
    const tiers = top > 150 && r() < .8 ? (r() < .45 ? 3 : 2) : 1;
    let y0 = L.base, ww = w, dd = d;
    for (let i = 0; i < tiers; i++) {
      const y1 = i === tiers - 1 ? top : y0 + (top - y0) * (.55 + r() * .25);
      push(x, (y0 + y1) / 2, z, ww, y1 - y0, dd, s);
      // A thin glowing ledge at every setback reads as Chongqing's stacked terraces.
      if (i < tiers - 1) push(x, y1 + .6, z, ww + 2, 1.2, dd + 2, [s[0] + 1, s[1] < 0 ? 1 : s[1], 0, 1]);
      y0 = y1; ww *= .58 + r() * .22; dd *= .58 + r() * .22;
    }
    if (r() < .45) { push(x, top + 18, z, 1.4, 36, 1.4, [s[0], -1, 0, 9]); tops.push([x, top + 36, z]); }
    else if (r() < .5) tops.push([x + ww * .3, top + 1, z + dd * .3]);
  };

  for (const h of [L.kaizen, L.figure, L.arasaka, L.arcade]) tower(h.x, h.z, h.w, h.d, h.top, .34);
  const cell = ctx.lite ? 78 : 54;
  for (let z = 400; z > -2200; z -= cell) {
    for (let x = -1200; x < 1200; x += cell) {
      const cx = x + (r() - .5) * cell * .3, cz = z + (r() - .5) * cell * .3;
      const ax = Math.abs(cx);
      if (ax < L.canyon + 20 || r() < .1) continue;
      if (cz > 60 && ax < 104) continue; // keep the camera pocket and the room free
      if ([L.kaizen, L.figure, L.arasaka, L.arcade].some((h) => Math.hypot(h.x - cx, h.z - cz) < 58)) continue;
      let w = 16 + r() * (cell - 24);
      const d = 16 + r() * (cell - 24);
      w = Math.min(w, (ax - L.canyon) * 2);
      const far = Math.min(1, Math.hypot(cx, cz - 100) / 1500);
      const top = 40 + Math.pow(r(), 1.5) * (200 + far * 560) + (ax < 160 ? r() * 120 : 0);
      tower(cx, cz, w, d, top);
    }
  }

  const geometry = new Box(ctx.gl, {
    attributes: { aOffset: inst(off, 3), aScale: inst(scl, 3), aSeed: inst(seeds, 4) },
  });
  const program = new Program(ctx.gl, { vertex: G.BUILDING_VERT, fragment: G.BUILDING_FRAG, uniforms: { uTime: ctx.time } });
  new Mesh(ctx.gl, { geometry, program, frustumCulled: false }).setParent(ctx.scene);
  return { tops };
}

export function buildSky(ctx: Ctx) {
  const uniforms = { uTime: ctx.time, uFwd: { value: [0, 0, -1] }, uRight: { value: [1, 0, 0] }, uUp: { value: [0, 1, 0] }, uTan: { value: [1, 1] } };
  const geometry = new Geometry(ctx.gl, { position: { size: 2, data: new Float32Array([-1, -1, 3, -1, -1, 3]) } });
  const program = new Program(ctx.gl, { vertex: G.SKY_VERT, fragment: G.SKY_FRAG, uniforms, depthWrite: false, cullFace: false });
  const mesh = new Mesh(ctx.gl, { geometry, program, frustumCulled: false, renderOrder: -10 });
  mesh.setParent(ctx.scene);
  return uniforms;
}

export function buildTraffic(ctx: Ctx) {
  const r = rng(11);
  const origin: number[] = [], dir: number[] = [], param: number[] = [];
  const lane = (o: Vec, d: Vec, len: number, n: number, speed: number) => {
    for (let i = 0; i < n; i++) {
      origin.push(...o); dir.push(...d);
      const kind = r() < .12 ? (r() < .5 ? 1 : 2) : 0;
      param.push(speed * (.85 + r() * .3), r() * len, len, kind);
    }
  };
  const k = ctx.lite ? .5 : 1;
  for (const y of [58, 84, 112, 138, 170, 205, 250, 300]) {
    for (const x of [-34, -14, 12, 32]) {
      const d = x < 0 ? 1 : -1;
      lane([x + (r() - .5) * 6, y + (r() - .5) * 8, -900], [0, 0, d], 2400, Math.round((16 + r() * 14) * k), 38 + r() * 40);
    }
  }
  for (let i = 0; i < 9; i++) {
    const d = i % 2 ? 1 : -1;
    lane([0, 380 + r() * 260, -260 - i * 190], [d, 0, 0], 2600, Math.round(40 * k), 50 + r() * 40);
  }
  const geometry = quad(ctx.gl, { aOrigin: inst(origin, 3), aDir: inst(dir, 3), aParam: inst(param, 4) });
  const program = additive(ctx.gl, G.TRAFFIC_VERT, G.STREAK_FRAG, { uTime: ctx.time });
  new Mesh(ctx.gl, { geometry, program, frustumCulled: false }).setParent(ctx.scene);
}

export function buildRain(ctx: Ctx) {
  const r = rng(3);
  const seeds: number[] = [];
  for (let i = 0; i < (ctx.lite ? 300 : 900); i++) seeds.push(r(), r(), r());
  const geometry = quad(ctx.gl, { aSeed: inst(seeds, 3) });
  const program = additive(ctx.gl, G.RAIN_VERT, G.GLOW_FRAG, { uTime: ctx.time });
  const mesh = new Mesh(ctx.gl, { geometry, program, frustumCulled: false });
  mesh.setParent(ctx.scene);
  return mesh;
}

// A flat road ribbon along a polyline; uv.x runs in 100 m units so dashes keep their size.
export function ribbon(gl: OGLRenderingContext, pts: Vec[], width: number) {
  const n = pts.length;
  const pos = new Float32Array(n * 6), nor = new Float32Array(n * 6), uv = new Float32Array(n * 4);
  const idx = new Uint16Array((n - 1) * 6);
  let dist = 0;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    const tx = b[0] - a[0], tz = b[2] - a[2];
    const tl = Math.hypot(tx, tz) || 1;
    const sx = -tz / tl * width / 2, sz = tx / tl * width / 2;
    if (i) dist += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
    const [x, y, z] = pts[i];
    pos.set([x - sx, y, z - sz, x + sx, y, z + sz], i * 6);
    nor.set([0, 1, 0, 0, 1, 0], i * 6);
    uv.set([dist / 100, 0, dist / 100, 1], i * 4);
    if (i < n - 1) idx.set([i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2], i * 6);
  }
  return new Geometry(gl, { position: { size: 3, data: pos }, normal: { size: 3, data: nor }, uv: { size: 2, data: uv }, index: { data: idx } });
}

export function helix(cx: number, cz: number, radius: number, y0: number, y1: number, turns: number, start: number, steps = 140): Vec[] {
  return Array.from({ length: steps }, (_, i) => {
    const t = i / (steps - 1), a = start + t * turns * Math.PI * 2;
    return [cx + Math.cos(a) * radius, y0 + (y1 - y0) * t, cz + Math.sin(a) * radius] as Vec;
  });
}

export function bridge(z: number, y: number, sag: number, x0 = -260, x1 = 260, steps = 40): Vec[] {
  return Array.from({ length: steps }, (_, i) => {
    const t = i / (steps - 1);
    return [x0 + (x1 - x0) * t, y - Math.sin(t * Math.PI) * sag, z + Math.sin(t * Math.PI * 2) * 6] as Vec;
  });
}
