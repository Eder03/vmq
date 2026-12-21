import { Geometry, Mesh, Plane, Program, Sphere, Cylinder, type OGLRenderingContext } from 'ogl';
import * as G from './glsl';
import { carBody } from './cars';
import { box, figure, hCell, lit, type Glow, type Sign } from './props';
import { additive, bridge, L, mixV, quad, ribbon, rng, ROADS, type Ctx, type Vec } from './world';

export type Light = { p: Vec; c: Vec };
const STREET_CAM: Vec = [.5, 1.7, 40];
const faceCam = (x: number, z: number) => Math.atan2(STREET_CAM[0] - x, STREET_CAM[2] - z);

// --- Ground -----------------------------------------------------------------------------------
export function buildGround(ctx: Ctx, lights: Light[]) {
  const top = [...lights].sort((a, b) => Math.hypot(a.p[0], a.p[2] - 20) - Math.hypot(b.p[0], b.p[2] - 20)).slice(0, 16);
  const lp = new Float32Array(48), lc = new Float32Array(48);
  top.forEach((l, i) => { lp.set(l.p, i * 3); lc.set(l.c, i * 3); });
  const program = new Program(ctx.gl, { vertex: G.LIT_VERT, fragment: G.GROUND_FRAG, uniforms: { uTime: ctx.time, uLP: { value: Array.from(lp) }, uLC: { value: Array.from(lc) } } });
  const mesh = new Mesh(ctx.gl, { geometry: new Plane(ctx.gl, { width: 900, height: 2300 }), program });
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0, 0, -830);
  mesh.setParent(ctx.scene);
}

// --- Elevated roads, pillars, far bridges, monorail --------------------------------------------
export function buildRoadNet(ctx: Ctx, program: Program, glows: Glow[]) {
  for (const { pts, width } of ROADS) {
    lit(ctx.gl, program, ribbon(ctx.gl, pts, width), { base: [.03, .03, .06], emissive: [.25, .88, 1], mode: 5 }, ctx.scene);
    lit(ctx.gl, program, ribbon(ctx.gl, pts.map(([x, y, z]) => [x, y - 1.3, z] as Vec), width + .6), { base: [.025, .022, .04] }, ctx.scene);
  }
  const Y = L.road;
  const rail = (size: Vec, pos: Vec, c: Vec) => box(ctx.gl, program, size, pos, { base: [.05, .045, .08], emissive: c, mode: 1 }, ctx.scene);
  rail([840, .9, .25], [0, Y + .45, 1.2], [.25, .88, 1]);
  rail([840, .9, .25], [0, Y + .45, 14.8], [1, .2, .6]);
  rail([.25, .9, 900], [1.6, Y + .45, -470], [.25, .88, 1]);
  rail([.25, .9, 900], [13.4, Y + .45, -470], [1, .2, .6]);
  for (const x of [-12.5, 12.5]) box(ctx.gl, program, [1.4, Y - 1.3, 1.4], [x, (Y - 1.3) / 2, 8], { base: [.06, .055, .08], emissive: [.25, .88, 1], mode: 1 }, ctx.scene);
  for (let z = -45; z > -900; z -= 45) box(ctx.gl, program, [1.6, Y - 1.3, 1.6], [7.5, (Y - 1.3) / 2, z], { base: [.06, .055, .08] }, ctx.scene);
  // Light strips under the deck, seen from the street below.
  for (let x = -60; x <= 60; x += 4) glows.push({ p: [x, Y - 1.5, 1.4], c: [.1, .45, .55], s: .7 }, { p: [x, Y - 1.5, 14.6], c: [.55, .1, .35], s: .7 });
  for (let z = -16; z > -300; z -= 5) glows.push({ p: [1.8, Y - 1.5, z], c: [.1, .45, .55], s: .7 }, { p: [13.2, Y - 1.5, z], c: [.55, .1, .35], s: .7 });
  const far: [number, number, number, Vec][] = [[-250, 62, 5, [.25, .88, 1]], [-520, 108, 8, [1, .2, .6]], [-860, 150, 4, [1, .7, .25]], [-1250, 205, 12, [.25, .88, 1]]];
  for (const [z, y, sag, c] of far) {
    const pts = bridge(z, y, sag, -300, 300);
    lit(ctx.gl, program, ribbon(ctx.gl, pts, 14), { base: [.03, .03, .06], emissive: c, mode: 5 }, ctx.scene);
    lit(ctx.gl, program, ribbon(ctx.gl, pts.map(([x, py, pz]) => [x, py - 1.4, pz] as Vec), 15), { base: [.015, .012, .03] }, ctx.scene);
  }
  box(ctx.gl, program, [900, 2, 3], [0, 80, -380], { base: [.04, .04, .08], emissive: [.25, .88, 1], mode: 1 }, ctx.scene);
}

