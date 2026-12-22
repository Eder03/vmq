import { Camera, Geometry, Mesh, Program, Renderer, RenderTarget, Transform, Vec3 } from 'ogl';
import { Shapes, type Point } from './shapes';
import { companion } from './paimon';
import { town, sails, mills } from './town';
import { fragment, glowFragment, glowVertex, vertex, water } from './shaders';

export type Action = 'wave' | 'wind' | 'light';
export type View = { home: boolean; path: string };

export function createTown(canvas: HTMLCanvasElement, controls: HTMLElement, view: View) {
  const renderer = new Renderer({ canvas, alpha: true, antialias: true, dpr: 1 });
  const gl = renderer.gl;
  const release = () => gl.getExtension('WEBGL_lose_context')?.loseContext();
  if (!renderer.isWebgl2) {
    release();
    return;
  }
  gl.clearColor(0, 0, 0, 0);
  const scene = new Transform(),
    city = new Transform();
  city.setParent(scene);
  const camera = new Camera(gl, { fov: 53, near: 0.2, far: 130 });
  const time = { value: 0 },
    lamps = { value: 0 },
    resolution = { value: [1, 1] };
  const surface = (character: boolean) =>
    new Program(gl, {
      vertex,
      fragment,
      cullFace: false,
      uniforms: { lamps, character: { value: character } },
    });
  const moonlight = surface(false),
    daylight = surface(true);
  function part(shape: Shapes, parent: Transform, program = daylight) {
    const mesh = new Mesh(gl, { geometry: shape.geometry(gl), program, frustumCulled: false });
    mesh.setParent(parent);
    return mesh;
  }
  const { town: buildings, lights, lantern } = town();
  part(buildings, city, moonlight);
  const lamp = part(lantern, city, moonlight);
  const rotors = mills.map(([x, z]) => {
    const mesh = part(sails(), city, moonlight);
    mesh.position.set(x, 9, z + 1.94);
    return mesh;
  });
  const glow = new Program(gl, {
    vertex: glowVertex,
    fragment: glowFragment,
    transparent: true,
    depthWrite: false,
    uniforms: { height: { value: 1 } },
  });
  glow.setBlendFunc(gl.ONE, gl.ONE);
  new Mesh(gl, {
    program: glow,
    mode: gl.POINTS,
    frustumCulled: false,
    geometry: new Geometry(gl, { position: { size: 3, data: new Float32Array(lights.flat()) } }),
  }).setParent(city);

  const reflection = new RenderTarget(gl, { width: 512, height: 320 });
  const lake = new Shapes();
  lake.face(0, [-50, 0, -1], [50, 0, -1], [50, 0, 23], [-50, 0, 23]);
  const lakeMesh = part(
    lake,
    scene,
    new Program(gl, {
      vertex,
      fragment: water,
      cullFace: false,
      uniforms: { reflection: { value: reflection.texture }, resolution, time },
    }),
  );

  // Separate portrait projection keeps the face undistorted at the edge of wide windows.
  const portrait = new Camera(gl, { left: -1, right: 1, top: 1, bottom: -1, near: 0.1, far: 20 });
  portrait.position.z = 5;
  const fairy = new Transform(),
    model = companion();
  const body = part(model.body, fairy),
    head = part(model.head, body),
    eyes = part(model.eyes, head);
  const halo = part(model.halo, head),
    left = part(model.arm, body),
    right = part(model.arm, body);
  eyes.position.set(0, 0.35, -0.04);
  halo.position.y = 1.38;
  left.position.set(-0.29, -0.24, 0);
  right.position.set(0.29, -0.24, 0);

  let width = 1,
    height = 1,
    aspect = 1,
    small = false,
    frame = 0,
    last = 0,
    mirrorTime = -1;
  let sx = 0,
    sy = 0,
    mx = 0,
    my = 0,
    pan = 0,
    wave = 0,
    gust = 0,
    angle = 0.41,
    lit = false;
  const buttons = Object.fromEntries(Array.from(controls.querySelectorAll('button'), (b) => [b.dataset.action, b]));
  const project = (point: Point) => {
    const v = new Vec3(...point);
    camera.project(v);
    return v;
  };
  function place(action: Action | 'windLeft', p: Vec3, w: number, h: number) {
    const button = buttons[action];
    const x = ((p.x + 1) * width) / 2,
      y = ((1 - p.y) * height) / 2;
    const offscreen = x < 0 || x > width || y < 0 || y > height;
    if (button.hidden !== offscreen) button.hidden = offscreen;
    if (offscreen) return;
    button.style.transform = 'translate(' + Math.round(x - w / 2) + 'px,' + Math.round(y - h / 2) + 'px)';
    button.style.width = w + 'px';
    button.style.height = h + 'px';
  }
  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    aspect = width / height;
    small = aspect < 1.17 || (width < 880 && height > 540);
    mirrorTime = -1;
    renderer.dpr = Math.min(devicePixelRatio, 1.5, Math.sqrt(1800000 / (width * height)));
    renderer.setSize(width, height);
    resolution.value = [gl.canvas.width, gl.canvas.height];
    glow.uniforms.height.value = gl.canvas.height;
    const fov = small ? 53 : Math.max(53, (Math.atan(0.704 / aspect) * 360) / Math.PI);
    camera.perspective({ aspect, fov });
    portrait.orthographic({ left: -aspect, right: aspect, top: 1, bottom: -1 });
  }
  function pointer(e: PointerEvent) {
    mx = (e.clientX / width) * 2 - 1;
    my = (e.clientY / height) * 2 - 1;
  }
  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    if (now - last < (view.home ? 32 : 50)) return;
    const dt = Math.min(0.2, Math.max(0, now - last) / 1000);
    last = now;
    const t = (time.value += dt),
      follow = 1 - Math.exp(-dt * 3);
    sx += (mx - sx) * follow;
    sy += (my - sy) * follow;
    const route = view.path === '/multiplayer' ? -2 : view.home ? 0 : 1.75;
    pan += (route - pan) * follow;
    const center = small ? mills[0][0] - 7.66 * aspect : 0;
    const shift = small ? 0.22 : 0.74;
    camera.position.set(center + sx * shift + pan, 7 + sy * 0.38, 24 + Math.sin(0.21 * t) * 0.18);
    lamp.position.set(center + (small ? 2.22 : -2.72) * aspect, 2.39, 16.6);
    camera.lookAt([center + pan * 0.43, (small ? 3.78 : 5.65) - sy * 0.32, 0]);
    camera.updateMatrixWorld();
    gust = Math.max(0, gust - dt);
    angle += dt * (0.24 + gust * 1.5);
    rotors[0].rotation.z = -angle;
    rotors[1].rotation.z = angle * 0.73;
    lamps.value += ((lit ? 1 : 0) - lamps.value) * follow;
    // Render the reflected town at low resolution, without sampling the target itself.
    if (t - mirrorTime > 0.09) {
      mirrorTime = t;
      city.scale.y = -1;
      lakeMesh.visible = false;
      renderer.render({ scene, camera, target: reflection });
      city.scale.y = 1;
      lakeMesh.visible = true;
    }
    renderer.render({ scene, camera });
    if (!view.home) return;

    const size = small ? Math.min(0.166, aspect * 0.32) : Math.min(0.304, aspect * 0.177);
    const x = aspect * (small ? -0.58 : -0.565);
    const y = (small ? -0.635 : 0.01) + size * 0.104 * Math.sin(t * 1.94);
    wave = Math.max(0, wave - dt);
    const greet = Math.min(1, wave * 4, (2 - wave) * 4);
    fairy.position.set(x, y, 0);
    fairy.scale.set(size, size, size);
    body.rotation.set(-0.1, 0.12 + sx * 0.21, 0.08 + Math.sin(t * 1.6) * 0.042);
    head.rotation.set(0.08 + sy * 0.14, 0.025 + sx * 0.14, -0.16 + greet * 0.15);
    eyes.scale.y = 1 - 0.96 * Math.pow(Math.max(0, Math.cos(1.63 * t)), 180);
    halo.rotation.set(0.16, 0.05 * Math.sin(t), 0.13);
    halo.position.y = 1.38 + 0.045 * Math.sin(t * 2.7);
    left.rotation.z = -0.86 + 0.15 * Math.sin(t * 1.7);
    right.rotation.z = 1.23 + 0.14 * Math.sin(t * 2.1) + greet * (1.12 + 0.34 * Math.sin(13 * t));
    gl.renderer.setDepthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    renderer.render({ scene: fairy, camera: portrait, clear: false });

    const rotor = rotors[0].position;
    const hub = project([rotor.x, rotor.y, rotor.z]);
    const diameter = Math.min(height * 0.32, width * 0.28);
    place('wind', hub, diameter, diameter);
    const second = rotors[1].position;
    place('windLeft', project([second.x, second.y, second.z]), diameter * 0.82, diameter * 0.82);
    place('wave', new Vec3(x / aspect, small ? -0.635 : 0.01, 0), size * height * 0.88, size * height * 1.42);
    const bulb: Point = [lamp.position.x, 4.45, 16.6];
    place('light', project(bulb), Math.max(46, height * 0.096), Math.max(58, height * 0.16));
  }
  resize();
  draw(performance.now() + 33);
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', pointer);
  return {
    activate(action: Action) {
      if (action === 'wave') wave = 2;
      if (action === 'wind') gust = 3;
      if (action === 'light') lit = !lit;
      return lit;
    },
    dispose() {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', pointer);
      release();
    },
  };
}
