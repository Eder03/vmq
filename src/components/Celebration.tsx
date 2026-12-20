import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

const DURATION_S = 2;
const COUNT = 48;
const SHADES = [
  'var(--color-accent)',
  'color-mix(in oklab, var(--color-accent) 55%, white)',
  'color-mix(in oklab, var(--color-accent) 25%, white)',
  'color-mix(in oklab, var(--color-accent) 65%, black)',
];

function burst() {
  return Array.from({ length: COUNT }, (_, i) => {
    const angle = Math.random() * Math.PI * 2;
    const dist = 120 + Math.random() * 280;
    return {
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist,
      spin: (Math.random() - 0.5) * 720,
      delay: Math.random() * 0.15,
      round: i % 3 === 0,
      color: SHADES[i % SHADES.length],
    };
  });
}

// One-shot confetti burst over the page; remount (new key) to fire again.
export default function Celebration() {
  const reduce = useReducedMotion();
  const [particles] = useState(burst);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setDone(true), DURATION_S * 1000 + 200);
    return () => clearTimeout(id);
  }, []);

  if (done || reduce) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <motion.div
        className="absolute left-1/2 top-1/2 size-40 -translate-x-1/2 -translate-y-1/2 rounded-pill bg-accent/30 blur-2xl"
        initial={{ scale: 0.2, opacity: 0.9 }}
        animate={{ scale: 3, opacity: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
      />
      {particles.map((p, i) => (
        <motion.span
          key={i}
          className={p.round ? 'absolute left-1/2 top-1/2 size-2.5 rounded-pill' : 'absolute left-1/2 top-1/2 h-3.5 w-2 rounded-xs'}
          style={{ backgroundColor: p.color }}
          initial={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 0.4 }}
          // Fly out fast, then fall with a little gravity.
          animate={{ x: [0, p.x, p.x * 1.1], y: [0, p.y, p.y + 160], rotate: p.spin, opacity: [1, 1, 0], scale: [0.4, 1, 0.8] }}
          transition={{ duration: DURATION_S, delay: p.delay, ease: 'easeOut', times: [0, 0.35, 1] }}
        />
      ))}
    </div>
  );
}
