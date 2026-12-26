import { useEffect, useRef } from 'react';
import { Renderer, Program, Mesh, Triangle } from 'ogl';

// Toned-down port of React Bits "Crystalized Ball" (reactbits.dev/animations/crystalized-ball): rim strands, flares and haze only.
const vertex = `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position, 0.0, 1.0); }
`;

const fragment = `
precision highp float;
uniform float uTime;
uniform vec3 uColor;
varying vec2 vUv;
float bell(float d, float w) { float x = d / w; return exp(-x * x); }
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float th = atan(p.y, p.x);
  const float R = 0.8;
  vec3 hot = mix(uColor, vec3(1.0), 0.35);
  vec3 col = vec3(0.0);
  if (r < R) col += uColor * 0.12 * (0.4 + 0.6 * smoothstep(0.3, -1.0, p.y / R));
  col += uColor * 0.18 * bell(r - R, 0.05);
  for (int k = 0; k < 3; k++) {
    float f = float(k);
    float wave = 0.5 * sin(th * (2.0 + f) + uTime * (0.4 + 0.13 * f) + f * 1.7)
      + 0.3 * sin(th * (5.0 + 2.0 * f) - uTime * (0.7 + 0.1 * f) + f * 4.1)
      + 0.2 * sin(th * (9.0 + f) + uTime * 1.1 + f * 2.3);
    float rc = R + 0.025 * wave;
    float d = abs(r - rc);
    col += (hot * bell(d, 0.006) * 0.5 + uColor * bell(d, 0.02) * 0.18);
    float flare = max(0.0, sin(th * 3.0 + uTime * 0.5 + f * 2.1));
    col += uColor * 0.12 * bell(r - rc - flare * flare * 0.08, 0.03);
  }
  gl_FragColor = vec4(col, clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0));
}
`;

export default function CrystalBall() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!;
    let renderer: Renderer;
    try {
      renderer = new Renderer({ alpha: true, premultipliedAlpha: true, dpr: Math.min(devicePixelRatio, 2) });
    } catch {
      return; // no WebGL (jsdom, old devices): render nothing
    }
    const gl = renderer.gl;
    if (!gl) return;
    gl.canvas.style.width = gl.canvas.style.height = '100%';
    el.appendChild(gl.canvas);

    const program = new Program(gl, { vertex, fragment, transparent: true, uniforms: { uTime: { value: 0 }, uColor: { value: [0, 0, 0] } } });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const resize = () => renderer.setSize(el.clientWidth, el.clientHeight);
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    let raf = 0;
    const frame = (ms: number) => {
      if (!el.isConnected) return;
      // Accent is a CSS var that changes with the settings, so read it every frame (same as MusicBackdrop).
      const channels = getComputedStyle(el).color.match(/\d+/g);
      if (channels) program.uniforms.uColor.value = channels.slice(0, 3).map((c) => Number(c) / 255);
      program.uniforms.uTime.value = still ? 2 : ms / 1000;
      renderer.render({ scene: mesh });
      if (!still) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      gl.canvas.remove();
    };
  }, []);

  return <div ref={ref} aria-hidden className="pointer-events-none absolute -inset-[12%] text-accent opacity-60" />;
}
