import { useEffect, useRef } from 'react';
import { Heart, Shield, Zap, Radio, Disc3 } from 'lucide-react';
import type { Arena, Move } from '../../../socketio-server/arena';
import { useT } from '../../i18n';

export const colors = [
  '#68ede0',
  '#ffae62',
  '#bc9cff',
  '#ff7b99',
  '#9ee26f',
  '#82baff',
  '#ffe36a',
  '#ff9bee',
];
const items = { heal: Heart, shield: Shield, pulse: Radio, boost: Zap };
const tint = { heal: '#8bf59f', shield: '#78caff', pulse: '#ff7695', boost: '#ffda66' };
const directions: Record<string, number[]> = {
  w: [0, -1],
  a: [-1, 0],
  s: [0, 1],
  d: [1, 0],
  arrowup: [0, -1],
  arrowdown: [0, 1],
  arrowleft: [-1, 0],
  arrowright: [1, 0],
};

export function Legend() {
  const { t } = useT();
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2 text-small">
      {(Object.keys(items) as (keyof typeof items)[]).map((k) => {
        const Icon = items[k];
        return (
          <span className="flex items-center gap-1" key={k}>
            <Icon size={16} color={tint[k]} aria-hidden />
            {t('br.' + k)}
          </span>
        );
      })}
    </div>
  );
}

