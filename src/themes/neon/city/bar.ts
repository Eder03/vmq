import { Box, Cylinder, Geometry, Mesh, Program, Sphere, Transform, Vec3 } from 'ogl';
import * as G from './glsl';
import { ad, hCell, type Glow, type Sign } from './props';
import { rng } from './pick';
import { L, type Ctx, type Vec } from './world';

// The bar (multiplayer game), far away from the city. Everything below is in metres from X; the player looks along -z.
const X = L.lounge.x;
export const LOUNGE_CAM = { pos: [X + .1, 1.62, .9] as Vec, at: [X + .35, 1.5, -10] as Vec };

// kind: 0 matt, 1 brick, 2 polished floor, 3 glossy (leather, lacquer), 4 metal, 5 planks, 6 glowing
type Look = { base: Vec; kind: number };
const LOOKS = {
  floor: { base: [.075, .07, .08], kind: 2 }, brick: { base: [.2, .115, .095], kind: 1 }, planks: { base: [.1, .075, .065], kind: 5 },
  plaster: { base: [.05, .042, .058], kind: 0 }, steel: { base: [.05, .062, .075], kind: 4 }, duct: { base: [.17, .17, .2], kind: 4 },
  chrome: { base: [.42, .42, .48], kind: 4 }, leather: { base: [.045, .035, .055], kind: 3 }, panel: { base: [.12, .085, .06], kind: 4 },
  top: { base: [.04, .033, .038], kind: 3 }, wood: { base: [.3, .16, .08], kind: 3 }, black: { base: [.02, .02, .025], kind: 0 },
  cyan: { base: [.35, 1.5, 1.75], kind: 6 }, pink: { base: [1.7, .35, 1.25], kind: 6 }, backlight: { base: [.62, .1, .44], kind: 6 }, warm: { base: [1.6, .95, .42], kind: 6 },
  red: { base: [.5, .06, .1], kind: 3 }, amber: { base: [.62, .3, .06], kind: 3 }, green: { base: [.08, .34, .2], kind: 3 }, clear: { base: [.5, .42, .6], kind: 3 },
} satisfies Record<string, Look>;
type Name = keyof typeof LOOKS;

