import { Cylinder, Mesh, Plane, Torus, Transform, type Program } from 'ogl';
import * as G from './glsl';
import { additive, L, type Ctx, type Vec } from './world';
import { ACCENT, ad, box, figure, hCell, lit, type Glow, type Mat, type Sign } from './props';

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
  const glass = new Mesh(ctx.gl, { geometry: new Plane(ctx.gl, { width: 2.3, height: 1 }), program: additive(ctx.gl, G.LIT_VERT, G.GLASS_FRAG, { uTime: ctx.time }) });
  glass.position.set(0, .06, -1.05);
  glass.setParent(rig);
  return rig;
}

// Cosy cyberpunk lounge, fully indoors and far away from the city, so no traffic ever shows.
export const LOUNGE_CAM = { pos: [L.lounge.x, 1.75, 6.6] as Vec, at: [L.lounge.x, 1.35, -6] as Vec };
export function buildLounge(ctx: Ctx, program: Program, glows: Glow[], signs: Sign[]) {
  const X = L.lounge.x, root = new Transform();
  root.setParent(ctx.scene);
  const g = ctx.gl;
  const m = (base: Vec, extra: Partial<Mat> = {}): Mat => ({ base, fog: false, ...extra });
  const wall = m([.11, .06, .08]);
  box(g, program, [20, .2, 16], [X, -.1, 0], m([.08, .05, .045]), root);
  box(g, program, [20, .2, 16], [X, 4.7, 0], m([.04, .03, .05]), root);
  box(g, program, [20, 4.8, .2], [X, 2.3, -8], wall, root);
  box(g, program, [20, 4.8, .2], [X, 2.3, 8], wall, root);
  for (const sx of [-10, 10]) box(g, program, [.2, 4.8, 16], [X + sx, 2.3, 0], wall, root);
  box(g, program, [8, .02, 5], [X, .01, -.6], m([.16, .05, .1]), root);
  const strip = (size: Vec, pos: Vec, c: Vec) => box(g, program, size, pos, m(c, { emissive: c, mode: 3 }), root);
  strip([19.6, .05, .05], [X, 4.55, -7.85], [1, .2, .6]);
  strip([.05, .05, 15.6], [X - 9.85, 4.55, 0], [.25, .88, 1]);
  strip([.05, .05, 15.6], [X + 9.85, 4.55, 0], [.62, .36, 1]);
  // Bar counter with glowing bottle shelves.
  box(g, program, [9, 1.1, .9], [X - 3, .55, -6.6], m([.06, .035, .03]), root);
  box(g, program, [9.3, .07, 1.05], [X - 3, 1.13, -6.6], m([.22, .14, .1]), root);
  strip([8.8, .04, .04], [X - 3, .15, -6.13], [1, .62, .25]);
  for (const [y, c] of [[1.9, [1, .6, .25]], [2.6, [.25, .88, 1]], [3.3, [1, .3, .6]]] as const) {
    box(g, program, [8, .05, .35], [X - 3, y - .25, -7.7], m([.15, .1, .08]), root);
    box(g, program, [7.6, .45, .04], [X - 3, y, -7.86], m([0, 0, 0], { emissive: [...c], mode: 2 }), root);
  }
  const stool = new Cylinder(g, { radiusTop: .24, radiusBottom: .2, height: .08, radialSegments: 16 });
  for (let i = 0; i < 5; i++) {
    const seat = lit(g, program, stool, m([.3, .06, .12]), root);
    seat.position.set(X - 6.4 + i * 1.7, .82, -5.6);
    box(g, program, [.06, .8, .06], [X - 6.4 + i * 1.7, .4, -5.6], m([.15, .15, .18]), root);
  }
  // Velvet sofa corner on the right.
  box(g, program, [4.4, .45, 1.2], [X + 6.6, .25, -2.6], m([.28, .05, .14]), root);
  box(g, program, [4.4, .9, .3], [X + 6.6, .65, -3.2], m([.24, .04, .12]), root);
  box(g, program, [1.2, .45, 3.4], [X + 8.9, .25, -1.1], m([.28, .05, .14]), root);
  box(g, program, [1.6, .35, .9], [X + 6.4, .2, -1.2], m([.08, .06, .07], { emissive: [1, .62, .25], mode: 1 }), root);
  // Arcade cabinets along the left wall.
  for (let i = 0; i < 3; i++) {
    const z = -4.4 + i * 1.5;
    box(g, program, [.9, 1.9, 1.1], [X - 9.4, .95, z], m([.05, .04, .1], { emissive: ACCENT[i], mode: 1 }), root);
    ad(ctx, [.85, .62], [X - 8.93, 1.38, z], Math.PI / 2, ACCENT[i], ACCENT[(i + 1) % 4], 4 + i).setParent(root);
  }
  signs.push(
    { p: [X + 3.5, 3.2, -7.85], axis: [1, 0, 0], size: [5, 1.25], cell: hCell(1), col: [1, .18, .6] },
    { p: [X + 8.6, 2.5, -7.85], axis: [1, 0, 0], size: [1.1, 3.6], cell: [4 / 8, .5, 1 / 8, .5], col: [.62, .36, 1] },
    { p: [X - 9.85, 3.4, 2.5], axis: [0, 0, -1], size: [4, 1], cell: hCell(6), col: [.25, .88, 1] },
    { p: [X + 9.85, 3.1, 1], axis: [0, 0, 1], size: [4.4, 1.1], cell: hCell(4), col: [1, .1, .15] },
  );
  const tz = -1.2;
  const top = lit(g, program, new Cylinder(g, { radiusTop: 1.5, radiusBottom: 1.4, height: .1, radialSegments: 48 }), m([.07, .06, .12]), root);
  top.position.set(X, 1, tz);
  const foot = lit(g, program, new Cylinder(g, { radiusTop: .2, radiusBottom: .45, height: 1, radialSegments: 16 }), dark, root);
  foot.position.set(X, .5, tz);
  const rim = lit(g, program, new Torus(g, { radius: 1.5, tube: .025, radialSegments: 6, tubularSegments: 64 }), m([1, .2, .6], { emissive: [1, .2, .6], mode: 3 }), root);
  rim.position.set(X, 1.05, tz);
  rim.rotation.x = Math.PI / 2;
  const holo = new Mesh(g, { geometry: new Plane(g, { width: 2.3, height: 2.3 }), program: additive(g, G.LIT_VERT, G.HUD_FRAG, { uTime: ctx.time, uKind: { value: 1 } }) });
  holo.position.set(X, 1.12, tz);
  holo.rotation.x = -Math.PI / 2;
  holo.setParent(root);
  for (const [lx, lz, c] of [[0, tz, [1, .62, .32]], [-3, -5.8, [1, .55, .3]], [6.5, -2, [1, .3, .6]]] as const) {
    box(g, program, [.03, 1.2, .03], [X + lx, 4.1, lz], dark, root);
    const shade = lit(g, program, new Cylinder(g, { radiusTop: .12, radiusBottom: .42, height: .32, radialSegments: 24, openEnded: true }), m([.1, .08, .12], { emissive: [...c], mode: 1 }), root);
    shade.position.set(X + lx, 3.4, lz);
    glows.push({ p: [X + lx, 3.25, lz], c: [...c], s: 1.6 });
  }
  glows.push({ p: [X, 1.3, tz], c: [.05, .2, .3], s: 2.4 });
  for (const x of [-1.1, 1.1]) {
    box(g, program, [.7, .08, .6], [X + x, .6, tz - 1.9], dark, root);
    box(g, program, [.7, 1.1, .08], [X + x, 1.15, tz - 2.2], dark, root);
  }
  const people = [[-1.1, 1, [1, .25, .7]], [1.1, -1, [1, .62, .25]]] as const;
  return people.map(([x, side, rimCol], i) => {
    const f = figure(ctx, { size: [1.6, 2], rim: [...rimCol] as Vec, seed: i * 3 + 1 });
    f.mesh.position.set(X + x, 1.18, tz - 1.75);
    f.mesh.rotation.y = side * .18;
    f.mesh.setParent(root);
    return f;
  });
}

