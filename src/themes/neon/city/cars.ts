import { Transform, Vec3, type Program } from 'ogl';
import { ACCENT, box, type dynamicGlows } from './props';
import { PATHS, type Ctx, type Vec } from './world';

type Dyn = ReturnType<typeof dynamicGlows>;
type Car = { root: Transform; col: Vec; path: number; s: number; speed: number; falling: boolean; wreck: number; vel: Vec3; spin: Vec3 };
type Spark = { p: Vec3; v: Vec3; life: number; max: number; c: Vec; s: number; g: number };

const LIGHTS: [Vec, Vec, number][] = [
  [[2.8, 0, .75], [1, .95, .85], 1.1], [[2.8, 0, -.75], [1, .95, .85], 1.1],
  [[-2.8, .1, .8], [1, .12, .2], .9], [[-2.8, .1, -.8], [1, .12, .2], .9],
];

// Hover car built from boxes; local +x is forward.
export function carBody(ctx: Ctx, program: Program, col: Vec) {
  const root = new Transform();
  root.setParent(ctx.scene);
  box(ctx.gl, program, [5.4, 1, 2.3], [0, 0, 0], { base: [.07, .06, .12], emissive: col, mode: 1 }, root);
  box(ctx.gl, program, [3.4, .5, 2.1], [1.6, -.2, 0], { base: [.05, .05, .1] }, root, [0, 0, -.18]);
  box(ctx.gl, program, [2.4, .75, 1.8], [-.3, .8, 0], { base: [.1, .1, .2], emissive: [.3, .9, 1], mode: 4 }, root);
  for (const z of [-1.5, 1.5]) box(ctx.gl, program, [1.8, .55, .6], [-1.4, -.15, z], { base: col, emissive: col, mode: 3 }, root);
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
    const car: Car = { root: carBody(ctx, program, col), col, path: 0, s: 0, speed: 0, falling: false, wreck: 0, vel: new Vec3(), spin: new Vec3() };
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
