import './genshin.css';
import { Mondstadt } from './Mondstadt';
import { Sparkle } from 'lucide-react';
import { useEffect, useRef } from 'react';

const stars = Array.from({ length: 42 }, (_, i) => ({
  x: (i * 37 + 3) % 99,
  y: (i * i * 7 + 13 * i) % 83,
  size: 5 + i % 4 * 3,
}));

export function NightSky({ path, mondstadt = true }: { path: string; mondstadt?: boolean }) {
  const home = path === '/';
  const panorama = ['/addsong', '/addgame', '/multiplayer'].includes(path.toLowerCase().replace(/\/$/, ''));
  const field = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = field.current;
    if (!layer || !window.matchMedia || !Element.prototype.animate) return;
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const active = new Set<Element>();
    let previous = 0;
    function pass(event: PointerEvent) {
      if (!motion.matches || event.pointerType !== 'mouse' || event.timeStamp - previous < 16) return;
      previous = event.timeStamp;
      // Use the resting positions so a moving star cannot retrigger itself.
      stars.forEach(({ x, y, size }, i) => {
        const dx = x * innerWidth / 100 + size / 2 - event.clientX;
        const dy = y * innerHeight / 100 + size / 2 - event.clientY;
        const distance = Math.hypot(dx, dy);
        if (distance > 90) return;
        const star = layer?.children[i];
        if (!star || active.has(star)) return;
        const push = (90 - distance) * .28 / Math.max(distance, 1);
        active.add(star);
        const animation = star.animate([
          { transform: 'none' },
          { transform: `translate(${dx * push}px, ${dy * push}px) scale(1.9) rotate(45deg)`,
            filter: 'drop-shadow(0 0 7px #ffe4a6) brightness(1.6)', opacity: 1, offset: .28 },
          { transform: 'none' },
        ], { duration: 720, easing: 'ease-out' });
        animation.onfinish = () => active.delete(star);
      });
    }
    window.addEventListener('pointermove', pass);
    return () => window.removeEventListener('pointermove', pass);
  }, []);

  return (
    <div className={`night-sky ${home ? 'city' : panorama ? 'panorama' : ''}`}>
      {mondstadt && <Mondstadt path={path} />}
      <div aria-hidden ref={field} className="starlight">
        {stars.map(({ x, y, size }, i) => (
          <Sparkle key={i} size={size} fill="currentColor"
            style={{ left: x + '%', top: y + '%', animationDelay: -i * .53 + 's' }} />
        ))}
      </div>
      {home && <img alt="" className="paimon" src="/themes/genshin/paimon.png" />}
    </div>
  );
}
