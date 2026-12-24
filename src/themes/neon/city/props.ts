import { Box, Geometry, Mesh, Plane, Program, Texture, Transform, Vec3, type OGLRenderingContext } from 'ogl';
import * as G from './glsl';
import { L, additive, quad, type Ctx, type Vec } from './world';
import { rng } from './pick';
import { drawMap, PINS } from '../map';

export type Mat = { base: Vec; emissive?: Vec; mode?: number; fog?: boolean; blink?: [number, number] };

export function litProgram(ctx: Ctx) {
  return new Program(ctx.gl, {
    vertex: G.LIT_VERT,
    fragment: G.LIT_FRAG,
    cullFace: false,
    uniforms: {
      uTime: ctx.time,
      uBase: { value: [0, 0, 0] },
      uEmissive: { value: [0, 0, 0] },
      uMode: { value: 0 },
      uFog: { value: 1 },
      uBlink: { value: [0, 0] },
    },
  });
}

// One shared program; each mesh pushes its own material right before it draws.
export function lit(gl: OGLRenderingContext, program: Program, geometry: Geometry, mat: Mat, parent: Transform) {
  const mesh = new Mesh(gl, { geometry, program });
  const u = program.uniforms;
  mesh.onBeforeRender(() => {
    u.uBase.value = mat.base;
    u.uEmissive.value = mat.emissive ?? [0, 0, 0];
    u.uMode.value = mat.mode ?? 0;
    u.uFog.value = mat.fog === false ? 0 : 1;
    u.uBlink.value = mat.blink ?? [0, 0];
  });
  mesh.setParent(parent);
  return mesh;
}

export function box(gl: OGLRenderingContext, program: Program, size: Vec, pos: Vec, mat: Mat, parent: Transform, rot: Vec = [0, 0, 0]) {
  const m = lit(gl, program, new Box(gl, { width: size[0], height: size[1], depth: size[2] }), mat, parent);
  m.position.set(...pos);
  m.rotation.set(...rot);
  return m;
}

// Glow points: static ones (lamps, beacons) are built once, dynamic ones (car lights, sparks) refill every frame.
export type Glow = { p: Vec; c: Vec; s: number; blink?: [number, number] };

function glowMesh(ctx: Ctx, n: number, usage: number) {
  const a = (size: number) => ({ instanced: 1, size, data: new Float32Array(n * size), usage });
  const geometry = quad(ctx.gl, { aPos: a(3), aCol: a(3), aSize: a(1), aBlink: a(2) });
  const mesh = new Mesh(ctx.gl, { geometry, program: additive(ctx.gl, G.GLOW_VERT, G.GLOW_FRAG, { uTime: ctx.time }), frustumCulled: false });
  mesh.setParent(ctx.scene);
  return geometry;
}

export function staticGlows(ctx: Ctx, list: Glow[]) {
  const g = glowMesh(ctx, list.length, ctx.gl.STATIC_DRAW);
  list.forEach((l, i) => {
    g.attributes.aPos.data!.set(l.p, i * 3);
    g.attributes.aCol.data!.set(l.c, i * 3);
    g.attributes.aSize.data![i] = l.s;
    g.attributes.aBlink.data!.set(l.blink ?? [0, 0], i * 2);
  });
  for (const k of ['aPos', 'aCol', 'aSize', 'aBlink']) g.attributes[k].needsUpdate = true;
}

export function dynamicGlows(ctx: Ctx, capacity: number) {
  const g = glowMesh(ctx, capacity, ctx.gl.DYNAMIC_DRAW);
  let n = 0;
  return {
    begin() { n = 0; },
    add(p: Vec | Vec3, c: Vec, s: number) {
      if (n >= capacity) return;
      g.attributes.aPos.data!.set([p[0], p[1], p[2]], n * 3);
      g.attributes.aCol.data!.set(c, n * 3);
      g.attributes.aSize.data![n] = s;
      n++;
    },
    end() {
      for (const k of ['aPos', 'aCol', 'aSize']) g.attributes[k].needsUpdate = true;
      g.setInstancedCount(n);
    },
  };
}