// --- Lamps, utility poles and the tangle of cables ---------------------------------------------
export function buildStreetFurniture(ctx: Ctx, program: Program, glows: Glow[], lights: Light[]) {
  const r = rng(41);
  for (let z = 34; z > -230; z -= 24) {
    for (const side of [-1, 1]) {
      const x = side * 14.6;
      box(ctx.gl, program, [.18, 7.5, .18], [x, 3.75, z], { base: [.05, .05, .07] }, ctx.scene);
      box(ctx.gl, program, [2.4, .1, .1], [x - side * 1.2, 7.45, z], { base: [.05, .05, .07] }, ctx.scene);
      const head: Vec = [x - side * 2.2, 7.32, z];
      const c: Vec = (z / 24) % 2 ? [1, .78, .5] : [1, .4, .8];
      box(ctx.gl, program, [.8, .12, .35], head, { base: c, emissive: c, mode: 3 }, ctx.scene);
      glows.push({ p: head, c: c.map((v) => v * .9) as Vec, s: 2.4 });
      lights.push({ p: head, c: c.map((v) => v * .9) as Vec });
    }
  }
  const lines: number[] = [];
  const cable = (a: Vec, b: Vec, sag: number) => {
    let prev = a;
    for (let i = 1; i <= 16; i++) {
      const t = i / 16, p = mixV(a, b, t);
      p[1] -= sag * 4 * t * (1 - t);
      lines.push(...prev, ...p);
      prev = p;
    }
  };
  const poles: Vec[][] = [[], []];
  for (let z = 30; z > -200; z -= 28) {
    [-1, 1].forEach((side, s) => {
      const x = side * 12.8;
      box(ctx.gl, program, [.3, 11, .3], [x, 5.5, z], { base: [.07, .065, .07] }, ctx.scene);
      box(ctx.gl, program, [2.2, .14, .14], [x, 10.2, z], { base: [.07, .065, .07] }, ctx.scene);
      box(ctx.gl, program, [1.6, .14, .14], [x, 9.4, z], { base: [.07, .065, .07] }, ctx.scene);
      box(ctx.gl, program, [.5, .7, .5], [x + side * .3, 8.6, z], { base: [.09, .09, .1] }, ctx.scene);
      poles[s].push([x, 10.2, z]);
    });
  }
  for (const row of poles) {
    for (let i = 0; i < row.length - 1; i++) {
      const [a, b] = [row[i], row[i + 1]];
      for (let k = 0; k < 7; k++) {
        const off = (k - 3) * .32;
        cable([a[0] + off, a[1] - (k % 2) * .8, a[2]], [b[0] + off, b[1] - (k % 2) * .8, b[2]], .6 + r() * 1.4);
      }
      for (let k = 0; k < 3; k++) cable([a[0], a[1] - .4, a[2]], [Math.sign(a[0]) * 17, 6 + r() * 7, a[2] - 4 - r() * 18], .4 + r());
    }
  }
  for (let i = 0; i < poles[0].length; i++) {
    for (let k = 0; k < 3 + (i % 2) * 2; k++) cable([poles[0][i][0], 10 - k * .3, poles[0][i][2]], [poles[1][i][0], 9.8 - k * .25, poles[1][i][2] - r() * 4], 1 + r() * 1.5);
  }
  for (let k = 0; k < 10; k++) cable([-17, 5 + r() * 14, 40 - r() * 120], [17, 5 + r() * 14, 40 - r() * 120], .8 + r() * 2.5);
  const geometry = new Geometry(ctx.gl, { position: { size: 3, data: new Float32Array(lines) } });
  new Mesh(ctx.gl, { geometry, program: new Program(ctx.gl, { vertex: G.LINE_VERT, fragment: G.LINE_FRAG, uniforms: { uTime: ctx.time } }), mode: ctx.gl.LINES }).setParent(ctx.scene);
}

