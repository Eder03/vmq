import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { nearest, type Scene } from './city/pick';
import { drawMap, PINS } from './map';

// One picture per scene plus cheap effects: only transform and opacity move, no WebGL.
// Everything is placed in picture pixels; the whole stage is then scaled to cover the window.
const W = 1344, H = 756;
const HEADER = 56; // the page header covers this much, so the picture starts below it
const windowSize = () => ({ w: window.innerWidth, h: Math.max(1, window.innerHeight - HEADER) });
const DIR = '/themes/neon/';
const SCENES: Scene[] = ['street', 'cockpit', 'house', 'room'];

type View = { x: number; y: number; zoom: number };
const CENTER: View = { x: W / 2, y: H / 2, zoom: 1 };
const CAR: View = { x: 1080, y: 530, zoom: 3 };
const DOOR: View = { x: 672, y: 470, zoom: 3 };
const TURN: View = { x: 0, y: H / 2, zoom: 1.5 };
const SHOP: View = { x: 995, y: 440, zoom: 5 };
const MAP = { x: 995, y: 231, w: 272, h: 160 };

// Where a picture moves to while it fades out: into the car, through the bar door, or a turn of the head.
function leaving(from: Scene, to: Scene): View {
  if (from === 'street') return to === 'cockpit' ? CAR : TURN;
  if (from === 'house' && to === 'room') return DOOR;
  return CENTER;
}

export function stageTransform(v: View, w: number, h: number, peek: [number, number] = [0, 0]) {
  const s = Math.max(w / W, h / H) * 1.04 * v.zoom;
  // Never show the edge of the picture.
  const clamp = (n: number, size: number, full: number) => Math.min(0, Math.max(size - full * s, n));
  const x = clamp(w / 2 - v.x * s - peek[0] * w * .015, w, W);
  const y = clamp(h / 2 - v.y * s - peek[1] * h * .015, h, H);
  return `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(4)})`;
}

// Signs that lose power now and then: x, y, width, height in the picture.
const FLICKER: Record<Scene, [number, number, number, number][]> = {
  street: [[792, 197, 34, 116], [161, 243, 112, 46], [527, 340, 45, 27]],
  cockpit: [[434, 264, 44, 40], [1098, 242, 64, 38]],
  house: [[680, 84, 252, 12]],
  room: [[298, 190, 94, 164]],
};

function Glider({ kind }: { kind: string }) {
  const [dodge, setDodge] = useState(false);
  return (
    <button type="button" tabIndex={-1} className={`np-glider ${kind} ${dodge ? 'dodge' : ''}`}
      onClick={() => setDodge(true)}
      onAnimationEnd={(e) => { if (e.animationName === 'np-dodge') setDodge(false); }}>
      <svg viewBox="0 0 240 70">
        <ellipse cx="118" cy="57" rx="78" ry="5" fill="#4de1ff" opacity=".35" />
        <path d="M6 40 L22 27 L70 23 L98 8 L150 7 L186 24 L226 31 L236 42 L226 50 L30 51 Z" fill="#10131d" />
        <path d="M22 27 L70 23 L98 8 L150 7 L186 24 L226 31" fill="none" stroke="#8a78b8" strokeWidth="1.5" opacity=".7" />
        <path d="M80 23 L102 11 L122 11 L122 24 Z M128 11 L148 11 L174 24 L128 24 Z" fill="#27405a" />
        <path d="M26 41 L222 41" stroke="#05060a" strokeWidth="2" />
        <path d="M60 53 L96 53 M140 53 L178 53" stroke="#8df0ff" strokeWidth="4" />
        <g className="np-lights">
          <path d="M9 38 L30 36" stroke="#ff4a4a" strokeWidth="5" />
          <path d="M214 37 L232 39" stroke="#fff3cf" strokeWidth="5" />
        </g>
      </svg>
    </button>
  );
}