// --- Neon signs -------------------------------------------------------------------------------
const VERTICAL = ['重庆', '夜市', '火锅', '电子', '酒吧', '未来', '拉面', '5D'];
const HORIZONTAL = ['ARASAKA', 'VMQ BAR', 'NIGHT MARKET', '拉面 RAMEN', '烧烤 BBQ', '奶茶 TEA', 'OPEN 24H', '洪崖洞'];
export const ACCENT: Vec[] = [[1, .18, .6], [.22, .88, 1], [1, .7, .22], [.62, .36, 1], [.7, 1, .25]];

function atlas() {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const x = c.getContext('2d')!;
  x.fillStyle = '#000';
  x.fillRect(0, 0, 1024, 1024);
  x.globalCompositeOperation = 'lighter';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  const tube = (draw: () => void) => {
    x.shadowColor = 'rgb(255,0,0)'; x.shadowBlur = 22; x.fillStyle = x.strokeStyle = 'rgb(255,0,0)'; draw();
    x.shadowBlur = 6; draw();
    x.shadowBlur = 0; x.fillStyle = x.strokeStyle = 'rgb(0,200,0)'; draw();
  };
  VERTICAL.forEach((t, i) => {
    const cx = i * 128 + 64;
    x.lineWidth = 4;
    tube(() => x.strokeRect(cx - 50, 14, 100, 484));
    x.font = 'bold 86px "Noto Sans SC", "Microsoft YaHei", sans-serif';
    [...t].forEach((ch, j, all) => tube(() => x.fillText(ch, cx, 256 + (j - (all.length - 1) / 2) * 110)));
  });
  HORIZONTAL.forEach((t, i) => {
    const cx = (i % 2) * 512 + 256, cy = 512 + Math.floor(i / 2) * 128 + 64;
    x.lineWidth = 4;
    tube(() => x.strokeRect(cx - 236, cy - 50, 472, 100));
    x.font = `bold ${t.length > 8 ? 54 : 66}px "Chakra Petch", "Noto Sans SC", sans-serif`;
    tube(() => x.fillText(t, cx, cy + 3));
  });
  return c;
}

// Cell rect in uv (flipY: canvas top = v 1).
const vCell = (i: number) => [i / 8, .5, 1 / 8, .5];
export const hCell = (i: number) => [(i % 2) / 2, 1 - (Math.floor(i / 2) + 1) / 8 - .5, .5, 1 / 8];

export type Sign = { p: Vec; axis: Vec; size: [number, number]; cell: number[]; col: Vec };

// The shop sign across from the picture city; it leads back there.
export const MIXUE: Vec = [L.figure.x - L.figure.w / 2 - .35, 5.6, 16];
export function buildMixue(ctx: Ctx, program: Program) {
  box(ctx.gl, program, [.3, 2, 8.6], [MIXUE[0] + .2, MIXUE[1], MIXUE[2]], { base: [.3, .02, .04] }, ctx.scene);
  const tex = new Texture(ctx.gl, { image: ctx.pics['mixue-sign'], generateMipmaps: true, anisotropy: 8 });
  const mesh = new Mesh(ctx.gl, { geometry: new Plane(ctx.gl, { width: 8.4, height: 1.8 }), program: new Program(ctx.gl, { vertex: G.LIT_VERT, fragment: G.PANEL_FRAG, uniforms: { uTime: ctx.time, tLogo: { value: tex } } }) });
  mesh.position.set(...MIXUE);
  mesh.rotation.y = -Math.PI / 2;
  mesh.setParent(ctx.scene);
}

