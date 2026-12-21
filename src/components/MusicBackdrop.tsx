import { useEffect, useRef } from 'react';
import { Music, Music2, Sparkle } from 'lucide-react';

const WIRES = 22;

// Shade of the accent: t in [-1, 1] mixes toward black (<0) or white (>0).
function shade(rgb: number[], t: number) {
  const target = t < 0 ? 0 : 255;
  return `rgb(${rgb.map(c => Math.round(c + (target - c) * Math.abs(t) * 0.6)).join(',')})`;
}

// Two twisting ribbons of thin wires (own take on "Interference Ribbons"), coloured from the accent.
export function MusicBackdrop() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;

    const draw = (ms: number) => {
      const dpr = Math.min(devicePixelRatio, 2);
      const w = el.clientWidth, h = el.clientHeight;
      if (el.width !== w * dpr || el.height !== h * dpr) { el.width = w * dpr; el.height = h * dpr; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      // Accent is a CSS var that changes with the settings, so read it every frame.
      const style = getComputedStyle(el);
      const rgb = style.color.match(/\d+/g)!.slice(0, 3).map(Number);
      // Second ribbon uses the theme's second colour (hex token).
      const rgb2 = style.getPropertyValue('--color-accent-2').trim().match(/\w\w/g)?.map(h => parseInt(h, 16)) ?? rgb;
      const t = ms / 1000;

      for (const [r, dir] of [[0, 1], [1, -1]]) {
        for (let i = 0; i < WIRES; i++) {
          const o = i / (WIRES - 1) - 0.5;
          ctx.strokeStyle = shade(r ? rgb2 : rgb, dir * (o * 2));
          ctx.globalAlpha = 0.35 + 0.65 * (1 - Math.abs(o) * 2);
          ctx.beginPath();
          for (let x = -20; x <= w + 20; x += 12) {
            const u = x / w;
            // Centre runs from mid-left down to bottom-right (chat sits right) and waves more on the left.
            // Its width folds with cos(), which bunches wires into bright creases.
            const mid = h * (0.3 + 0.55 * u + 0.18 * (1 - 0.6 * u) * Math.sin(u * 5 + t * 0.5 * dir + r * 2));
            const width = h * 0.2 * Math.cos(u * 3.2 * dir + t * 0.25 + r);
            const y = mid + o * width + h * 0.04 * Math.sin(u * 9 - t * 0.6 + i * 0.15);
            if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }
      if (!still) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div aria-hidden className="music-backdrop">
      <canvas ref={canvas} />
    </div>
  );
}

export function SongArt() {
  return (
    <div aria-hidden className="song-art">
      {['goro', 'builder'].map(name => (
        <div key={name} className={`record record-${name}`}>
          <img alt="" src={`/art/${name}.png`} draggable={false} />
          <Music /><Music2 /><Sparkle />
        </div>
      ))}
    </div>
  );
}
