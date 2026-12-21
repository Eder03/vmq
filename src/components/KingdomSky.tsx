import { useEffect, useRef } from 'react';

// Reuse a small pool of sparkles without re-rendering the app on pointer movement.
function KeyTrail() {
  const trail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const layer = trail.current;
    if (!layer || !window.matchMedia || !Element.prototype.animate) return;
    const stars = layer.children;
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    let last = 0;
    let index = 0;
    let x = -100;
    let y = -100;
    function trace(e: PointerEvent) {
      if (!motion.matches || e.pointerType !== 'mouse' || e.timeStamp - last < 24) return;
      if (Math.hypot(x - e.clientX, y - e.clientY) < 9) return;
      x = e.clientX;
      y = e.clientY;
      last = e.timeStamp;
      const star = stars[index++ % stars.length];
      const drift = Math.sin(index * 2.4) * 17;
      star.animate([
        { transform: `translate(${x}px, ${y}px) scale(.3)`, opacity: 0 },
        { transform: `translate(${x}px, ${y}px) scale(1)`, opacity: 1, offset: .16 },
        { transform: `translate(${x + drift}px, ${y - 32}px) rotate(90deg) scale(.04)`, opacity: 0 },
      ], { duration: 460, easing: 'ease-out' });
    }
    window.addEventListener('pointermove', trace);
    return () => window.removeEventListener('pointermove', trace);
  }, []);
  return (
    <div className="kh-trail" ref={trail} aria-hidden>
      {Array.from({ length: 20 }, (_, i) => <i key={i} />)}
    </div>
  );
}

export function KingdomSky({ path }: { path: string }) {
  const form = /^\/(addgame|addsong)\/?$/i.test(path);
  return (
    <>
      <div className={form ? 'kh-sky town' : 'kh-sky twilight'} aria-hidden>
        {path === '/' && <img src="/kh2/sora.webp" alt="" width={250} height={427} />}
      </div>
      <KeyTrail />
    </>
  );
}
