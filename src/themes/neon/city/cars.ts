import { Transform, Vec3, type Program } from 'ogl';
import { ACCENT, box, type dynamicGlows } from './props';
import type { Ctx, Vec } from './world';

type Dyn = ReturnType<typeof dynamicGlows>;
type Car = { root: Transform; vel: Vec3; col: Vec; falling: boolean; spin: Vec3; wobble: number };
type Spark = { p: Vec3; v: Vec3; life: number; max: number; c: Vec; s: number; g: number };

const LIGHTS: [Vec, Vec, number][] = [
  [[2.8, 0, .75], [1, .95, .85], 1.1], [[2.8, 0, -.75], [1, .95, .85], 1.1],
  [[-2.8, .1, .8], [1, .12, .2], .9], [[-2.8, .1, -.8], [1, .12, .2], .9],
];

export function buildCars(ctx: Ctx, program: Program, count: number) {
  const tmp = new Vec3();
  const sparks: Spark[] = [];
  const cars: Car[] = Array.from({ length: count }, (_, i) => {
    const root = new Transform();
    root.setParent(ctx.scene);
    const col = ACCENT[i % 4];
    box(ctx.gl, program, [5.4, 1, 2.3], [0, 0, 0], { base: [.07, .06, .12], emissive: col, mode: 1 }, root);
    box(ctx.gl, program, [3.4, .5, 2.1], [1.6, -.2, 0], { base: [.05, .05, .1] }, root, [0, 0, -.18]);
    box(ctx.gl, program, [2.4, .75, 1.8], [-.3, .8, 0], { base: [.1, .1, .2], emissive: [.3, .9, 1], mode: 4 }, root);
    for (const z of [-1.5, 1.5]) box(ctx.gl, program, [1.8, .55, .6], [-1.4, -.15, z], { base: col, emissive: col, mode: 3 }, root);
    const car = { root, vel: new Vec3(), col, falling: false, spin: new Vec3(), wobble: 0 };
    spawn(car, true);
    return car;
  });

  function spawn(c: Car, initial = false) {
    const dir = Math.random() < .55 ? 1 : -1; // +1 flies toward the street camera
    const side = Math.random() < .5 ? -1 : 1;
    const x = side * (10 + Math.random() * 26);
    const y = 72 + Math.random() * 95;
    const z = dir > 0 ? -800 + (initial ? Math.random() * 800 : 0) : 280 - (initial ? Math.random() * 500 : 0);
    c.root.position.set(x, y, z);
    c.root.rotation.set(0, dir > 0 ? -Math.PI / 2 : Math.PI / 2, 0);
    c.vel.set(0, 0, dir * (42 + Math.random() * 38));
    c.falling = false;
    c.wobble = Math.random() * 10;
  }

  function burst(p: Vec3, n: number) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, b = Math.random() * Math.PI - Math.PI / 2, s = 8 + Math.random() * 26;
      sparks.push({
        p: p.clone(), v: new Vec3(Math.cos(a) * Math.cos(b) * s, Math.sin(b) * s + 6, Math.sin(a) * Math.cos(b) * s),
        life: 0, max: .5 + Math.random() * .9, c: Math.random() < .7 ? [1, .62, .2] : [1, .95, .7], s: .5 + Math.random() * .6, g: 30,
      });
    }
    sparks.push({ p: p.clone(), v: new Vec3(), life: 0, max: .35, c: [1, .7, .4], s: 16, g: 0 });
  }

  return {
    cars,
    update(dt: number, t: number, glow: Dyn) {
      for (const c of cars) {
        const p = c.root.position;
        if (!c.falling) {
          p.add(tmp.copy(c.vel).scale(dt));
          p.x += Math.sin(t * .6 + c.wobble) * dt * 3;
          p.y += Math.cos(t * .45 + c.wobble) * dt * 1.5;
          c.root.rotation.x = Math.sin(t * .6 + c.wobble) * .12;
          if (p.z > 300 || p.z < -850) spawn(c);
        } else {
          c.vel.y -= 32 * dt;
          p.add(tmp.copy(c.vel).scale(dt));
          c.root.rotation.x += c.spin.x * dt;
          c.root.rotation.z += c.spin.z * dt;
          c.root.rotation.y += c.spin.y * dt;
          for (let k = 0; k < 2; k++) {
            sparks.push({ p: p.clone(), v: new Vec3((Math.random() - .5) * 4, 2 + Math.random() * 3, (Math.random() - .5) * 4), life: 0, max: .8, c: k ? [1, .35, .1] : [1, .8, .3], s: 2.2, g: -2 });
          }
          if (p.y < -340) spawn(c);
        }
        c.root.updateMatrixWorld();
        for (const [lp, lc, ls] of LIGHTS) glow.add(tmp.set(...lp).applyMatrix4(c.root.worldMatrix), lc, ls);
        glow.add(tmp.set(0, -.8, 0).applyMatrix4(c.root.worldMatrix), c.col.map((v) => v * .8) as Vec, 4.5);
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        if (s.life > s.max) { sparks.splice(i, 1); continue; }
        s.v.y -= s.g * dt;
        s.p.add(tmp.copy(s.v).scale(dt));
        const k = 1 - s.life / s.max;
        glow.add(s.p, s.c.map((v) => v * k) as Vec, s.s * (.4 + k * .6));
      }
      if (sparks.length > 160) sparks.splice(0, sparks.length - 160);
    },
    crash(i: number) {
      const c = cars[i];
      if (c.falling) return;
      c.falling = true;
      c.vel.y += 10;
      c.spin.set((Math.random() - .5) * 9, (Math.random() - .5) * 3, (Math.random() - .5) * 9);
      burst(c.root.position, 46);
    },
  };
}