export default function Board({ state: s, id, move }: { state: Arena; id: string; move: (m: Move) => void }) {
  const { t } = useT();
  const last = useRef(0);
  useEffect(() => {
    const keys = new Set<string>();
    const send = () => {
      let x = 0,
        y = 0;
      for (const k of keys) {
        x += directions[k][0];
        y += directions[k][1];
      }
      move({ x, y, target: false });
    };
    const key = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (
        !Object.hasOwn(directions, k) ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        e.target instanceof HTMLInputElement
      )
        return;
      e.preventDefault();
      if (e.repeat) return;
      if (e.type === 'keydown') keys.add(k);
      else keys.delete(k);
      send();
    };
    const stop = () => {
      keys.clear();
      send();
    };
    window.addEventListener('keydown', key);
    window.addEventListener('keyup', key);
    window.addEventListener('blur', stop);
    return () => {
      window.removeEventListener('keydown', key);
      window.removeEventListener('keyup', key);
      window.removeEventListener('blur', stop);
    };
  }, [move]);
  function target(e: React.PointerEvent<SVGSVGElement>) {
    if (e.type === 'pointermove' && (!e.buttons || e.timeStamp - last.current < 45)) return;
    last.current = e.timeStamp;
    const rect = e.currentTarget.getBoundingClientRect();
    move({
      target: true,
      x: (800 * (e.clientX - rect.left)) / rect.width,
      y: (480 * (e.clientY - rect.top)) / rect.height,
    });
  }
  const me = s.players.find((p) => p.id === id);
  return (
    <div className="relative overflow-hidden rounded-lg border border-line bg-[#101a30]">
      <svg
        className="block w-full touch-none select-none"
        viewBox="0 0 800 480"
        aria-label={t('br.hunt')}
        onPointerDown={target}
        onPointerMove={target}
      >
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V40" stroke="#90d5ff" strokeOpacity=".1" fill="none" />
            <circle r="2" fill="#53749a" />
          </pattern>
          <radialGradient id="core">
            <stop stopColor="#214265" />
            <stop offset="1" stopColor="#10192e" />
          </radialGradient>
          <pattern
            id="storm"
            width="18"
            height="18"
            patternTransform="rotate(35)"
            patternUnits="userSpaceOnUse"
          >
            <rect width="18" height="18" fill="#e7437945" />
            <rect width="4" height="18" fill="#ff6b8533" />
          </pattern>
          <mask id="safe">
            <rect width="800" height="480" fill="white" />
            <circle cx="400" cy="240" r={s.radius} />
          </mask>
        </defs>
        <rect width="800" height="480" fill="url(#core)" />
        <rect width="800" height="480" fill="url(#grid)" />
        <g fill="none" stroke="#80cfff" opacity=".23">
          {[50, 60, 70, 164, 170].map((r) => (
            <circle key={r} cx="400" cy="240" r={r} />
          ))}
          <path d="M0 225H180L225 180H280M800 255H620L575 300H520M400 0V120M400 360V480" strokeWidth="3" />
        </g>
        <rect width="800" height="480" fill="url(#storm)" mask="url(#safe)" />
        <circle
          cx="400"
          cy="240"
          r={s.radius}
          stroke="#ff8aa3"
          strokeWidth="3"
          fill="none"
          strokeDasharray="9 5"
        />
        {s.drops.map((d) => {
          const disc = d.kind === 'disc';
          const hue = disc ? '#ffeeae' : tint[d.kind];
          const Icon = disc ? Disc3 : items[d.kind];
          return (
            <g key={d.x + '-' + d.y} transform={`translate(${d.x} ${d.y})`}>
              <circle r="25" fill={hue} opacity=".13" />
              <circle r="18" fill="#10182d" stroke={hue} strokeWidth="2" />
              {disc ? (
                <>
                  <circle r="14" fill="none" stroke={hue} opacity=".4" />
                  <text textAnchor="middle" y="7" fontSize="20" fontWeight="bold" fill={hue}>
                    {s.options.indexOf(d.game) + 1}
                  </text>
                </>
              ) : (
                <Icon x={-12} y={-12} size={24} color={hue} />
              )}
            </g>
          );
        })}
        {s.waves.map((w) => (
          <circle
            key={w.x + '-' + w.y + '-' + w.ticks}
            cx={w.x}
            cy={w.y}
            r={(7 - w.ticks) * 35}
            fill="#ff76951a"
            stroke="#ff7695"
            strokeWidth="5"
            opacity={w.ticks / 6}
          />
        ))}
        {s.players.map((p, i) => {
          if (p.ko) return null;
          const mine = p.id === id;
          const hue = colors[i];
          const below = p.y < 54;
          return (
            <g
              key={p.id}
              style={{ transform: `translate(${p.x}px,${p.y}px)`, transition: 'transform 100ms linear' }}
            >
              {p.shield > 0 && <circle r="30" fill="#55cfff22" stroke="#85d7ff" strokeWidth="3" />}
              {p.boost > 0 && (
                <circle r="25" stroke="#ffda66" strokeWidth="3" fill="none" strokeDasharray="5 6" />
              )}
              <circle
                r={mine ? 20 : 16}
                fill={hue}
                stroke={mine ? 'white' : '#10182d'}
                strokeWidth={mine ? 4 : 2}
              />
              <text y="6" textAnchor="middle" fontWeight="900" fontSize="18" fill="#111827">
                {p.name[0].toUpperCase()}
              </text>
              {mine && <path d="M-8 -34H8L0 -25Z" fill="white" />}
              <g
                transform={`translate(${Math.max(52, Math.min(748, p.x)) - p.x} ${below ? 43 : mine ? -42 : -26})`}
              >
                <text
                  textAnchor="middle"
                  fill={mine ? 'white' : hue}
                  fontSize="14"
                  fontWeight="bold"
                  stroke="#0d1930"
                  strokeWidth="4"
                  paintOrder="stroke"
                >
                  {mine ? t('br.you') : p.name.slice(0, 10)}
                </text>
              </g>
            </g>
          );
        })}
      </svg>
      {me && (me.ko > 0 || Math.hypot(me.x - 400, me.y - 240) > s.radius) && (
        <div className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 rounded-pill bg-[#451d32] px-4 text-white">
          {me.ko ? t('br.respawn') + ' ' + Math.ceil(me.ko / 10) : t('br.storm') + '!'}
        </div>
      )}
    </div>
  );
}
