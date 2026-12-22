import { Camera, Renderer, Transform, Vec3 } from 'ogl';
import { buildCars } from './cars';
import { buildLounge, LOUNGE_CAM } from './bar';
import { BAR_DOOR, buildBarFront, buildCockpit } from './interiors';
import { nearest, type Scene } from './pick';
import { PINS } from '../map';
import { ad, buildBillboard, buildMixue, buildSigns, dynamicGlows, hCell, litProgram, MIXUE, staticGlows, type Glow, type Sign } from './props';
import { buildBridges, buildGround, buildParkedCar, buildSidewalks, buildStreetFurniture, CAR, facadeWindow, residentWindow, type Light, type Resident } from './street';
import { L, buildRain, buildSky, buildTowers, buildTraffic, mixV, type Ctx, type Pics, type Vec } from './world';

export type City = { setScene(s: Scene): void; dispose(): void };
type Pose = { pos: Vec; at: Vec };

const UI = 'a,button,input,select,textarea,label,[role],header,nav,.vmq-card';
const ease = (t: number) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const POSES: Record<Scene, Pose> = {
  street: { pos: [.5, 1.7, 40], at: [0, 30, -40] },
  cockpit: { pos: [CAR[0], 1.5, CAR[2] + .35], at: [CAR[0] - .5, 6, -60] },
  house: { pos: [1.5, 1.75, 34], at: [L.bar.x + L.bar.w / 2, 3.6, 25] },
  room: LOUNGE_CAM,
};
const APPROACH: Partial<Record<Scene, Pose>> = {
  cockpit: { pos: [CAR[0] - 2.4, 1.6, CAR[2] + 1.6], at: [CAR[0], 1.1, CAR[2] - 1] },
  room: { pos: [BAR_DOOR[0] + 1.2, 1.6, BAR_DOOR[2]], at: [BAR_DOOR[0] - 3, 1.5, BAR_DOOR[2]] },
};
const PEEK: Record<Scene, number> = { street: 1.2, house: .7, room: .55, cockpit: .12 };