// --- Trash, the noodle stall, a vending machine, steam, people ---------------------------------
export function buildSidewalks(ctx: Ctx, program: Program, glows: Glow[], lights: Light[], signs: Sign[]) {
  const r = rng(77);
  const gl = ctx.gl;
  const bag = new Sphere(gl, { radius: .35, widthSegments: 10, heightSegments: 8 });
  for (let i = 0; i < 34; i++) {
    const side = r() < .5 ? -1 : 1;
    const x = side * (r() < .6 ? 9.6 + r() * 1.2 : 15.4 + r() * 1.3), z = 46 - r() * 110;
    if (r() < .5) {
      const s: Vec = [.45 + r() * .4, .3 + r() * .35, .4 + r() * .4];
      box(gl, program, s, [x, s[1] / 2, z], { base: [.13, .085, .05] }, ctx.scene, [0, r() * 3, 0]);
      if (r() < .4) box(gl, program, s.map((v) => v * .8) as Vec, [x, s[1] * 1.4, z], { base: [.11, .075, .045] }, ctx.scene, [0, r() * 3, 0]);
    } else {
      const m = lit(gl, program, bag, { base: [.025, .025, .03] }, ctx.scene);
      m.position.set(x, .22, z);
      m.scale.set(1 + r() * .4, .6 + r() * .3, 1 + r() * .3);
    }
  }
  const can = new Cylinder(gl, { radiusTop: .035, radiusBottom: .035, height: .12, radialSegments: 8 });
  for (let i = 0; i < 16; i++) {
    const m = lit(gl, program, can, { base: [r(), r() * .5, r() * .6] }, ctx.scene);
    m.position.set((r() - .5) * 30, .04, 42 - r() * 60);
    m.rotation.set(Math.PI / 2, r() * 3, 0);
  }
  // Dumpster in the bar's alley.
  box(gl, program, [2.4, 1.3, 1.2], [-15.6, .65, 27], { base: [.04, .1, .07] }, ctx.scene);
  box(gl, program, [2.5, .1, 1.3], [-15.6, 1.36, 27], { base: [.05, .12, .08] }, ctx.scene, [0, 0, .08]);

  // Noodle stall on the left sidewalk.
  const sx = -13.4, sz = 12;
  box(gl, program, [3.2, 1.05, 1.4], [sx, .53, sz], { base: [.12, .06, .04] }, ctx.scene);
  box(gl, program, [3.3, .06, 1.5], [sx, 1.08, sz], { base: [.2, .14, .1] }, ctx.scene);
  for (const dx of [-1.55, 1.55]) box(gl, program, [.08, 2.6, .08], [sx + dx, 1.3, sz - .6], { base: [.08, .07, .08] }, ctx.scene);
  box(gl, program, [3.8, .1, 2.1], [sx, 2.6, sz + .1], { base: [.08, .02, .04], emissive: [1, .2, .55], mode: 1 }, ctx.scene, [.12, 0, 0]);
  const pot = lit(gl, program, new Cylinder(gl, { radiusTop: .3, radiusBottom: .26, height: .35, radialSegments: 14 }), { base: [.3, .3, .32] }, ctx.scene);
  pot.position.set(sx - .8, 1.28, sz);
  signs.push({ p: [sx, 3.15, sz + 1.1], axis: [1, 0, 0], size: [3.6, .9], cell: hCell(2), col: [1, .55, .2] });
  glows.push({ p: [sx, 2.3, sz + .3], c: [1, .62, .32], s: 3.2 });
  lights.push({ p: [sx, 2.3, sz + .3], c: [1, .55, .3] });
  // Vending machine glowing on the right.
  box(gl, program, [1, 1.9, .8], [15.9, .95, 30], { base: [.05, .05, .1] }, ctx.scene);
  box(gl, program, [.05, 1.4, .65], [15.38, 1.1, 30], { base: [.3, .9, 1], emissive: [.3, .9, 1], mode: 2 }, ctx.scene);
  glows.push({ p: [15, 1.2, 30], c: [.15, .45, .6], s: 2 });
  lights.push({ p: [15, 1.4, 30], c: [.2, .6, .8] });

  const vents: Vec[] = [[-3, 0, 18], [5, 0, -16], [sx - .8, 1.4, sz], [-2, 0, -70], [-15.6, 1.4, 27.6]];
  const seeds: number[] = [];
  vents.forEach((v) => { for (let i = 0; i < (ctx.lite ? 8 : 16); i++) seeds.push(...v, r()); });
  const geometry = quad(gl, { aSeed: { instanced: 1, size: 4, data: new Float32Array(seeds) } });
  new Mesh(gl, { geometry, program: additive(gl, G.STEAM_VERT, G.GLOW_FRAG, { uTime: ctx.time }), frustumCulled: false }).setParent(ctx.scene);

  const people: [number, number, number, Vec][] = [[-12.2, 13.6, 1, [1, .45, .2]], [-14.6, 13.4, 0, [1, .25, .7]], [13.8, 4, 2, [.3, .85, 1]], [-14.4, 33.4, 1, [1, .25, .7]], [-14.8, 38.8, 2, [.62, .36, 1]], [11.4, -20, 0, [1, .7, .25]]];
  people.forEach(([x, z, pose, rim], i) => {
    const f = figure(ctx, { size: [1.2, 1.95], rim, seed: 11 + i, pose });
    f.mesh.position.set(x, .975, z);
    f.mesh.rotation.y = faceCam(x, z) + (i % 2 ? .4 : -.3);
    f.mesh.setParent(ctx.scene);
  });
}

