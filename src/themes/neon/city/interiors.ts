import { Cylinder, Mesh, Plane, Torus, Transform, type Program } from 'ogl';
import * as G from './glsl';
import { additive, L, type Ctx, type Vec } from './world';
import { box, figure, lit, type Glow, type Mat } from './props';

const dark: Mat = { base: [.02, .017, .035], fog: false };
const plane = (ctx: Ctx, program: Program, w: number, h: number, pos: Vec, rot: Vec, mat: Mat, parent: Transform) => {
  const m = lit(ctx.gl, program, new Plane(ctx.gl, { width: w, height: h }), mat, parent);
  m.position.set(...pos);
  m.rotation.set(...rot);
  return m;
};

// Camera-space cockpit: -z is forward. The engine copies the camera transform onto `rig` every frame.
export function buildCockpit(ctx: Ctx, program: Program) {
  const rig = new Transform();
  rig.setParent(ctx.scene);
  const nf = (m: Mat): Mat => ({ ...m, fog: false });
  // At z = -1 the view spans about +-.52 high and +-.93 wide (16:9). The dash fills the bottom ~22%.
  box(ctx.gl, program, [3.4, .05, .6], [0, -.38, -1.3], dark, rig);
  box(ctx.gl, program, [2.6, .13, .03], [0, -.455, -.995], { base: [.03, .026, .05], fog: false }, rig);
  box(ctx.gl, program, [2.4, .012, .02], [0, -.372, -1.0], nf({ base: [1, .2, .6], emissive: [1, .2, .6], mode: 3 }), rig);
  box(ctx.gl, program, [3, .1, .6], [0, .6, -.8], dark, rig);
  box(ctx.gl, program, [.1, 1.5, .1], [-1.02, .05, -1.05], dark, rig, [0, 0, -.42]);
  box(ctx.gl, program, [.1, 1.5, .1], [1.02, .05, -1.05], dark, rig, [0, 0, .42]);
  box(ctx.gl, program, [.015, .015, 1.2], [-.9, -.33, -.9], nf({ base: [.25, .88, 1], emissive: [.25, .88, 1], mode: 3 }), rig);
  box(ctx.gl, program, [.015, .015, 1.2], [.9, -.33, -.9], nf({ base: [1, .2, .6], emissive: [1, .2, .6], mode: 3 }), rig);
  const face = (w: number, h: number, x: number, y: number, m: Mat) => plane(ctx, program, w, h, [x, y, -.975], [0, 0, 0], nf(m), rig);
  face(.42, .05, 0, -.425, { base: [0, 0, 0], emissive: [.25, .88, 1], mode: 2 });
  face(.1, .1, -.36, -.455, { base: [0, 0, 0], emissive: [.25, .88, 1], mode: 6 });
  face(.1, .1, .36, -.455, { base: [0, 0, 0], emissive: [1, .3, .7], mode: 6, blink: [0, 1.3] });
  face(.07, .07, -.52, -.46, { base: [0, 0, 0], emissive: [1, .7, .22], mode: 6, blink: [0, 2.1] });
  face(.07, .07, .52, -.46, { base: [0, 0, 0], emissive: [.62, .36, 1], mode: 6, blink: [0, 3.4] });
  const blinker = (x: number, y: number, c: Vec, f: number, ph: number) => face(.018, .018, x, y, { base: [0, 0, 0], emissive: c, mode: 7, blink: [f, ph] });
  blinker(-.7, -.43, [1, .7, .15], 1.5, 0);
  blinker(-.67, -.43, [1, .7, .15], 1.5, .5);
  blinker(.7, -.43, [1, .15, .2], .5, .2);
  [.62, .65, .68].forEach((x, i) => blinker(x, -.47, [.4, 1, .5], .7, i * .33));
  [-.16, -.12, -.08, .08, .12, .16].forEach((x, i) => blinker(x, -.475, i % 2 ? [.25, .88, 1] : [1, .2, .6], .25 + i * .11, i * .17));
  const yoke = lit(ctx.gl, program, new Torus(ctx.gl, { radius: .18, tube: .022, radialSegments: 8, tubularSegments: 36, arc: Math.PI }), dark, rig);
  yoke.position.set(0, -.5, -.75);
  yoke.rotation.set(-1.1, 0, 0);
  box(ctx.gl, program, [.1, .05, .04], [0, -.49, -.75], nf({ base: [.1, .1, .15], emissive: [.25, .88, 1], mode: 1 }), rig, [-1.1, 0, 0]);
  const hud = new Mesh(ctx.gl, { geometry: new Plane(ctx.gl, { width: 1.25, height: .45 }), program: additive(ctx.gl, G.LIT_VERT, G.HUD_FRAG, { uTime: ctx.time, uKind: { value: 0 } }) });
  hud.position.set(0, .02, -1.55);
  hud.setParent(rig);
  return rig;
}