// A dark figure behind the lit window. Click: it waves back.
function Resident({ style, flip }: { style: CSSProperties; flip?: boolean }) {
  const [wave, setWave] = useState(false);
  return (
    <button type="button" tabIndex={-1} className={`np-resident ${wave ? 'wave' : ''}`} style={style}
      onClick={() => setWave(true)} onAnimationEnd={() => setWave(false)}>
      <svg viewBox="-8 -6 76 78" preserveAspectRatio="xMidYMax slice" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
        <circle cx="29" cy="27" r="8.5" />
        <path d="M25 33 h8 v6 q12 2 13 12 l1 20 H11 l1 -20 q1 -10 13 -12 Z" />
        <path className="np-arm" d="M43 43 L49 57 L46 68" fill="none" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

function WallMap({ zoomed, setZoomed }: { zoomed: boolean; setZoomed: (z: boolean) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [sel, setSel] = useState(-1);
  useEffect(() => {
    const draw = () => { if (canvas.current?.getContext('2d')) drawMap(canvas.current, sel); };
    draw();
    // Canvas text does not wait for the web font by itself.
    document.fonts?.load('600 20px "Chakra Petch"').then(draw, () => {});
  }, [sel]);
  return (
    <button type="button" tabIndex={-1} className="np-map" onClick={(e) => {
      if (!zoomed) return setZoomed(true);
      const { offsetX, offsetY } = e.nativeEvent;
      const pin = nearest(PINS.map((p, i) => ({ x: p.uv[0] * 1024 + 60, y: (1 - p.uv[1]) * 640 - 14, r: 90, t: i })), offsetX, offsetY);
      if (pin === null) setZoomed(false);
      else setSel(pin);
    }}>
      <canvas ref={canvas} width={1024} height={640} />
    </button>
  );
}

export function PictureCity({ scene, onMixue }: { scene: Scene; onMixue: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  // Pictures already visited stay mounted, so they can fade out and back in.
  const [seen, setSeen] = useState<Scene[]>([scene]);
  if (!seen.includes(scene)) setSeen([...seen, scene]);
  const [wantsMap, setZoomed] = useState(false);
  const [entering, setEntering] = useState(false);
  const zoomed = wantsMap && scene === 'street';
  if (wantsMap && scene !== 'street') setZoomed(false);
  const [size, setSize] = useState(windowSize);

  useEffect(() => {
    for (const s of SCENES) new Image().src = `${DIR}${s}.webp`;
    const resize = () => setSize(windowSize());
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  // Looking around with the mouse, written straight to the active stage so React does not render per move.
  useEffect(() => {
    const still = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (zoomed || entering || still) return;
    const move = (e: PointerEvent) => {
      const stage = root.current?.querySelector<HTMLElement>('.np-scene.active .np-stage');
      if (stage) stage.style.transform = stageTransform(CENTER, size.w, size.h, [e.clientX / size.w * 2 - 1, e.clientY / size.h * 2 - 1]);
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, [zoomed, entering, size, scene]);

  // Walk up to the shop first, then switch to the 3D city.
  useEffect(() => {
    if (!entering) return;
    const t = setTimeout(onMixue, 850);
    return () => clearTimeout(t);
  }, [entering, onMixue]);

  useEffect(() => {
    if (!zoomed) return;
    const html = document.documentElement;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setZoomed(false); };
    const beside = (e: MouseEvent) => { if (e.target instanceof Element && !e.target.closest('.np-map')) setZoomed(false); };
    html.classList.add('neon-map');
    window.addEventListener('keydown', esc);
    window.addEventListener('click', beside);
    return () => { html.classList.remove('neon-map'); window.removeEventListener('keydown', esc); window.removeEventListener('click', beside); };
  }, [zoomed]);

  const cover = Math.max(size.w / W, size.h / H) * 1.04;
  const mapView: View = { x: MAP.x, y: MAP.y, zoom: Math.min(size.w * .8 / MAP.w, size.h * .72 / MAP.h) / cover };

  return (
    <div ref={root} aria-hidden className={`neon-city np ${scene} ${entering ? 'entering' : ''}`}>
      {seen.map((s) => {
        const view = s !== scene ? leaving(s, scene) : entering ? SHOP : zoomed ? mapView : CENTER;
        return (
          <div key={s} className={`np-scene ${s === scene ? 'active' : ''}`}>
            <div className="np-stage" style={{ width: W, height: H, transform: stageTransform(view, size.w, size.h) }}>
              <img src={`${DIR}${s}.webp`} alt="" width={W} height={H} />
              {FLICKER[s].map(([x, y, w, h], i) => <i key={i} className="np-flicker" style={{ left: x, top: y, width: w, height: h, animationDelay: `${i * -3.7}s`, animationDuration: `${9 + i * 4}s` }} />)}
              {s === 'street' && (
                <>
                  <div className="np-sky"><Glider kind="far" /></div>
                  <Resident style={{ left: 889, top: 52, width: 70, height: 74 }} />
                  <Resident style={{ left: 1021, top: 34, width: 78, height: 78 }} flip />
                  <WallMap zoomed={zoomed} setZoomed={setZoomed} />
                  <button type="button" tabIndex={-1} className="np-mixue" onClick={() => setEntering(true)}><img src={`${DIR}mixue-sign.webp`} alt="" /></button>
                  <Glider kind="near" />
                </>
              )}
              {s === 'cockpit' && <div className="np-windshield"><Glider kind="ahead" /><Glider kind="ahead second" /></div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
