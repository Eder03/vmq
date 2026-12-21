import './neon.css';
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';

// Placeholder art: Simon swaps in final SVG layers later. Keep the class names and data-pin values, the code keys on them.
const rand = (i: number) => { const v = Math.sin(i * 12.9898) * 43758.5453; return v - Math.floor(v); };
type Tower = { x: number; w: number; h: number };
const towers = (count: number, seed: number, min: number, max: number): Tower[] =>
  Array.from({ length: count }, (_, i) => ({
    x: i / count * 1700 - 60 + rand(seed + i * 3) * 30,
    w: 50 + rand(seed + i) * 80,
    h: min + rand(seed + i * 7) * (max - min),
  }));
const FAR = towers(26, 1, 220, 520);
const MID = towers(14, 50, 300, 560);
const SIGNS = [{ at: 2, text: '重庆' }, { at: 5, text: '5D' }, { at: 9, text: '夜市' }, { at: 12, text: 'OPEN' }];
const PINS = [
  { name: 'Arasaka Tower', x: 1090, y: 240 },
  { name: 'Sector 5D', x: 1005, y: 268 },
  { name: 'Night Market', x: 1048, y: 296 },
  { name: 'Skyport', x: 1118, y: 282 },
];
const LIVE = '(pointer: fine) and (prefers-reduced-motion: no-preference)';
const canAnimate = () => typeof window.matchMedia === 'function' && typeof Element.prototype.animate === 'function';

function Skyline({ list, base, fill, lit }: { list: Tower[]; base: number; fill: string; lit?: boolean }) {
  return (
    <g>
      {list.map(({ x, w, h }, i) => (
        <g key={i}>
          <rect x={x} y={base - h} width={w} height={h} fill={fill} />
          {lit && <rect x={x} y={base - h} width={w} height={h} fill="url(#neon-windows)" />}
          {lit && <path d={`M${x} ${base}V${base - h}H${x + w * .6}`} fill="none" strokeWidth="2" opacity=".8" stroke={i % 2 ? '#4de1ff' : '#ff3fb4'} />}
          {i % 4 === 0 && <line x1={x + w / 2} x2={x + w / 2} y1={base - h} y2={base - h - 46} stroke={fill} strokeWidth="3" />}
        </g>
      ))}
    </g>
  );
}

function Layer({ depth, children }: { depth: number; children: ReactNode }) {
  return (
    <svg className="neon-layer" style={{ '--d': depth } as CSSProperties} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
      {children}
    </svg>
  );
}

function wave(e: MouseEvent<SVGGElement>) {
  e.currentTarget.querySelector('.arm')?.animate?.(
    ['0deg', '-38deg', '14deg', '-38deg', '0deg'].map((r) => ({ transform: `rotate(${r})` })),
    { duration: 900, easing: 'ease-in-out' },
  );
}

function glitch(e: MouseEvent<SVGGElement>) {
  e.currentTarget.animate?.([
    { transform: 'none', filter: 'none' },
    { transform: 'translate(-5px, 1px) skewX(-14deg)', filter: 'hue-rotate(140deg)' },
    { transform: 'translate(4px, -1px)', opacity: .25 },
    { transform: 'none', filter: 'none' },
  ], { duration: 420 });
}