export function buildRoom(ctx: Ctx, program: Program, glows: Glow[]) {
  const R = L.room;
  const cz = R.z + R.d / 2, y0 = R.y, y1 = R.y + R.h, root = new Transform();
  root.setParent(ctx.scene);
  const wall: Mat = { base: [.06, .05, .1], fog: false };
  box(ctx.gl, program, [R.w, .2, R.d], [0, y0 - .1, cz], { base: [.04, .035, .07], fog: false }, root);
  box(ctx.gl, program, [R.w, .2, R.d], [0, y1 + .1, cz], wall, root);
  box(ctx.gl, program, [.2, R.h, R.d], [-R.w / 2 - .1, y0 + R.h / 2, cz], wall, root);
  box(ctx.gl, program, [.2, R.h, R.d], [R.w / 2 + .1, y0 + R.h / 2, cz], wall, root);
  box(ctx.gl, program, [R.w, R.h, .2], [0, y0 + R.h / 2, R.z + R.d + .1], wall, root);
  box(ctx.gl, program, [R.w, .5, .3], [0, y0 + .25, R.z], wall, root);
  box(ctx.gl, program, [R.w, .45, .3], [0, y1 - .22, R.z], wall, root);
  for (const x of [-R.w / 2 + .5, R.w / 2 - .5]) box(ctx.gl, program, [1, R.h, .3], [x, y0 + R.h / 2, R.z], wall, root);
  for (const x of [-11, -5.5, 5.5, 11]) box(ctx.gl, program, [.14, R.h - .9, .2], [x, y0 + R.h / 2 + .03, R.z], wall, root);
  const strip = (pos: Vec, size: Vec, c: Vec) => box(ctx.gl, program, size, pos, { base: c, emissive: c, mode: 3, fog: false }, root);
  strip([-R.w / 2 + .1, y1 - .1, cz], [.07, .07, R.d], [1, .2, .6]);
  strip([R.w / 2 - .1, y1 - .1, cz], [.07, .07, R.d], [.25, .88, 1]);
  strip([0, y0 + .52, R.z + .2], [R.w - 2, .04, .04], [.25, .88, 1]);
  strip([-R.w / 2 + .1, y0 + .05, cz], [.05, .05, R.d], [.62, .36, 1]);
  strip([R.w / 2 - .1, y0 + .05, cz], [.05, .05, R.d], [.62, .36, 1]);
  const tz = R.z + 9;
  const top = lit(ctx.gl, program, new Cylinder(ctx.gl, { radiusTop: 1.7, radiusBottom: 1.6, height: .1, radialSegments: 48 }), { base: [.07, .06, .12], fog: false }, root);
  top.position.set(0, y0 + 1, tz);
  const foot = lit(ctx.gl, program, new Cylinder(ctx.gl, { radiusTop: .2, radiusBottom: .45, height: 1, radialSegments: 16 }), dark, root);
  foot.position.set(0, y0 + .5, tz);
  const rim = lit(ctx.gl, program, new Torus(ctx.gl, { radius: 1.7, tube: .025, radialSegments: 6, tubularSegments: 64 }), { base: [1, .2, .6], emissive: [1, .2, .6], mode: 3, fog: false }, root);
  rim.position.set(0, y0 + 1.05, tz);
  rim.rotation.x = Math.PI / 2;
  const holo = new Mesh(ctx.gl, { geometry: new Plane(ctx.gl, { width: 2.6, height: 2.6 }), program: additive(ctx.gl, G.LIT_VERT, G.HUD_FRAG, { uTime: ctx.time, uKind: { value: 1 } }) });
  holo.position.set(0, y0 + 1.12, tz);
  holo.rotation.x = -Math.PI / 2;
  holo.setParent(root);
  box(ctx.gl, program, [.03, 1.2, .03], [0, y1 - .6, tz], dark, root);
  const shade = lit(ctx.gl, program, new Cylinder(ctx.gl, { radiusTop: .12, radiusBottom: .45, height: .35, radialSegments: 24, openEnded: true }), { base: [.1, .08, .12], emissive: [1, .7, .4], mode: 1, fog: false }, root);
  shade.position.set(0, y1 - 1.3, tz);
  glows.push({ p: [0, y1 - 1.45, tz], c: [1, .62, .32], s: 1.6 }, { p: [0, y0 + 1.3, tz], c: [.05, .2, .3], s: 2.4 });
  // Two players across the table, looking at you; their chairs stand behind them.
  for (const x of [-1.1, 1.1]) {
    box(ctx.gl, program, [.7, .08, .6], [x, y0 + .6, tz - 1.9], dark, root);
    box(ctx.gl, program, [.7, 1.1, .08], [x, y0 + 1.15, tz - 2.2], dark, root);
  }
  const people = [[-1.1, 1, [1, .25, .7]], [1.1, -1, [1, .62, .25]]] as const;
  return people.map(([x, side, rimCol], i) => {
    const f = figure(ctx, { size: [1.6, 2], window: false, rim: [...rimCol] as Vec, seed: i * 3 + 1 });
    f.mesh.scale.set(.5);
    f.mesh.position.set(x, y0 + 1.78 - 1.6 + 1, tz - 1.75);
    f.mesh.rotation.y = side * .18;
    f.mesh.setParent(root);
    return f;
  });
}

