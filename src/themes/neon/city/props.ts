import { Box, Geometry, Mesh, Plane, Program, Texture, Transform, Vec3, type OGLRenderingContext } from 'ogl';
import * as G from './glsl';
import { L, additive, bridge, helix, quad, ribbon, rng, type Ctx, type Vec } from './world';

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
const HORIZONTAL = ['ARASAKA', 'VMQ ARCADE', 'NIGHT MARKET', 'KAIZEN', 'HOTEL', '雾都', 'OPEN 24H', '洪崖洞'];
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

export function buildSigns(ctx: Ctx, extra: Sign[]) {
  const r = rng(21);
  const list: Sign[] = [...extra];
  const n = ctx.lite ? 24 : 70;
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1;
    const z = 60 - Math.pow(r(), 1.4) * 760;
    const y = 40 + r() * 170;
    const col = ACCENT[Math.floor(r() * ACCENT.length)];
    if (side < 0 && z > -70 && y > 95) continue; // keep the holo map clear
    if (r() < .55) {
      // Blade sign sticking out of the facade, facing down the canyon.
      list.push({ p: [side * (L.canyon - 3 - r() * 3), y, z], axis: [1, 0, 0], size: [4, 15], cell: vCell(Math.floor(r() * 8)), col });
    } else if (r() < .6) {
      list.push({ p: [side * (L.canyon - .4), y, z], axis: [0, 0, side], size: [4.5, 17], cell: vCell(Math.floor(r() * 8)), col });
    } else {
      list.push({ p: [side * (L.canyon - .4), y, z], axis: [0, 0, side], size: [20, 5], cell: hCell(Math.floor(r() * 8)), col });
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
  const halos: Glow[] = list.map((s) => ({ p: s.p, c: s.col.map((v) => v * .16) as Vec, s: Math.max(...s.size) * .9 }));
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
export const PINS = [
  { name: 'Arasaka Tower', uv: [.34, .6] },
  { name: 'Sector 5D', uv: [.6, .42] },
  { name: 'Hongya Cave', uv: [.47, .72] },
  { name: 'Skyport', uv: [.78, .63] },
] as const;

function drawMap(canvas: HTMLCanvasElement, sel: number) {
  const x = canvas.getContext('2d')!;
  const W = canvas.width, H = canvas.height;
  const r = rng(5);
  x.fillStyle = '#01081a';
  x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(60,200,255,.1)';
  x.lineWidth = 1;
  for (let i = 0; i < W; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
  for (let i = 0; i < H; i += 32) { x.beginPath(); x.moveTo(0, i); x.lineTo(W, i); x.stroke(); }
  // Yangtze and Jialing meeting at the Yuzhong peninsula.
  x.lineCap = 'round';
  for (const [w, a] of [[34, .18], [18, .55]] as const) {
    x.strokeStyle = `rgba(30,150,255,${a})`;
    x.lineWidth = w;
    x.beginPath(); x.moveTo(0, 470); x.bezierCurveTo(260, 560, 380, 380, 560, 420); x.bezierCurveTo(720, 460, 820, 300, 1024, 330); x.stroke();
    x.beginPath(); x.moveTo(90, 0); x.bezierCurveTo(200, 180, 420, 120, 560, 420); x.stroke();
  }
  for (let i = 0; i < 26; i++) {
    x.strokeStyle = i % 5 ? 'rgba(120,230,255,.45)' : 'rgba(255,60,180,.75)';
    x.lineWidth = i % 5 ? 2 : 4;
    x.beginPath();
    let px = r() * W, py = r() * H;
    x.moveTo(px, py);
    for (let j = 0; j < 4; j++) { px += (r() - .5) * 300; py += (r() - .5) * 200; x.lineTo(px, py); }
    x.stroke();
  }
  for (let i = 0; i < 14; i++) {
    x.strokeStyle = 'rgba(255,60,180,.28)';
    x.lineWidth = 2;
    x.strokeRect(r() * W, r() * H, 40 + r() * 120, 30 + r() * 80);
  }
  x.fillStyle = 'rgba(140,230,255,.75)';
  x.font = '600 22px "Chakra Petch", monospace';
  [['YUZHONG', 520, 330], ['JIANGBEI', 300, 140], ["NAN'AN", 760, 520], ['JIEFANGBEI', 600, 250]].forEach(([t, px, py]) => x.fillText(t as string, px as number, py as number));
  x.fillStyle = '#bff6ff';
  x.font = 'bold 40px "Chakra Petch", monospace';
  x.fillText('CHONGQING // 5D GRID', 34, 60);
  x.fillStyle = '#ff3b5c';
  x.beginPath(); x.arc(W - 120, 46, 9, 0, 7); x.fill();
  x.fillText('LIVE', W - 100, 60);
  PINS.forEach((p, i) => {
    const px = p.uv[0] * W, py = (1 - p.uv[1]) * H;
    x.fillStyle = i === sel ? '#ff5cc6' : 'rgba(190,245,255,.9)';
    x.font = `600 ${i === sel ? 26 : 20}px "Chakra Petch", monospace`;
    x.fillText(p.name.toUpperCase(), px + 22, py - 14);
  });
  const label = sel >= 0 ? `TARGET › ${PINS[sel].name.toUpperCase()}` : 'SELECT TARGET';
  x.fillStyle = 'rgba(2,10,30,.85)';
  x.fillRect(30, H - 96, 620, 66);
  x.strokeStyle = sel >= 0 ? '#ff3fb4' : '#4de1ff';
  x.lineWidth = 3;
  x.strokeRect(30, H - 96, 620, 66);
  x.fillStyle = sel >= 0 ? '#ffc2ea' : '#bff6ff';
  x.font = 'bold 36px "Chakra Petch", monospace';
  x.fillText(label, 50, H - 50);
}

export function buildBillboard(ctx: Ctx, program: Program) {
  const W = 58, H = 36;
  const root = new Transform();
  root.position.set(L.arasaka.x + L.arasaka.w / 2 + 8, 128, L.arasaka.z + 14);
  root.rotation.set(.2, .98, 0);
  root.setParent(ctx.scene);
  box(ctx.gl, program, [W + 2, H + 2, 1.2], [0, 0, -1], { base: [.02, .02, .05] }, root);
  for (const sx of [-1, 1]) box(ctx.gl, program, [1.2, 1.2, 14], [sx * W * .35, 0, -7], { base: [.05, .05, .1] }, root);
  const canvas = document.createElement('canvas');
  canvas.width = 1024; canvas.height = 640;
  drawMap(canvas, -1);
  const tex = new Texture(ctx.gl, { image: canvas, generateMipmaps: true });
  const uniforms = { uTime: ctx.time, tMap: { value: tex }, uPins: { value: PINS.flatMap((p) => p.uv) }, uSel: { value: -1 } };
  const prog = additive(ctx.gl, G.BILLBOARD_VERT, G.BILLBOARD_FRAG, uniforms);
  const mesh = new Mesh(ctx.gl, { geometry: new Plane(ctx.gl, { width: W, height: H }), program: prog });
  mesh.setParent(root);
  return {
    root,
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

// --- People ----------------------------------------------------------------------------------
export function figure(ctx: Ctx, opts: { size: [number, number]; window: boolean; rim: Vec; seed: number; scale?: number }) {
  const uniforms = {
    uTime: ctx.time,
    uSize: { value: opts.size },
    uLook: { value: [0, 0] },
    uWave: { value: 99 },
    uWindow: { value: opts.window ? 1 : 0 },
    uSeed: { value: opts.seed },
    uRim: { value: opts.rim },
  };
  const program = new Program(ctx.gl, { vertex: G.LIT_VERT, fragment: G.FIGURE_FRAG, uniforms, transparent: !opts.window, cullFace: false });
  const mesh = new Mesh(ctx.gl, { geometry: new Plane(ctx.gl, { width: opts.size[0] * (opts.scale ?? 2), height: opts.size[1] * (opts.scale ?? 2) }), program });
  return { mesh, uniforms };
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

// --- Roads: Huangjuewan-style stacked ramps, canyon bridges, a monorail ----------------------
export function buildRoads(ctx: Ctx, program: Program) {
  const lamps: Glow[] = [];
  const road = (pts: Vec[], width: number, emissive: Vec) => {
    lit(ctx.gl, program, ribbon(ctx.gl, pts, width), { base: [.03, .03, .06], emissive, mode: 5 }, ctx.scene);
    lit(ctx.gl, program, ribbon(ctx.gl, pts.map(([x, y, z]) => [x, y - 1.4, z] as Vec), width + 1), { base: [.015, .012, .03] }, ctx.scene);
    for (let i = 0; i < pts.length; i += 3) {
      const [x, y, z] = pts[i];
      lamps.push({ p: [x, y + 1.5, z], c: [1, .62, .25], s: 1.2 });
    }
  };
  const a = L.arasaka;
  road(helix(a.x, a.z, 46, 30, 175, 1.3, -.9), 11, [.25, .88, 1]);
  road(helix(a.x, a.z, 62, 8, 96, .9, -.4), 13, [1, .2, .6]);
  road(bridge(-250, 72, 6), 14, [.25, .88, 1]);
  road(bridge(-520, 146, 10, -300, 300), 16, [1, .2, .6]);
  road(bridge(-860, 46, 4), 14, [1, .7, .25]);
  road(bridge(-1250, 196, 12, -320, 320), 18, [.25, .88, 1]);
  // Monorail running through the towers.
  box(ctx.gl, program, [900, 2, 3], [0, 112, -380], { base: [.04, .04, .08], emissive: [.25, .88, 1], mode: 1 }, ctx.scene);
  const train = new Transform();
  train.setParent(ctx.scene);
  box(ctx.gl, program, [56, 4, 4.4], [0, 3.6, 0], { base: [.08, .07, .14], emissive: [1, .25, .65], mode: 1 }, train);
  box(ctx.gl, program, [54, 1.2, 4.6], [0, 4.2, 0], { base: [1, .8, .5], emissive: [1, .78, .45], mode: 3 }, train);
  train.position.set(-600, 112, -380);
  return { lamps, train };
}