export function buildSigns(ctx: Ctx, extra: Sign[]) {
  const r = rng(21);
  const list: Sign[] = [...extra];
  for (let i = 0; i < 90; i++) {
    const side = i % 2 ? 1 : -1;
    const z = 46 - Math.pow(r(), 1.3) * 320;
    const y = 6 + Math.pow(r(), 1.6) * 70;
    const col = ACCENT[Math.floor(r() * ACCENT.length)];
    if (side < 0 && z > -16 && y < 26) continue; // keep the holo map and the bar front clear
    if (side > 0 && z > -4 && z < 36 && y > 5 && y < 26) continue; // and the residents' windows
    if (r() < .55) {
      // Blade sign sticking out of the facade, facing down the street.
      list.push({ p: [side * (L.canyon - 1.2 - r() * 1.5), y, z], axis: [1, 0, 0], size: [1.6, 6], cell: vCell(Math.floor(r() * 8)), col });
    } else if (r() < .6) {
      list.push({ p: [side * (L.canyon - .3), y, z], axis: [0, 0, side], size: [2, 7.5], cell: vCell(Math.floor(r() * 8)), col });
    } else {
      list.push({ p: [side * (L.canyon - .3), y, z], axis: [0, 0, side], size: [9, 2.2], cell: hCell([0, 2, 3, 4, 5, 6, 7][Math.floor(r() * 7)]), col });
    }
  }
  const a = (size: number, f: (s: Sign) => number[]) => ({ instanced: 1, size, data: new Float32Array(list.flatMap(f)) });
  const geometry = quad(ctx.gl, {
    aPos: a(3, (s) => s.p),
    aAxis: a(3, (s) => s.axis),
    aSize: a(2, (s) => s.size),
    aCell: a(4, (s) => s.cell),
    aCol: a(3, (s) => s.col),
    aSeed: { ...a(2, () => [r(), -10]), usage: ctx.gl.DYNAMIC_DRAW },
  });
  const tex = new Texture(ctx.gl, { image: atlas(), generateMipmaps: true });
  const program = additive(ctx.gl, G.SIGN_VERT, G.SIGN_FRAG, { uTime: ctx.time, tAtlas: { value: tex } });
  new Mesh(ctx.gl, { geometry, program, frustumCulled: false }).setParent(ctx.scene);
  const halos: Glow[] = list.map((s) => ({ p: s.p, c: s.col.map((v) => v * .14) as Vec, s: Math.max(...s.size) * .8 }));
  return {
    list,
    halos,
    glitch(i: number, now: number) {
      const d = geometry.attributes.aSeed;
      d.data![i * 2 + 1] = now;
      d.needsUpdate = true;
    },
  };
}

// --- Holo map billboard ----------------------------------------------------------------------
export function buildBillboard(ctx: Ctx, program: Program) {
  const W = 22, H = 13.5;
  const root = new Transform();
  // Flat on the tower wall that faces the player.
  root.position.set(-29.3, 14, L.arasaka.z + L.arasaka.d / 2 + 1.1);
  root.scale.set(.88);
  root.setParent(ctx.scene);
  box(ctx.gl, program, [W + 1.4, H + 1.4, .8], [0, 0, -.6], { base: [.02, .02, .05] }, root);
  const canvas = document.createElement('canvas');
  canvas.width = 1024; canvas.height = 640;
  drawMap(canvas, -1);
  const tex = new Texture(ctx.gl, { image: canvas, generateMipmaps: true });
  const uniforms = { uTime: ctx.time, tMap: { value: tex }, uPins: { value: PINS.flatMap((p) => p.uv) }, uSel: { value: -1 } };
  const prog = additive(ctx.gl, G.BILLBOARD_VERT, G.BILLBOARD_FRAG, uniforms);
  const mesh = new Mesh(ctx.gl, { geometry: new Plane(ctx.gl, { width: W, height: H }), program: prog });
  mesh.setParent(root);
  return {
    pinWorld(i: number) {
      const v = new Vec3((PINS[i].uv[0] - .5) * W, (PINS[i].uv[1] - .5) * H, 0);
      return v.applyMatrix4(mesh.worldMatrix);
    },
    select(i: number) {
      uniforms.uSel.value = i;
      drawMap(canvas, i);
      tex.needsUpdate = true;
    },
  };
}

// --- Holo ads --------------------------------------------------------------------------------
export function ad(ctx: Ctx, size: [number, number], pos: Vec, rotY: number, a: Vec, b: Vec, seed: number) {
  const prog = additive(ctx.gl, G.LIT_VERT, G.AD_FRAG, { uTime: ctx.time, uA: { value: a }, uB: { value: b }, uSeed: { value: seed } });
  const m = new Mesh(ctx.gl, { geometry: new Plane(ctx.gl, { width: size[0], height: size[1] }), program: prog });
  m.position.set(...pos);
  m.rotation.y = rotY;
  m.setParent(ctx.scene);
  return m;
}