// --- Your car, parked at the right curb --------------------------------------------------------
export const CAR: Vec = [7, .85, 22];
export function buildParkedCar(ctx: Ctx, program: Program, lights: Light[]) {
  const root = carBody(ctx, program, [.25, .88, 1]);
  root.position.set(...CAR);
  root.rotation.y = Math.PI / 2;
  root.scale.set(1.15);
  lights.push({ p: [CAR[0], .5, CAR[2]], c: [.2, .7, .9] });
  // Drawn as dynamic glows: inside the car only the headlights in front stay visible.
  const head: Glow[] = [{ p: [CAR[0] - .85, CAR[1], CAR[2] - 3.2], c: [1, .95, .85], s: 1.2 }, { p: [CAR[0] + .85, CAR[1], CAR[2] - 3.2], c: [1, .95, .85], s: 1.2 }];
  const rest: Glow[] = [
    { p: [CAR[0] - .9, CAR[1] + .1, CAR[2] + 3.2], c: [1, .12, .2], s: 1 }, { p: [CAR[0] + .9, CAR[1] + .1, CAR[2] + 3.2], c: [1, .12, .2], s: 1 },
    { p: [CAR[0], .2, CAR[2]], c: [.15, .55, .7], s: 4.5 },
  ];
  return { root, head, rest };
}

// --- Real windows with people behind them ------------------------------------------------------
export type Resident = { mesh: Mesh; u: Record<string, { value: number | number[] }> };
export function residentWindow(gl: OGLRenderingContext, ctx: Ctx, pos: Vec, rotY: number, light: Vec, seed: number, pose: number, on: boolean): Resident {
  const u = {
    uTime: ctx.time, uHalf: { value: [1.115, 1.11] }, uLight: { value: light }, uRim: { value: [1, .5, .3] }, uLook: { value: [0, 0] },
    uFigX: { value: 0 }, uFigOn: { value: on ? 1 : 0 }, uPose: { value: pose }, uWave: { value: 99 }, uSeed: { value: seed },
  };
  const mesh = new Mesh(gl, { geometry: new Plane(gl, { width: 2.23, height: 2.22 }), program: new Program(gl, { vertex: G.WINDOW_VERT, fragment: G.WINDOW_FRAG, uniforms: u }) });
  mesh.position.set(...pos);
  mesh.rotation.y = rotY;
  mesh.setParent(ctx.scene);
  return { mesh, u: u as Resident['u'] };
}

// Window centre on a hero facade, aligned with the building shader's 3.1 x 3.7 m grid.
export function facadeWindow(h: { x: number; z: number; w: number }, side: 1 | -1, k: number, floor: number): Vec {
  return [h.x + side * (h.w / 2 + .02), (floor + .5) * 3.7, h.z + (k + .5) * 3.1];
}

