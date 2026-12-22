import { Geometry, Transform, Vec3, type Program } from 'ogl';
import { ACCENT, box, lit, type dynamicGlows } from './props';
import { PATHS, type Ctx, type Vec } from './world';

type Dyn = ReturnType<typeof dynamicGlows>;
type Car = { root: Transform; col: Vec; path: number; s: number; speed: number; falling: boolean; wreck: number; vel: Vec3; spin: Vec3 };
type Spark = { p: Vec3; v: Vec3; life: number; max: number; c: Vec; s: number; g: number };

const LIGHTS: [Vec, Vec, number][] = [
  [[2.8, 0, .75], [1, .95, .85], 1.1], [[2.8, 0, -.75], [1, .95, .85], 1.1],
  [[-2.8, .1, .8], [1, .12, .2], .9], [[-2.8, .1, -.8], [1, .12, .2], .9],
];

// A side profile (x forward, y up) pulled out to both sides; `half` gives the half width at a height.
function extrude(ctx: Ctx, pts: [number, number][], half: (y: number) => number) {
  const pos: number[] = [], nor: number[] = [];
  const tri = (a: Vec, b: Vec, c: Vec) => {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1;
    pos.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) nor.push(n[0] / l, n[1] / l, n[2] / l);
  };
  const at = ([x, y]: [number, number], side: number): Vec => [x, y, side * half(y)];
  const mid = pts.reduce<[number, number]>((m, p) => [m[0] + p[0] / pts.length, m[1] + p[1] / pts.length], [0, 0]);
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length];
    tri(at(mid, 1), at(q, 1), at(p, 1));
    tri(at(mid, -1), at(p, -1), at(q, -1));
    tri(at(p, 1), at(q, 1), at(q, -1));
    tri(at(p, 1), at(q, -1), at(p, -1));
  });
  return new Geometry(ctx.gl, { position: { size: 3, data: new Float32Array(pos) }, normal: { size: 3, data: new Float32Array(nor) }, uv: { size: 2, data: new Float32Array(pos.length / 3 * 2) } });
}

// Three designs, local +x is forward: wedge coupe (also your parked car), taxi with a roof sign, delivery van.
const BODIES: { low: [number, number][]; cabin: [number, number][]; taper: number }[] = [
  { low: [[2.85, -.2], [2.75, 0], [1.1, .27], [-.3, .36], [-2.45, .5], [-2.75, .42], [-2.8, -.1], [-2.6, -.42], [2.5, -.42]], cabin: [[1.15, .25], [.05, .84], [-.95, .88], [-2.45, .5]], taper: .62 },
  { low: [[2.6, -.2], [2.55, .22], [1.25, .4], [-1.9, .42], [-2.6, .36], [-2.65, -.2], [-2.4, -.45], [2.3, -.45]], cabin: [[1.3, .38], [.6, 1.08], [-1.2, 1.1], [-1.9, .4]], taper: .4 },
  { low: [[2.6, -.3], [2.55, .15], [2.1, .4], [-2.7, .4], [-2.75, -.35], [2.4, -.5]], cabin: [[2.1, .38], [1.45, 1.35], [-2.6, 1.42], [-2.7, .38]], taper: .18 },
];
export function carBody(ctx: Ctx, program: Program, col: Vec, kind: number) {
  const root = new Transform(), g = ctx.gl, { low, cabin, taper } = BODIES[kind];
  root.setParent(ctx.scene);
  const base = ([[.035, .035, .05], [.2, .12, .02], [.1, .11, .14]] as Vec[])[kind];
  const paint = { base, mode: 8 };
  const strip = (size: Vec, pos: Vec, c: Vec) => box(g, program, size, pos, { base: c, emissive: c, mode: 3 }, root);
  lit(g, program, extrude(ctx, low, (y) => 1.2 - Math.max(0, y) * .2), paint, root);
  lit(g, program, extrude(ctx, cabin, (y) => 1.08 - Math.max(0, y - .3) * taper), { base: [0, 0, 0], mode: 4 }, root);
  if (kind === 0) {
    // Louvres over the rear window, a wing and a split light bar.
    for (let i = 0; i < 5; i++) box(g, program, [.16, .03, 1.45 + i * .1], [-1.15 - i * .25, .87 - i * .06, 0], paint, root, [0, 0, .1]);
    box(g, program, [.34, .05, 2.3], [-2.6, .68, 0], paint, root, [0, 0, -.1]);
    for (const z of [-1, 1]) box(g, program, [.2, .24, .06], [-2.55, .56, z], paint, root);
  } else if (kind === 1) {
    box(g, program, [.9, .06, 1.3], [-.3, 1.11, 0], paint, root);
    strip([.3, .2, .8], [-.2, 1.25, 0], [1, .7, .2]);
  } else {
    box(g, program, [2.9, .95, .04], [-1.15, .85, 1.0], paint, root);
    box(g, program, [2.9, .95, .04], [-1.15, .85, -1.0], paint, root);
    strip([2.4, .1, .03], [-1.15, .95, 1.04], col);
    strip([2.4, .1, .03], [-1.15, .95, -1.04], col);
  }
  const back = kind === 0 ? -2.8 : kind === 1 ? -2.65 : -2.75;
  box(g, program, [.03, .3, 2], [back, .14, 0], { base: [.01, .01, .012] }, root);
  for (const z of [-1, 1]) {
    for (let i = 0; i < 3; i++) strip([.04, .13, .22], [back - .01, .17, z * (.34 + i * .27)], [1, .1, .1]);
    strip([.05, .08, .5], [2.6, 0, z * .8], [1, .95, .8]);
    box(g, program, [4.6, .1, .05], [-.05, -.4, z * 1.2], { base: [.012, .012, .016] }, root);
  }
  box(g, program, [.02, .14, .5], [back - .015, -.12, 0], { base: [.45, .45, .42] }, root);
  return root;
}

