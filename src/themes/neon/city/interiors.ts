import { Mesh, Plane, Torus, Transform, type Program } from 'ogl';
import * as G from './glsl';
import { additive, L, type Ctx, type Vec } from './world';
import { box, hCell, lit, type Glow, type Mat, type Sign } from './props';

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
  const hud = new Mesh(ctx.gl, { geometry: new Plane(ctx.gl, { width: 1.25, height: .45 }), program: additive(ctx.gl, G.LIT_VERT, G.HUD_FRAG, { uTime: ctx.time }) });
  hud.position.set(0, .02, -1.55);
  hud.setParent(rig);
  const glass = new Mesh(ctx.gl, { geometry: new Plane(ctx.gl, { width: 2.3, height: 1 }), program: additive(ctx.gl, G.LIT_VERT, G.GLASS_FRAG, { uTime: ctx.time }) });
  glass.position.set(0, .06, -1.05);
  glass.setParent(rig);
  return rig;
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