export function createCity(el: HTMLElement, fade: HTMLElement, opts: { scene: Scene; still: boolean; pics: Pics; onExit: () => void; onSlow?: () => void }): City | null {
  let renderer: Renderer;
  try {
    renderer = new Renderer({ dpr: Math.min(devicePixelRatio, 1.5), antialias: true });
  } catch {
    return null; // no WebGL (jsdom, old devices): the CSS gradient stays
  }
  const gl = renderer.gl;
  if (!gl || !renderer.isWebgl2) { gl?.getExtension('WEBGL_lose_context')?.loseContext(); return null; }
  gl.clearColor(.03, .02, .08, 1);
  gl.canvas.style.width = gl.canvas.style.height = '100%';
  el.appendChild(gl.canvas);

  const scene = new Transform();
  const camera = new Camera(gl, { fov: 55, near: .05, far: 3200 });
  const time = { value: 0 };
  const ctx: Ctx = { gl, scene, time, pics: opts.pics };
  const program = litProgram(ctx);
  const sky = buildSky(ctx);
  const { tops } = buildTowers(ctx);
  buildTraffic(ctx);
  const rain = buildRain(ctx);
  const glows: Glow[] = [], lights: Light[] = [], extra: Sign[] = [];
  buildBridges(ctx, program);
  buildMixue(ctx, program);
  buildStreetFurniture(ctx, program, glows, lights);
  buildSidewalks(ctx, program, glows, lights, extra);
  buildBarFront(ctx, program, glows, extra, lights);
  const car = buildParkedCar(ctx, program, lights);
  const parked = car.root;
  buildLounge(ctx, glows, extra);
  const billboard = buildBillboard(ctx, program);
  const cockpit = buildCockpit(ctx, program);
  const fig = L.figure;
  extra.push(
    { p: [L.arasaka.x + 4, L.arasaka.top - 30, L.arasaka.z + L.arasaka.d / 2 + .5], axis: [1, 0, 0], size: [40, 10], cell: hCell(0), col: [1, .18, .28] },
    { p: [L.arasaka.x + L.arasaka.w / 2 + .5, L.arasaka.top - 30, L.arasaka.z], axis: [0, 0, -1], size: [40, 10], cell: hCell(0), col: [1, .18, .28] },
    { p: [fig.x - fig.w / 2 - .3, 34, 20], axis: [0, 0, 1], size: [16, 4], cell: hCell(3), col: [.22, .88, 1] },
  );
  lights.push({ p: [fig.x - fig.w / 2 - .5, 5, 16], c: [.8, .75, .8] });
  const signs = buildSigns(ctx, extra);
  glows.push(...signs.halos);
  signs.list.filter((s) => s.p[1] < 16 && s.p[2] > -40 && s.p[0] < 4000).slice(0, 6).forEach((s) => lights.push({ p: s.p, c: s.col.map((v) => v * .7) as Vec }));
  buildGround(ctx, lights);
  for (const [i, p] of tops.entries()) glows.push({ p, c: i % 3 ? [1, .1, .15] : [1, .6, .2], s: 2.2, blink: [.5 + (i % 4) * .1, (i * .37) % 1] });
  ad(ctx, [26, 46], [L.canyon - .4, 70, -120], -Math.PI / 2, [1, .2, .6], [.22, .88, 1], 1);
  ad(ctx, [40, 22], [-L.canyon + .4, 110, -260], Math.PI / 2, [.22, .88, 1], [.62, .36, 1], 2);

  // People behind real windows: one wanders from window to window, three others idle, smoke or phone.
  const walkWins = [-7, -6, -5].map((k, i) => residentWindow(gl, ctx, facadeWindow(fig, -1, k, 2), -Math.PI / 2, [1.5, 1.15, .85], 3 + i, 0, i === 1));
  const idlers: Resident[] = [
    residentWindow(gl, ctx, facadeWindow(L.bar, 1, -7, 4), Math.PI / 2, [1.4, .8, .7], 9, 1, true),
    residentWindow(gl, ctx, facadeWindow(fig, -1, -9, 4), -Math.PI / 2, [.8, 1, 1.4], 12, 2, true),
    residentWindow(gl, ctx, facadeWindow(L.arasaka, 1, 3, 6), Math.PI / 2, [1, .7, .45], 15, 0, true),
  ];
  const walker = { i: 1, phase: 'stay' as 'stay' | 'out' | 'in', t: 0, dir: 1 };

  staticGlows(ctx, glows);
  const cars = buildCars(ctx, program, 5);
  const dyn = dynamicGlows(ctx, 320);

  let current: Scene = opts.scene;
  let cam: Pose = POSES[current];
  let move: { from: Pose; to: Scene; t: number; cut: boolean; approach: Pose } | null = null;
  const mouse = [0, 0], peek = [0, 0];
  let pointer = [-1, -1];

  function setScene(next: Scene) {
    if (next === current && !move) return;
    const cut = next === 'cockpit' || next === 'room' || current === 'cockpit' || current === 'room';
    const approach = APPROACH[next] ?? { pos: mixV(cam.pos, cam.at, -.01), at: cam.at };
    if (opts.still) { current = next; cam = POSES[next]; render(); return; }
    move = { from: { pos: [...cam.pos], at: [...cam.at] }, to: next, t: 0, cut, approach };
  }

  const tmp = new Vec3();
  const size = { w: 1, h: 1 };
  function screen(p: Vec3 | Vec): [number, number, number] | null {
    tmp.set(p[0], p[1], p[2]);
    camera.project(tmp);
    if (tmp.z > 1 || tmp.z < -1) return null;
    return [(tmp.x * .5 + .5) * size.w, (.5 - tmp.y * .5) * size.h, tmp.z];
  }
  const camRight = (): Vec => { const m = camera.worldMatrix; return [m[0], m[1], m[2]]; };

  type Target = { kind: 'car' | 'pin' | 'resident' | 'sign' | 'exit'; i: number };
  const residents = () => [walkWins[walker.i], ...idlers];
  function targets() {
    const out: { x: number; y: number; r: number; t: Target }[] = [];
    cars.cars.forEach((c, i) => {
      if (c.falling || c.wreck > 0) return;
      const s = screen(c.root.position);
      const r = camRight();
      const e = s && screen([c.root.position.x + r[0] * 3, c.root.position.y + r[1] * 3, c.root.position.z + r[2] * 3]);
      if (s && e) out.push({ x: s[0], y: s[1], r: Math.max(26, Math.hypot(e[0] - s[0], e[1] - s[1]) * 1.3), t: { kind: 'car', i } });
    });
    const door = screen(MIXUE);
    if (door) out.push({ x: door[0], y: door[1], r: size.h * .09, t: { kind: 'exit', i: 0 } });
    PINS.forEach((_, i) => {
      const s = screen(billboard.pinWorld(i));
      if (s) out.push({ x: s[0], y: s[1], r: 22, t: { kind: 'pin', i } });
    });
    residents().forEach((w, i) => {
      const s = screen([w.mesh.position.x, w.mesh.position.y, w.mesh.position.z]);
      if (s) out.push({ x: s[0], y: s[1], r: Math.max(30, size.h * .04), t: { kind: 'resident', i } });
    });
    signs.list.forEach((sg, i) => {
      const s = sg.p[0] < 4000 ? screen(sg.p) : null;
      if (s && s[2] < .9995) out.push({ x: s[0], y: s[1], r: 18, t: { kind: 'sign', i } });
    });
    return out;
  }

  const interactive = () => current === 'street' && !move && !opts.still;
  const onUi = (e: Event) => e.target instanceof Element && !!e.target.closest(UI);
  function onMove(e: PointerEvent) {
    const r = el.getBoundingClientRect();
    mouse[0] = (e.clientX - r.left) / r.width * 2 - 1;
    mouse[1] = (e.clientY - r.top) / r.height * 2 - 1;
    pointer = [e.clientX - r.left, e.clientY - r.top];
    const hover = interactive() && !onUi(e) && nearest(targets(), pointer[0], pointer[1]) !== null;
    document.documentElement.classList.toggle('neon-hover', hover);
  }
  function onDown(e: PointerEvent) {
    if (!interactive() || onUi(e) || e.button !== 0) return;
    const r = el.getBoundingClientRect();
    const hit = nearest(targets(), e.clientX - r.left, e.clientY - r.top);
    if (!hit) return;
    if (hit.kind === 'exit') opts.onExit();
    else if (hit.kind === 'car') cars.crash(hit.i);
    else if (hit.kind === 'pin') billboard.select(hit.i);
    else if (hit.kind === 'resident') residents()[hit.i].u.uWave.value = 0;
    else signs.glitch(hit.i, time.value);
  }
  addEventListener('pointermove', onMove);
  addEventListener('pointerdown', onDown);

  function resize() {
    size.w = el.clientWidth || innerWidth;
    size.h = el.clientHeight || innerHeight;
    renderer.setSize(size.w, size.h);
    if (opts.still) render();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(el);

  function apply(p: Pose) {
    const aspect = size.w / size.h;
    camera.perspective({ aspect, fov: aspect < 1 ? 72 : 55 });
    const k = PEEK[current];
    camera.position.set(...p.pos);
    camera.lookAt(new Vec3(...p.at));
    camera.updateMatrixWorld();
    const r = camRight();
    camera.position.set(p.pos[0] + r[0] * peek[0] * k, p.pos[1] - peek[1] * k * .4, p.pos[2] + r[2] * peek[0] * k);
    camera.lookAt(new Vec3(p.at[0] + r[0] * peek[0] * k * .3, p.at[1], p.at[2] + r[2] * peek[0] * k * .3));
    camera.updateMatrixWorld();
  }

  function render() {
    apply(cam);
    const inCar = current === 'cockpit' && !(move?.cut && move.t < .7);
    cockpit.visible = inCar;
    parked.visible = !inCar;
    cockpit.position.copy(camera.position);
    cockpit.quaternion.copy(camera.quaternion);
    rain.visible = current !== 'room';
    const m = camera.worldMatrix;
    sky.uFwd.value = [-m[8], -m[9], -m[10]];
    sky.uRight.value = [m[0], m[1], m[2]];
    sky.uUp.value = [m[4], m[5], m[6]];
    const ty = Math.tan(camera.fov * Math.PI / 360);
    sky.uTan.value = [ty * camera.aspect, ty];
    renderer.render({ scene, camera });
  }

  function walk(dt: number) {
    const w = walker;
    w.t += dt;
    const win = walkWins[w.i].u;
    if (w.phase === 'stay' && w.t > 8) { w.phase = 'out'; w.t = 0; }
    else if (w.phase === 'out') {
      win.uFigX.value = w.dir * ease(Math.min(1, w.t / 1.4)) * 2.3;
      if (w.t > 1.6) {
        win.uFigOn.value = 0;
        if (w.i + w.dir < 0 || w.i + w.dir >= walkWins.length) w.dir = -w.dir;
        w.i += w.dir;
        w.phase = 'in'; w.t = 0;
        walkWins[w.i].u.uFigOn.value = 1;
      }
    } else if (w.phase === 'in') {
      win.uFigX.value = -w.dir * (1 - ease(Math.min(1, w.t / 1.4))) * 2.3;
      if (w.t > 1.4) { w.phase = 'stay'; w.t = 0; }
    }
  }

  let raf = 0, last = 0, t = 0;
  let since = 0, frames = 0, warm = false;
  function frame(ms: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, last ? (ms - last) / 1000 : .016);
    last = ms;
    // Weak graphics: after 1.5 s of warm-up, 60 frames must take less than 2.4 s (25 fps).
    if (opts.onSlow && ++frames >= 0) {
      if (!since) { since = ms; frames = 0; }
      else if (!warm && ms - since > 1500) { warm = true; since = ms; frames = 0; }
      else if (warm && ms - since > 2400) { const slow = frames < 60; const tell = opts.onSlow; opts.onSlow = undefined; if (slow) { tell(); return; } }
    }
    t += dt;
    time.value = t;
    peek[0] += (mouse[0] - peek[0]) * (1 - Math.exp(-dt * 3));
    peek[1] += (mouse[1] - peek[1]) * (1 - Math.exp(-dt * 3));
    if (move) {
      move.t += dt;
      if (move.cut) {
        if (move.t < .7) {
          const k = ease(move.t / .7);
          cam = { pos: mixV(move.from.pos, move.approach.pos, k), at: mixV(move.from.at, move.approach.at, k) };
          fade.style.opacity = String(k);
        } else {
          current = move.to;
          const k = ease(Math.min(1, (move.t - .7) / .7));
          const to = POSES[move.to];
          cam = { pos: mixV(mixV(to.pos, to.at, -.03), to.pos, k), at: to.at };
          fade.style.opacity = String(1 - k);
          if (move.t >= 1.4) move = null;
        }
      } else {
        const k = ease(Math.min(1, move.t / 1.8));
        const to = POSES[move.to];
        cam = { pos: mixV(move.from.pos, to.pos, k), at: mixV(move.from.at, to.at, k) };
        if (k >= 1) { current = move.to; move = null; }
      }
    } else {
      const p = POSES[current];
      cam = current === 'cockpit' ? { pos: [p.pos[0], p.pos[1] + Math.sin(t * 2.2) * .006, p.pos[2]], at: p.at } : p;
    }
    walk(dt);
    if (interactive() && pointer[0] >= 0) {
      for (const w of residents()) {
        const s = screen([w.mesh.position.x, w.mesh.position.y, w.mesh.position.z]);
        if (s) w.u.uLook.value = [(pointer[0] - s[0]) / (size.w * .25), (s[1] - pointer[1]) / (size.h * .25)];
      }
    }
    for (const w of [...walkWins, ...idlers]) {
      const v = w.u.uWave.value as number;
      if (v < 99) w.u.uWave.value = v + dt;
    }
    dyn.begin();
    if (parked.visible) for (const g of [...car.head, ...car.rest]) dyn.add(g.p, g.c, g.s);
    if (current !== 'room') cars.update(dt, t, dyn);
    dyn.end();
    render();
  }

  resize();
  if (opts.still) render();
  else raf = requestAnimationFrame(frame);
  const onVis = () => {
    cancelAnimationFrame(raf);
    last = since = frames = 0;
    warm = false;
    if (!document.hidden && !opts.still) raf = requestAnimationFrame(frame);
  };
  document.addEventListener('visibilitychange', onVis);

  return {
    setScene,
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      removeEventListener('pointermove', onMove);
      removeEventListener('pointerdown', onDown);
      document.removeEventListener('visibilitychange', onVis);
      document.documentElement.classList.remove('neon-hover');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      gl.canvas.remove();
    },
  };
}