// Entrance of the VMQ bar on the left side of the street (multiplayer lobby).
export const BAR_DOOR: Vec = [L.bar.x + L.bar.w / 2 + .15, 1.45, 36];
export function buildBarFront(ctx: Ctx, program: Program, glows: Glow[], signs: Sign[], lights: { p: Vec; c: Vec }[]) {
  const [fx, , z] = BAR_DOOR, g = ctx.gl;
  box(g, program, [.3, 3, 2.4], [fx, 1.5, z], { base: [.04, .04, .08], emissive: [.25, .88, 1], mode: 1 }, ctx.scene);
  box(g, program, [.2, 2.7, 2], [fx + .1, 1.35, z], { base: [.04, .04, .08], emissive: [.25, .88, 1], mode: 4 }, ctx.scene);
  box(g, program, [1.8, .15, 4.8], [fx + .9, 3.15, z], { base: [.06, .05, .1], emissive: [1, .2, .6], mode: 1 }, ctx.scene);
  box(g, program, [.04, .04, 4.6], [fx + 1.78, 3.05, z], { base: [1, .2, .6], emissive: [1, .2, .6], mode: 3 }, ctx.scene);
  signs.push(
    { p: [fx + .25, 4.5, z], axis: [0, 0, -1], size: [7, 1.75], cell: hCell(1), col: [1, .18, .6] },
    { p: [fx + 1.2, 7.4, z - 4.5], axis: [1, 0, 0], size: [1.3, 4.8], cell: [4 / 8, .5, 1 / 8, .5], col: [.62, .36, 1] },
  );
  glows.push({ p: [fx + 1, 2.6, z], c: [.5, .12, .35], s: 3.5 });
  lights.push({ p: [fx + .5, 4.5, z], c: [1, .2, .6] });
}