export function buildArcade(ctx: Ctx, program: Program) {
  const fx = L.arcade.x + L.arcade.w / 2, z = L.arcade.z, root = new Transform();
  root.setParent(ctx.scene);
  box(ctx.gl, program, [40, .4, 18], [fx + 20, 58.8, z], { base: [.05, .045, .09] }, root);
  for (const [dz, c] of [[-9, [.25, .88, 1]], [9, [1, .2, .6]]] as const) {
    box(ctx.gl, program, [40, .06, .06], [fx + 20, 59.05, z + dz], { base: [...c], emissive: [...c], mode: 3 }, root);
    box(ctx.gl, program, [40, .06, .06], [fx + 20, 60.1, z + dz], { base: [...c], emissive: [...c].map((v) => v * .5) as Vec, mode: 3 }, root);
    for (let x = 0; x <= 40; x += 5) box(ctx.gl, program, [.08, 1.1, .08], [fx + x, 59.55, z + dz], { base: [.1, .1, .16] }, root);
  }
  box(ctx.gl, program, [.6, 5.6, 4.8], [fx + .1, 61.8, z], { base: [.04, .04, .08], emissive: [.25, .88, 1], mode: 1 }, root);
  box(ctx.gl, program, [.3, 5, 4], [fx + .35, 61.5, z], { base: [.04, .04, .08], emissive: [.25, .88, 1], mode: 4 }, root);
  box(ctx.gl, program, [4.5, .3, 10], [fx + 2.2, 65, z], { base: [.06, .05, .1], emissive: [1, .2, .6], mode: 1 }, root);
  box(ctx.gl, program, [.05, .05, 9.6], [fx + 4.4, 64.8, z], { base: [1, .2, .6], emissive: [1, .2, .6], mode: 3 }, root);
  const people = [[fx + 6, z - 5, [1, .25, .7]], [fx + 8, z + 4.5, [.62, .36, 1]]] as const;
  people.forEach(([x, pz, rimCol], i) => {
    const f = figure(ctx, { size: [1.6, 2.1], window: false, rim: [...rimCol] as Vec, seed: 7 + i });
    f.mesh.scale.set(.5);
    f.mesh.position.set(x, 59 + 1.05, pz);
    f.mesh.rotation.y = 1.1 - i * .3;
    f.mesh.setParent(root);
  });
  return { door: [fx + .5, 61.5, z] as Vec };
}