export function buildLounge(ctx: Ctx, glows: Glow[], signs: Sign[]) {
  const gl = ctx.gl, r = rng(19);
  const unit = {
    box: new Box(gl), ball: new Sphere(gl, { radius: .5, widthSegments: 14, heightSegments: 10 }),
    tube: new Cylinder(gl, { radiusTop: .5, radiusBottom: .5, height: 1, radialSegments: 16 }),
    cone: new Cylinder(gl, { radiusTop: .14, radiusBottom: .5, height: 1, radialSegments: 24, openEnded: true }),
  };
  // Hundreds of small parts, but only one mesh per material.
  const batches = new Map<Name, { pos: number[]; nor: number[]; idx: number[] }>();
  const node = new Transform(), v = new Vec3();
  function put(shape: keyof typeof unit, look: Name, size: Vec, at: Vec, rot: Vec = [0, 0, 0]) {
    let b = batches.get(look);
    if (!b) batches.set(look, b = { pos: [], nor: [], idx: [] });
    node.position.set(...at); node.rotation.set(...rot); node.scale.set(...size); node.updateMatrix();
    const { position, normal, index } = unit[shape].attributes, first = b.pos.length / 3;
    for (let i = 0; i < position.data!.length; i += 3) {
      v.set(position.data![i], position.data![i + 1], position.data![i + 2]).applyMatrix4(node.matrix); b.pos.push(v[0], v[1], v[2]);
      v.set(normal.data![i] / size[0], normal.data![i + 1] / size[1], normal.data![i + 2] / size[2]).applyQuaternion(node.quaternion).normalize(); b.nor.push(v[0], v[1], v[2]);
    }
    for (const i of index.data!) b.idx.push(first + i);
  }
  const box = (look: Name, size: Vec, at: Vec, rot?: Vec) => put('box', look, size, at, rot);
  // A round bar between two points along one axis.
  const pipe = (look: Name, axis: 0 | 1 | 2, len: number, d: number, at: Vec) => put('tube', look, [d, len, d], at, axis === 0 ? [0, 0, Math.PI / 2] : axis === 2 ? [Math.PI / 2, 0, 0] : [0, 0, 0]);

  // Shell
  box('floor', [9, .1, 18], [1.1, -.05, -5.5]);
  box('planks', [9, .1, 18], [1.1, 3.75, -5.5]);
  box('brick', [.1, 3.8, 18], [-3, 1.85, -5.5]);
  box('brick', [.1, 3.8, 18], [5.2, 1.85, -5.5]);
  box('plaster', [9, 3.8, .1], [1.1, 1.85, -14]);

  // Left wall: steel columns with braces, a ledge, neon tubes
  for (const z of [-3.9, -7.4, -10.9]) {
    for (const dz of [-.3, .3]) box('steel', [.14, 3.7, .1], [-2.86, 1.85, z + dz]);
    for (let i = 0; i < 4; i++) box('steel', [.05, 1.02, .06], [-2.82, .55 + i * .86, z], [i % 2 ? .62 : -.62, 0, 0]);
    box('steel', [8.2, .24, .2], [1.1, 3.55, z]);
  }
  box('top', [.42, .06, 2.5], [-2.72, 1.12, -2.05]);
  for (const z of [-1.1, -3]) box('steel', [.36, .05, .05], [-2.76, .98, z], [0, 0, .5]);
  const tube = (y: number, z: number, h: number, d: number) => {
    box('cyan', [.045, h, d], [-2.9, y, z]);
    const n = Math.ceil(Math.max(h, d) / .16);
    for (let i = 0; i < n; i++) { const t = (i + .5) / n - .5; glows.push({ p: [X - 2.84, y + (h > d ? t * h : 0), z + (h > d ? 0 : t * d)], c: [.018, .1, .12], s: .42 }); }
  };
  tube(2.75, -1.5, 1, .045); tube(2.25, -2.2, .045, 1.4);
  tube(2.72, -5.1, .95, .045); tube(2.25, -5.75, .045, 1.3); tube(1.9, -6.4, .74, .045);
  box('pink', [.05, .75, .42], [-2.9, 2.3, -9.2]);
  glows.push({ p: [X - 2.8, 2.3, -9.2], c: [.4, .1, .35], s: 1.1 });
  box('black', [.3, .42, .3], [-2.72, 3.1, -6.3], [0, .5, .2]);

  // Booths, high backs with a padded roll on top
  for (const z of [-4.9, -7.3, -9.7]) {
    for (const s of [-1, 1]) {
      const back = z + s * .98;
      box('leather', [1.5, .95, .16], [-2.1, .72, back]);
      pipe('leather', 0, 1.5, .2, [-2.1, 1.2, back]);
      box('leather', [1.5, .2, .52], [-2.1, .42, back - s * .3]);
      box('black', [1.44, .32, .46], [-2.1, .16, back - s * .3]);
      for (let i = 0; i < 4; i++) box('black', [.012, .7, .175], [-2.66 + i * .37, .78, back]);
    }
    box('top', [1.25, .05, .62], [-2.2, .78, z]);
    pipe('steel', 1, .76, .08, [-2.1, .38, z]);
    put('ball', 'warm', [.07, .09, .07], [-2.4, .86, z]);
    glows.push({ p: [X - 2.4, .9, z], c: [.35, .17, .05], s: .35 });
  }
  // Seat and table right in front of the player
  box('leather', [.62, .24, 1.9], [-2.45, .44, -1.35]);
  box('leather', [.2, .7, 1.9], [-2.82, .82, -1.35]);
  box('top', [1.5, .06, .85], [-.75, .76, -1.75]);
  box('chrome', [1.52, .025, .87], [-.75, .725, -1.75]);
  pipe('steel', 1, .72, .1, [-.75, .36, -1.75]);
  put('tube', 'steel', [.55, .04, .55], [-.75, .02, -1.75]);
  for (const [x, z, c] of [[-1.05, -1.65, 'amber'], [-.4, -1.85, 'red']] as const) {
    put('tube', 'clear', [.075, .02, .075], [x, .8, z]);
    put('tube', c, [.07, .09, .07], [x, .855, z]);
  }

  // Counter: ribbed metal front, lacquered top, light under the edge, foot rail
  box('panel', [.75, 1.02, 9], [2.75, .51, -8]);
  box('panel', [2.4, 1.02, .75], [3.95, .51, -3.85]);
  for (let i = 0; i < 9; i++) box('steel', [.03, 1, .06], [2.365, .5, -3.7 - i * 1.06]);
  for (let i = 0; i < 3; i++) box('steel', [.06, 1, .03], [2.6 + i * 1.1, .5, -3.465]);
  box('top', [1.02, .08, 9.2], [2.72, 1.08, -7.95]);
  box('top', [2.7, .08, 1], [3.85, 1.08, -3.85]);
  box('warm', [.03, .025, 8.9], [2.35, 1.015, -8]);
  box('warm', [2.6, .025, .03], [3.8, 1.015, -3.45]);
  pipe('chrome', 2, 9, .055, [2.16, .2, -7.9]);
  pipe('chrome', 0, 3, .055, [3.65, .2, -3.25]);
  for (let i = 0; i < 6; i++) box('chrome', [.22, .03, .03], [2.26, .2, -3.9 - i * 1.6]);

  // Stools with a back
  const stool = (x: number, z: number, turn: number) => {
    const c = Math.cos(turn), s = Math.sin(turn), at = (dx: number, y: number, dz: number): Vec => [x + dx * c + dz * s, y, z - dx * s + dz * c];
    put('tube', 'wood', [.4, .06, .4], at(0, .76, 0));
    put('tube', 'steel', [.36, .03, .36], at(0, .715, 0));
    for (const a of [-1, 1]) for (const b of [-1, 1]) box('steel', [.032, .74, .032], at(a * .17, .36, b * .17), [b * .11, turn, -a * .11]);
    for (const b of [-1, 1]) box('steel', [.35, .022, .022], at(0, .3, b * .18), [0, turn, 0]);
    for (const a of [-1, 1]) box('steel', [.022, .022, .35], at(a * .18, .3, 0), [0, turn, 0]);
    for (const b of [-1, 1]) box('steel', [.025, .36, .025], at(-.2, .93, b * .14), [0, turn, .12]);
    box('wood', [.035, .17, .36], at(-.225, 1.07, 0), [0, turn, .12]);
  };
  for (let i = 0; i < 7; i++) stool(1.75, -4.5 - i * 1.18, (r() - .5) * .5);
  stool(3.6, -2.85, -Math.PI / 2 + .3);

  // Shelves on the right wall: lit from behind, full of bottles
  const bottles: Name[] = ['red', 'amber', 'amber', 'green', 'clear', 'red'];
  for (const z of [-5.2, -8.1, -11]) {
    box('backlight', [.03, 1.75, 2.3], [5.1, 2.05, z]);
    glows.push({ p: [X + 4.7, 2.1, z], c: [.2, .03, .14], s: 2.2 });
    for (const dz of [-1.2, 0, 1.2]) box('steel', [.36, 1.95, .05], [4.95, 2.05, z + dz]);
    for (let k = 0; k < 4; k++) {
      const y = 1.2 + k * .48;
      box('wood', [.38, .035, 2.4], [4.94, y, z]);
      if (k) box('pink', [.02, .02, 2.3], [5.05, y - .035, z]);
      if (k === 3) continue;
      for (let i = 0; i < 17; i++) {
        const c = bottles[Math.floor(r() * 6)], h = .17 + r() * .1, w = .065 + r() * .025, bz = z - 1.1 + i * .137;
        if (Math.abs(bz - z) < .05) continue;
        put('tube', c, [w, h, w], [4.86 + r() * .06, y + .02 + h / 2, bz]);
        put('tube', c, [w * .38, .1, w * .38], [4.88, y + .06 + h, bz]);
      }
    }
  }
  // Back counter with glasses, the taps and the till
  box('top', [.5, .95, 9], [4.9, .48, -8]);
  for (let i = 0; i < 34; i++) put('tube', 'clear', [.06, .1 + r() * .05, .06], [4.75 + r() * .2, 1.02, -4.2 - i * .23]);
  for (const z of [-6.1, -9.2]) {
    pipe('chrome', 1, .36, .07, [2.85, 1.3, z]);
    pipe('chrome', 2, .55, .07, [2.85, 1.47, z]);
    for (const dz of [-.2, 0, .2]) { pipe('chrome', 0, .14, .025, [2.93, 1.43, z + dz]); box('red', [.03, .14, .03], [2.85, 1.57, z + dz]); }
  }
  for (let i = 0; i < 9; i++) put('tube', i % 3 ? 'clear' : 'chrome', [.08, .13 + r() * .1, .08], [2.65 + r() * .25, 1.2, -4.5 - i * .9]);
  box('black', [.3, .28, .36], [3.9, 1.27, -3.95], [0, .3, .25]);
  box('black', [.08, .62, 1.05], [4.6, 2.75, -6.65], [0, 0, .12]);
  ad(ctx, [.98, .55], [X + 4.55, 2.75, -6.65], -Math.PI / 2, [.22, .88, 1], [1, .2, .6], 6);

  // Ceiling: pipes, the big duct, an air conditioner
  for (const [x, y, d] of [[-1.5, 3.4, .1], [-1.28, 3.45, .07], [-.3, 3.42, .12], [-.08, 3.46, .08], [.14, 3.42, .1]] as const) pipe('steel', 2, 14.5, d, [x, y, -6.5]);
  pipe('duct', 2, 11.5, .5, [3.75, 3.2, -8]);
  for (let i = 0; i < 10; i++) pipe('chrome', 2, .05, .54, [3.75, 3.2, -2.8 - i * 1.18]);
  pipe('duct', 0, 4.4, .42, [1.7, 3.2, -13.2]);
  box('duct', [1.1, .26, .8], [1.1, 3.3, -9.2]);
  box('black', [.95, .02, .12], [1.1, 3.165, -8.95]);

  // Lamps over the counter, bare bulbs over the booths
  for (const z of [-3.6, -5.7, -7.9, -10.2]) {
    pipe('black', 1, 1.1, .015, [2.35, 3.15, z]);
    put('cone', 'black', [.5, .24, .5], [2.35, 2.54, z]);
    put('cone', 'warm', [.44, .16, .44], [2.35, 2.5, z]);
    put('ball', 'warm', [.13, .17, .13], [2.35, 2.42, z]);
    glows.push({ p: [X + 2.35, 2.4, z], c: [.75, .42, .17], s: .75 });
  }
  for (const [x, y, z] of [[-1.7, 2.55, -4.9], [-1.5, 2.45, -7.3], [-1.7, 2.5, -9.7]]) {
    pipe('black', 1, 3.7 - y, .012, [x, (3.7 + y) / 2, z]);
    put('ball', 'warm', [.09, .14, .09], [x, y, z]);
    glows.push({ p: [X + x, y, z], c: [.6, .32, .12], s: .5 });
  }
  signs.push({ p: [X + .6, 2.25, -13.9], axis: [1, 0, 0], size: [3.4, .85], cell: hCell(1), col: [1, .18, .6] });

  const look = { uBase: { value: [0, 0, 0] as Vec }, uKind: { value: 0 } };
  const program = new Program(gl, { vertex: G.LIT_VERT, fragment: G.ROOM_FRAG, cullFace: false, uniforms: { uTime: ctx.time, uRoom: { value: [X, 0, 0] }, ...look } });
  for (const [name, b] of batches) {
    const n = b.pos.length / 3;
    const geometry = new Geometry(gl, { position: { size: 3, data: new Float32Array(b.pos) }, normal: { size: 3, data: new Float32Array(b.nor) }, uv: { size: 2, data: new Float32Array(n * 2) }, index: { data: new Uint32Array(b.idx) } });
    const mesh = new Mesh(gl, { geometry, program });
    mesh.position.set(X, 0, 0);
    mesh.onBeforeRender(() => { look.uBase.value = LOOKS[name].base as Vec; look.uKind.value = LOOKS[name].kind; });
    mesh.setParent(ctx.scene);
  }
}
