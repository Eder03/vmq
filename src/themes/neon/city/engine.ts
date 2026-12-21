import { Camera, Renderer, Transform, Vec3 } from 'ogl';
import { buildCars } from './cars';
import { buildArcade, buildCockpit, buildRoom } from './interiors';
import { nearest, type Scene } from './pick';
import { ad, buildBillboard, buildRoads, buildSigns, dynamicGlows, figure, hCell, litProgram, PINS, staticGlows, type Glow } from './props';
import { L, buildRain, buildSky, buildTowers, buildTraffic, type Ctx, type Vec } from './world';

export type City = { setScene(s: Scene): void; dispose(): void };
type Pose = { pos: Vec; at: Vec };

const UI = 'a,button,input,select,textarea,label,[role],header,nav,.vmq-card';
const ease = (t: number) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mix = (a: Vec, b: Vec, t: number): Vec => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export function createCity(el: HTMLElement, fade: HTMLElement, opts: { scene: Scene; lite: boolean; still: boolean }): City | null {
  let renderer: Renderer;
  try {
    renderer = new Renderer({ dpr: Math.min(devicePixelRatio, opts.lite ? 1 : 1.5), antialias: !opts.lite });
  } catch {
    return null; // no WebGL (jsdom, old devices): the CSS gradient stays
  }
  const gl = renderer.gl;
  if (!gl || !renderer.isWebgl2) { gl?.getExtension('WEBGL_lose_context')?.loseContext(); return null; }
  gl.clearColor(.03, .02, .08, 1);
  gl.canvas.style.width = gl.canvas.style.height = '100%';
  el.appendChild(gl.canvas);

  const scene = new Transform();
  const camera = new Camera(gl, { fov: 55, near: .1, far: 3200 });
  const time = { value: 0 };
  const ctx: Ctx = { gl, scene, time, lite: opts.lite };
  const program = litProgram(ctx);
  const sky = buildSky(ctx);
  const { tops } = buildTowers(ctx);
  buildTraffic(ctx);
  const rain = opts.lite ? null : buildRain(ctx);
  const roads = buildRoads(ctx, program);
  const billboard = buildBillboard(ctx, program);
  const glows: Glow[] = [...roads.lamps];
  const arcade = buildArcade(ctx, program);
  const signs = buildSigns(ctx, [
    { p: [L.arasaka.x + 4, L.arasaka.top - 30, L.arasaka.z + L.arasaka.d / 2 + .5], axis: [1, 0, 0], size: [40, 10], cell: hCell(0), col: [1, .18, .28] },
    { p: [L.arasaka.x + L.arasaka.w / 2 + .5, L.arasaka.top - 30, L.arasaka.z], axis: [0, 0, -1], size: [40, 10], cell: hCell(0), col: [1, .18, .28] },
    { p: [L.kaizen.x + L.kaizen.w / 2 + .5, 150, L.kaizen.z - 6], axis: [0, 0, -1], size: [28, 7], cell: hCell(3), col: [.22, .88, 1] },
    { p: [L.figure.x - L.figure.w / 2 - .5, 140, L.figure.z - 4], axis: [0, 0, 1], size: [5, 19], cell: [5 / 8, .5, 1 / 8, .5], col: [1, .7, .22] },
    { p: [arcade.door[0] - .2, 67.6, arcade.door[2]], axis: [0, 0, -1], size: [15, 3.8], cell: hCell(1), col: [1, .18, .6] },
    { p: [arcade.door[0] - .2, 72, arcade.door[2] - 9], axis: [0, 0, -1], size: [3.4, 13], cell: [4 / 8, .5, 1 / 8, .5], col: [.62, .36, 1] },
  ]);
  glows.push(...signs.halos);
  for (const [i, p] of tops.entries()) glows.push({ p, c: i % 3 ? [1, .1, .15] : [1, .6, .2], s: 2.2, blink: [.5 + (i % 4) * .1, (i * .37) % 1] });
  ad(ctx, [36, 64], [L.canyon - 1, 190, -430], -Math.PI / 2 + .25, [1, .2, .6], [.22, .88, 1], 1);
  ad(ctx, [60, 34], [-L.canyon + 1, 280, -820], Math.PI / 2 - .2, [.22, .88, 1], [.62, .36, 1], 2);
  ad(ctx, [18, 10], [arcade.door[0] - .4, 75, arcade.door[2] + 12], Math.PI / 2, [1, .7, .22], [1, .2, .6], 3);

  // The person in the loft window on the near-right tower.
  const win = figure(ctx, { size: [3.2, 2.8], window: true, rim: [1, .35, .75], seed: 2, scale: 3 });
  const winPos: Vec = [L.figure.x - L.figure.w / 2 - 2.4, 92, 104];
  win.mesh.position.set(...winPos);
  win.mesh.rotation.y = -1.2;
  win.mesh.setParent(scene);
  glows.push({ p: [winPos[0] - 1.5, winPos[1] + 1, winPos[2] + 1], c: [.5, .28, .12], s: 9 });

  const roomPeople = buildRoom(ctx, program, glows);
  const cockpit = buildCockpit(ctx, program);
  staticGlows(ctx, glows);
  const cars = opts.lite ? null : buildCars(ctx, program, 10);
  const dyn = dynamicGlows(ctx, 320);

  const POSES: Record<Exclude<Scene, 'cockpit'>, Pose> = {
    street: { pos: [0, 95, 150], at: [0, 120, -300] },
    house: { pos: [-10, 62, 207], at: [L.arcade.x + L.arcade.w / 2, 66, 166] },
    room: { pos: [0, 101.8, 243], at: [0, 101.3, 222] },
  };
  let flight = 0; // cockpit distance travelled
  const cockpitPose = (): Pose => {
    const z = 70 - (flight % 1500);
    const x = Math.sin(flight * .006) * 8;
    return { pos: [x, 112 + Math.sin(flight * .01) * 2, z], at: [x * .6, 109, z - 120] };
  };
  const pose = (s: Scene) => (s === 'cockpit' ? cockpitPose() : POSES[s]);

  let current: Scene = opts.scene;
  let cam: Pose = pose(current);
  let move: { from: Pose; to: Scene; t: number; cut: boolean; approach: Pose } | null = null;
  const mouse = [0, 0], peek = [0, 0];
  let pointer = [-1, -1];

  function setScene(next: Scene) {
    if (next === current && !move) return;
    const cut = next === 'cockpit' || next === 'room' || current === 'cockpit' || current === 'room';
    const approach: Pose = next === 'cockpit' ? { pos: [0, 104, 40], at: [0, 108, -300] }
      : next === 'room' ? { pos: mix(arcade.door, cam.pos, .25), at: [arcade.door[0] - 20, arcade.door[1], arcade.door[2]] }
      : { pos: mix(cam.pos, cam.at, .02), at: cam.at };
    if (opts.still) { current = next; cam = pose(next); render(); return; }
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

  type Target = { kind: 'car' | 'pin' | 'figure' | 'sign'; i: number };
  function targets(): { x: number; y: number; r: number; t: Target }[] {
    const out: { x: number; y: number; r: number; t: Target }[] = [];
    cars?.cars.forEach((c, i) => {
      if (c.falling) return;
      const s = screen(c.root.position);
      const e = s && screen(tmp.set(c.root.position.x, c.root.position.y, c.root.position.z).add(new Vec3(...camRight()).scale(3)));
      if (s && e) out.push({ x: s[0], y: s[1], r: Math.max(26, Math.hypot(e[0] - s[0], e[1] - s[1]) * 1.3), t: { kind: 'car', i } });
    });
    PINS.forEach((_, i) => {
      const s = screen(billboard.pinWorld(i));
      if (s) out.push({ x: s[0], y: s[1], r: 22, t: { kind: 'pin', i } });
    });
    const f = screen([winPos[0], winPos[1] + .6, winPos[2]]);
    if (f) out.push({ x: f[0], y: f[1], r: Math.max(40, size.h * .06), t: { kind: 'figure', i: 0 } });
    signs.list.forEach((sg, i) => {
      const s = screen(sg.p);
      if (s && s[2] < .9995) out.push({ x: s[0], y: s[1], r: 20, t: { kind: 'sign', i } });
    });
    return out;
  }
  const camRight = (): Vec => { const m = camera.worldMatrix; return [m[0], m[1], m[2]]; };

  const interactive = () => current === 'street' && !move && !opts.lite && !opts.still;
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
    if (hit.kind === 'car') cars?.crash(hit.i);
    else if (hit.kind === 'pin') billboard.select(hit.i);
    else if (hit.kind === 'figure') win.uniforms.uWave.value = 0;
    else signs.glitch(hit.i, time.value);
  }
  addEventListener('pointermove', onMove);
  addEventListener('pointerdown', onDown);

  function resize() {
    size.w = el.clientWidth || innerWidth;
    size.h = el.clientHeight || innerHeight;
    renderer.setSize(size.w, size.h);
    const aspect = size.w / size.h;
    camera.perspective({ aspect, fov: aspect < 1 ? 72 : 55 });
    if (opts.still) render();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(el);

  function apply(p: Pose) {
    const k = current === 'street' ? 7 : current === 'house' ? 3 : current === 'room' ? .45 : .2;
    camera.position.set(...p.pos);
    camera.lookAt(new Vec3(...p.at));
    camera.updateMatrixWorld();
    const right = camRight(), up = [camera.worldMatrix[4], camera.worldMatrix[5], camera.worldMatrix[6]];
    camera.position.set(p.pos[0] + right[0] * peek[0] * k + up[0] * -peek[1] * k * .5, p.pos[1] + right[1] * peek[0] * k - peek[1] * k * .5, p.pos[2] + right[2] * peek[0] * k + up[2] * -peek[1] * k * .5);
    camera.lookAt(new Vec3(p.at[0] + right[0] * peek[0] * k * .4, p.at[1], p.at[2] + right[2] * peek[0] * k * .4));
    camera.updateMatrixWorld();
  }

  function render() {
    apply(cam);
    cockpit.visible = current === 'cockpit' && !(move?.cut && move.t < .7);
    cockpit.position.copy(camera.position);
    cockpit.quaternion.copy(camera.quaternion);
    if (rain) rain.visible = current !== 'room';
    const m = camera.worldMatrix;
    sky.uFwd.value = [-m[8], -m[9], -m[10]];
    sky.uRight.value = [m[0], m[1], m[2]];
    sky.uUp.value = [m[4], m[5], m[6]];
    const ty = Math.tan(camera.fov * Math.PI / 360);
    sky.uTan.value = [ty * camera.aspect, ty];
    renderer.render({ scene, camera });
  }

  let raf = 0, last = 0, skip = false, t = 0;
  function frame(ms: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, last ? (ms - last) / 1000 : .016);
    last = ms;
    if (opts.lite && (skip = !skip)) return; // ~30 fps on phones
    t += dt * (opts.lite ? 2 : 1);
    time.value = t;
    peek[0] += (mouse[0] - peek[0]) * (1 - Math.exp(-dt * 3));
    peek[1] += (mouse[1] - peek[1]) * (1 - Math.exp(-dt * 3));
    if (current === 'cockpit' || move?.to === 'cockpit') flight += dt * 55;
    if (move) {
      move.t += dt;
      if (move.cut) {
        if (move.t < .7) {
          const k = ease(move.t / .7);
          cam = { pos: mix(move.from.pos, move.approach.pos, k), at: mix(move.from.at, move.approach.at, k) };
          fade.style.opacity = String(k);
        } else {
          current = move.to;
          const k = ease(Math.min(1, (move.t - .7) / .7));
          const to = pose(move.to);
          cam = { pos: mix(mix(to.pos, to.at, -.04), to.pos, k), at: to.at };
          fade.style.opacity = String(1 - k);
          if (move.t >= 1.4) move = null;
        }
      } else {
        const k = ease(Math.min(1, move.t / 1.8));
        const to = pose(move.to);
        cam = { pos: mix(move.from.pos, to.pos, k), at: mix(move.from.at, to.at, k) };
        if (k >= 1) { current = move.to; move = null; }
      }
    } else {
      cam = pose(current);
      // The cockpit loops down the canyon; hide the jump back with a blink.
      if (current === 'cockpit') fade.style.opacity = String(Math.max(0, 1 - (flight % 1500) / 25, ((flight % 1500) - 1470) / 30));
    }
    const pin = interactive() ? screen([winPos[0], winPos[1] + 1.4, winPos[2]]) : null;
    if (pin && pointer[0] >= 0) win.uniforms.uLook.value = [(pointer[0] - pin[0]) / (size.w * .25), (pin[1] - pointer[1]) / (size.h * .25)];
    win.uniforms.uWave.value += dt;
    roomPeople.forEach((p, i) => {
      p.uniforms.uWave.value = (t + i * 5) % 11;
      p.uniforms.uLook.value = [Math.sin(t * .3 + i * 2) * .6, Math.sin(t * .2 + i) * .3];
    });
    roads.train.position.x = ((t * 28) % 1100) - 550;
    dyn.begin();
    cars?.update(dt, t, dyn);
    dyn.end();
    render();
  }

  resize();
  if (opts.still) render();
  else raf = requestAnimationFrame(frame);
  const onVis = () => {
    cancelAnimationFrame(raf);
    last = 0;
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