// Arc-length lookup along a polyline.
function sampler(pts: Vec[]) {
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
  const len = acc[acc.length - 1];
  return {
    len,
    at(s: number, out: Vec3, dir: Vec3) {
      let i = 1;
      while (i < acc.length - 1 && acc[i] < s) i++;
      const t = Math.min(1, Math.max(0, (s - acc[i - 1]) / (acc[i] - acc[i - 1] || 1)));
      const a = pts[i - 1], b = pts[i];
      out.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
      dir.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    },
  };
}

export function buildCars(ctx: Ctx, program: Program, count: number) {
  const tmp = new Vec3(), dir = new Vec3();
  const paths = PATHS.map(sampler);
  const sparks: Spark[] = [];
  const cars: Car[] = Array.from({ length: count }, (_, i) => {
    const col = ACCENT[i % 4];
    const car: Car = { root: carBody(ctx, program, col, i % 3), col, path: 0, s: 0, speed: 0, falling: false, wreck: 0, vel: new Vec3(), spin: new Vec3() };
    spawn(car, true);
    return car;
  });

  function spawn(c: Car, initial = false) {
    c.path = Math.floor(Math.random() * paths.length);
    c.s = initial ? Math.random() * paths[c.path].len : 0;
    c.speed = 13 + Math.random() * 9;
    c.falling = false;
    c.wreck = 0;
    c.root.rotation.set(0, 0, 0);
  }

  function burst(p: Vec3, n: number, up = 6) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, b = Math.random() * Math.PI - Math.PI / 2, s = 6 + Math.random() * 20;
      sparks.push({
        p: p.clone(), v: new Vec3(Math.cos(a) * Math.cos(b) * s, Math.abs(Math.sin(b)) * s + up, Math.sin(a) * Math.cos(b) * s),
        life: 0, max: .5 + Math.random() * .9, c: Math.random() < .7 ? [1, .62, .2] : [1, .95, .7], s: .4 + Math.random() * .5, g: 26,
      });
    }
    sparks.push({ p: p.clone(), v: new Vec3(), life: 0, max: .35, c: [1, .7, .4], s: 12, g: 0 });
  }

  return {
    cars,
    update(dt: number, t: number, glow: Dyn) {
      for (const c of cars) {
        const p = c.root.position;
        if (c.wreck > 0) {
          c.wreck -= dt;
          if (Math.random() < .6) sparks.push({ p: p.clone().add(new Vec3((Math.random() - .5) * 2, .5, (Math.random() - .5) * 2)), v: new Vec3((Math.random() - .5), 2 + Math.random() * 3, (Math.random() - .5)), life: 0, max: .9, c: Math.random() < .5 ? [1, .4, .1] : [1, .75, .3], s: 1.6, g: -1 });
          if (c.wreck <= 0) spawn(c);
        } else if (!c.falling) {
          const path = paths[c.path];
          c.s += c.speed * dt;
          if (c.s > path.len) spawn(c);
          path.at(c.s, tmp, dir);
          p.set(tmp.x, tmp.y + 1.05 + Math.sin(t * 2 + c.s) * .08, tmp.z);
          c.root.rotation.set(0, Math.atan2(-dir.z, dir.x), Math.sin(t * 1.3 + c.s * .1) * .03);
        } else {
          c.vel.y -= 28 * dt;
          p.add(tmp.copy(c.vel).scale(dt));
          c.root.rotation.x += c.spin.x * dt;
          c.root.rotation.z += c.spin.z * dt;
          for (let k = 0; k < 2; k++) sparks.push({ p: p.clone(), v: new Vec3((Math.random() - .5) * 3, 2 + Math.random() * 2, (Math.random() - .5) * 3), life: 0, max: .7, c: k ? [1, .35, .1] : [1, .8, .3], s: 1.8, g: -2 });
          if (p.y < .7) {
            p.y = .7;
            c.falling = false;
            c.wreck = 3.5;
            c.root.rotation.set(Math.PI * .9, c.root.rotation.y, .2);
            burst(p, 40, 4);
          }
        }
        c.root.updateMatrixWorld();
        if (c.wreck <= 0) {
          for (const [lp, lc, ls] of LIGHTS) glow.add(tmp.set(...lp).applyMatrix4(c.root.worldMatrix), lc, ls);
          glow.add(tmp.set(0, -.8, 0).applyMatrix4(c.root.worldMatrix), c.col.map((v) => v * .8) as Vec, 4.5);
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        if (s.life > s.max) { sparks.splice(i, 1); continue; }
        s.v.y -= s.g * dt;
        s.p.add(tmp.copy(s.v).scale(dt));
        if (s.p.y < .05) { s.p.y = .05; s.v.y *= -.3; }
        const k = 1 - s.life / s.max;
        glow.add(s.p, s.c.map((v) => v * k) as Vec, s.s * (.4 + k * .6));
      }
      if (sparks.length > 200) sparks.splice(0, sparks.length - 200);
    },
    crash(i: number) {
      const c = cars[i];
      if (c.falling || c.wreck > 0) return;
      paths[c.path].at(c.s, tmp, dir);
      c.falling = true;
      c.vel.set(dir.x * c.speed, 4, dir.z * c.speed);
      c.spin.set((Math.random() - .5) * 8, 0, (Math.random() - .5) * 8);
      burst(c.root.position, 36);
    },
  };
}