export function NeonCity({ path }: { path: string }) {
  const route = path.toLowerCase().replace(/\/$/, '');
  const scene = route === '/singleplayer' ? 'cockpit' : route === '/multiplayer' ? 'mp' : 'street';
  const street = scene === 'street';
  const root = useRef<HTMLDivElement>(null);
  const cars = useRef<HTMLDivElement>(null);
  const [pin, setPin] = useState<string>();

  // Parallax and the eyes of the window figure; writes CSS variables, never re-renders.
  useEffect(() => {
    const el = root.current;
    if (!el || !canAnimate()) return;
    const live = window.matchMedia(LIVE);
    let last = 0;
    function move(e: PointerEvent) {
      if (!el || !live.matches || e.timeStamp - last < 16) return;
      last = e.timeStamp;
      el.style.setProperty('--px', (e.clientX / innerWidth - .5).toFixed(3));
      el.style.setProperty('--py', (e.clientY / innerHeight - .5).toFixed(3));
      const eyes = el.querySelector('.scene-street .pupils');
      if (!eyes) return;
      const r = eyes.getBoundingClientRect();
      const dx = e.clientX - r.left - r.width / 2;
      const dy = e.clientY - r.top - r.height / 2;
      const d = Math.hypot(dx, dy) || 1;
      eyes.setAttribute('transform', `translate(${(dx / d * 1.5).toFixed(2)} ${(dy / d * 1.5).toFixed(2)})`);
    }
    addEventListener('pointermove', move);
    return () => removeEventListener('pointermove', move);
  }, []);

  // Flying cars on the street: a small pool, click one to send it spinning down in sparks.
  useEffect(() => {
    const layer = cars.current;
    if (!street || !layer || !canAnimate()) return;
    const live = window.matchMedia(LIVE);
    const pool = [...layer.querySelectorAll<HTMLElement>('.neon-car')];
    const sparks = [...layer.querySelectorAll<HTMLElement>('.neon-spark')];
    const flights = new Map<HTMLElement, { anim: Animation; dir: number; down?: boolean }>();
    function launch() {
      const car = pool.find((c) => !flights.has(c));
      if (!car || !live.matches || document.hidden) return;
      const dir = Math.random() < .5 ? 1 : -1;
      const y = innerHeight * (.1 + Math.random() * .3);
      const [from, to] = dir > 0 ? [-140, innerWidth + 40] : [innerWidth + 40, -140];
      const anim = car.animate([
        { transform: `translate(${from}px, ${y}px) scaleX(${dir})` },
        { transform: `translate(${to}px, ${y + (Math.random() - .5) * 90}px) scaleX(${dir})` },
      ], { duration: 5000 + Math.random() * 5000 });
      flights.set(car, { anim, dir });
      anim.onfinish = () => flights.delete(car);
    }
    function crash(this: HTMLElement) {
      const flight = flights.get(this);
      if (!flight || flight.down) return;
      const { left, top, width, height } = this.getBoundingClientRect();
      flight.anim.onfinish = null;
      flight.anim.cancel();
      sparks.forEach((spark, i) => {
        const a = i / sparks.length * Math.PI * 2;
        spark.animate([
          { transform: `translate(${left + width / 2}px, ${top + height / 2}px)`, opacity: 1 },
          { transform: `translate(${left + width / 2 + Math.cos(a) * 70}px, ${top + height / 2 + Math.sin(a) * 70}px) scale(0)`, opacity: 0 },
        ], { duration: 520, easing: 'ease-out' });
      });
      const fall = this.animate([
        { transform: `translate(${left}px, ${top}px) scaleX(${flight.dir}) rotate(0deg)` },
        { transform: `translate(${left + flight.dir * 180}px, ${innerHeight + 80}px) scaleX(${flight.dir}) rotate(${flight.dir * 620}deg)` },
      ], { duration: 1300, easing: 'cubic-bezier(.5,0,1,.6)' });
      flights.set(this, { anim: fall, dir: flight.dir, down: true });
      fall.onfinish = () => flights.delete(this);
    }
    pool.forEach((c) => c.addEventListener('pointerdown', crash));
    launch();
    const timer = setInterval(launch, 1500);
    return () => {
      clearInterval(timer);
      pool.forEach((c) => c.removeEventListener('pointerdown', crash));
      flights.forEach(({ anim }) => anim.cancel());
    };
  }, [street]);

  return (
    <div ref={root} aria-hidden className={`neon-city ${scene}`}>
      <svg width="0" height="0" className="absolute">
        <defs>
          <pattern id="neon-windows" width="14" height="18" patternUnits="userSpaceOnUse">
            <rect x="3" y="4" width="4" height="6" fill="#7fe8ff" opacity=".35" />
            <rect x="9" y="10" width="3" height="5" fill="#ff7ad9" opacity=".25" />
          </pattern>
          <filter id="neon-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <linearGradient id="neon-water" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#2a1260" /><stop offset="1" stopColor="#05030f" />
          </linearGradient>
          <linearGradient id="neon-horizon" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#ff3fb4" stopOpacity="0" /><stop offset="1" stopColor="#ff3fb4" stopOpacity=".75" />
          </linearGradient>
          <clipPath id="neon-water-clip"><rect x="0" y="730" width="1600" height="170" /></clipPath>
          <clipPath id="neon-room-window"><rect x="300" y="100" width="1000" height="420" /></clipPath>
        </defs>
      </svg>

      <div className="neon-scene scene-street">
        <Layer depth={8}>
          <rect x="0" y="430" width="1600" height="300" fill="url(#neon-horizon)" />
          <Skyline list={FAR} base={730} fill="#2b1f63" />
        </Layer>
        <Layer depth={16}>
          <Skyline list={MID} base={735} fill="#3b2a7a" lit />
          {SIGNS.map(({ at, text }, i) => {
            const t = MID[at];
            return (
              <g key={text} className="neon-sign hit" onClick={glitch} style={{ animationDelay: `${-i * 1.3}s` }} filter="url(#neon-glow)">
                <rect x={t.x + 8} y={735 - t.h + 50} width="72" height="30" rx="4" fill="#12082c" stroke={i % 2 ? '#4de1ff' : '#ff3fb4'} strokeWidth="2" />
                <text x={t.x + 44} y={735 - t.h + 71} textAnchor="middle" fontSize="18" fontWeight="700" fill={i % 2 ? '#bff6ff' : '#ffc2ea'}>{text}</text>
              </g>
            );
          })}
        </Layer>
        <Layer depth={28}>
          <g id="neon-near">
            <rect x="-20" y="170" width="130" height="560" fill="#170f3c" />
            <rect x="-20" y="170" width="130" height="560" fill="url(#neon-windows)" />
            <rect x="150" y="330" width="230" height="400" fill="#1d1446" />
            <rect x="150" y="330" width="230" height="400" fill="url(#neon-windows)" />
            <path d="M150 730V330H380" fill="none" stroke="#4de1ff" strokeWidth="3" />
            <g className="window-figure hit" onClick={wave}>
              <rect x="220" y="470" width="90" height="80" fill="#ffcf7a" />
              <rect x="220" y="470" width="90" height="80" fill="none" stroke="#4de1ff" strokeWidth="3" />
              <rect x="248" y="514" width="34" height="36" rx="8" fill="#2a1a4d" />
              <rect className="arm" x="282" y="490" width="7" height="28" rx="3.5" fill="#2a1a4d" />
              <circle cx="265" cy="500" r="14" fill="#2a1a4d" />
              <circle cx="259" cy="499" r="3.4" fill="#fff" />
              <circle cx="271" cy="499" r="3.4" fill="#fff" />
              <g className="pupils">
                <circle cx="259" cy="499" r="1.7" fill="#000" />
                <circle cx="271" cy="499" r="1.7" fill="#000" />
              </g>
            </g>
            <rect x="960" y="90" width="190" height="640" fill="#1a1240" />
            <rect x="960" y="90" width="190" height="640" fill="url(#neon-windows)" />
            <line x1="1055" x2="1055" y1="90" y2="20" stroke="#ff3b5c" strokeWidth="4" />
            <text x="1055" y="130" textAnchor="middle" fontSize="22" fontWeight="700" letterSpacing="3" fill="#ff3b5c" filter="url(#neon-glow)">ARASAKA</text>
            <g className="holo-map">
              <rect x="975" y="190" width="160" height="125" rx="4" fill="#0a2a4a" opacity=".9" stroke="#4de1ff" strokeWidth="2" />
              <path d="M995 190V315M1015 190V315M1035 190V315M1055 190V315M1075 190V315M1095 190V315M1115 190V315M975 225H1135M975 255H1135M975 285H1135" stroke="#4de1ff" opacity=".18" />
              <polyline className="holo-route" points={PINS.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke="#ff3fb4" strokeWidth="2" />
              <text className="holo-label" x="1055" y="210" textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="1" fill="#bff6ff">{pin ?? 'SELECT TARGET'}</text>
              {PINS.map((p) => (
                <circle key={p.name} data-pin={p.name} className="pin hit" cx={p.x} cy={p.y} r="6"
                  fill={pin === p.name ? '#ff3fb4' : '#4de1ff'} onClick={() => setPin(p.name)} />
              ))}
            </g>
            <rect x="1300" y="250" width="200" height="480" fill="#1d1446" />
            <rect x="1300" y="250" width="200" height="480" fill="url(#neon-windows)" />
            <path d="M1500 730V250H1360" fill="none" stroke="#ff3fb4" strokeWidth="3" />
          </g>
          <rect x="0" y="730" width="1600" height="170" fill="url(#neon-water)" />
          <use href="#neon-near" className="reflection" transform="translate(0 1460) scale(1 -1)" clipPath="url(#neon-water-clip)" opacity=".22" />
          <g strokeWidth="3" fill="none">
            <path className="neon-streak" d="M0 790H1600" stroke="#ff3fb4" />
            <path className="neon-streak" d="M1600 840H0" stroke="#4de1ff" style={{ animationDuration: '2.2s' }} />
            <path className="neon-streak" d="M0 880H1600" stroke="#ff7ad9" style={{ animationDuration: '3.6s' }} />
          </g>
        </Layer>
      </div>

      <div className="neon-scene scene-cockpit">
        <Layer depth={14}>
          <Skyline list={FAR} base={620} fill="#2b1f63" />
          <Skyline list={MID} base={650} fill="#3b2a7a" lit />
        </Layer>
        <Layer depth={4}>
          <path d="M0 0H1600V60H0ZM1380 60L1600 640V60ZM220 60L0 640V60Z" fill="#0b0718" />
          <path d="M0 900V640Q800 520 1600 640V900Z" fill="#0b0718" />
          <path d="M0 640Q800 520 1600 640" fill="none" stroke="#ff3fb4" strokeWidth="3" filter="url(#neon-glow)" />
          <circle cx="800" cy="1010" r="260" fill="none" stroke="#1f1446" strokeWidth="44" />
          <circle cx="300" cy="740" r="38" fill="none" stroke="#4de1ff" strokeWidth="3" opacity=".8" />
          <circle cx="1300" cy="740" r="38" fill="none" stroke="#4de1ff" strokeWidth="3" opacity=".8" />
        </Layer>
      </div>

      <div className="neon-scene scene-house">
        <Layer depth={8}>
          <Skyline list={FAR} base={740} fill="#2b1f63" />
          <Skyline list={MID} base={740} fill="#3b2a7a" lit />
        </Layer>
        <Layer depth={20}>
          <rect x="450" y="120" width="700" height="620" fill="#1b1240" />
          <rect x="450" y="120" width="700" height="620" fill="url(#neon-windows)" />
          <rect x="730" y="560" width="140" height="180" fill="#0a0618" stroke="#4de1ff" strokeWidth="4" filter="url(#neon-glow)" />
          <g className="neon-sign" filter="url(#neon-glow)">
            <rect x="680" y="480" width="240" height="50" rx="6" fill="#12082c" stroke="#ff3fb4" strokeWidth="3" />
            <text x="800" y="515" textAnchor="middle" fontSize="28" fontWeight="700" letterSpacing="4" fill="#ffc2ea">VMQ ARCADE</text>
          </g>
          <rect x="0" y="740" width="1600" height="160" fill="url(#neon-water)" />
        </Layer>
      </div>

      <div className="neon-scene scene-room">
        <Layer depth={10}>
          <rect width="1600" height="900" fill="#140c30" />
          <g clipPath="url(#neon-room-window)">
            <rect x="300" y="100" width="1000" height="420" fill="#2a1460" />
            <Skyline list={FAR} base={520} fill="#3a2a7a" />
            <Skyline list={MID} base={540} fill="#4b3592" lit />
          </g>
          <rect x="300" y="100" width="1000" height="420" fill="none" stroke="#2c1f66" strokeWidth="14" />
          <path d="M800 0V120" stroke="#2c1f66" strokeWidth="4" />
          <polygon points="760,120 840,120 1100,900 500,900" fill="#ff3fb4" opacity=".07" />
        </Layer>
        <Layer depth={4}>
          <ellipse cx="800" cy="920" rx="900" ry="210" fill="#1a1040" stroke="#ff3fb4" strokeWidth="4" filter="url(#neon-glow)" />
        </Layer>
      </div>

      <div ref={cars} className="neon-cars">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="neon-car">
            <svg viewBox="0 0 96 40">
              <ellipse cx="48" cy="33" rx="34" ry="3" fill="#ff3fb4" opacity=".7" />
              <path d="M6 24L20 14L46 10L70 12L90 20L92 28L8 30Z" fill="#1a1040" stroke="#4de1ff" strokeWidth="1.5" />
              <path d="M24 15L46 12L60 13L58 20L22 21Z" fill="#4de1ff" opacity=".6" />
              <rect x="4" y="22" width="6" height="3" fill="#ff3b5c" />
              <rect x="86" y="21" width="6" height="3" fill="#fff6c0" />
            </svg>
          </div>
        ))}
        {Array.from({ length: 10 }, (_, i) => <i key={i} className="neon-spark" />)}
      </div>
    </div>
  );
}
