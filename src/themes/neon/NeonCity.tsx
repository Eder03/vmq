import './neon.css';
import './picture.css';
import { useEffect, useRef, useState } from 'react';
import type { City } from './city/engine';
import type { Pics } from './city/world';
import { sceneFor, type Scene } from './city/pick';
import { PictureCity } from './PictureCity';

const PICS = ['facade-old', 'facade-glass', 'mixue-sign'] as const;
const load = async (name: string) => { const i = new Image(); i.src = `/themes/neon/${name}.webp`; await i.decode(); return i; };
const media = (q: string) => typeof window.matchMedia === 'function' && window.matchMedia(q).matches;

// The 3D city is the default. Its Mixue sign is an easter egg: it leads into the picture city, and the sign there leads back.
// Without WebGL, or when 3D runs too slowly, the pictures take over by themselves.
export function NeonCity({ path }: { path: string }) {
  const [phone] = useState(() => media('(pointer: coarse)'));
  const [in3d, setIn3d] = useState(true);
  // Whoever comes back to 3D through the sign wants it, slow or not.
  const [chosen, setChosen] = useState(false);
  const [step, setStep] = useState(() => document.documentElement.dataset.mpStep);
  const scene = sceneFor(path, step);

  // Multiplayer writes its step onto <html>; follow it to swap house and room.
  useEffect(() => {
    const html = document.documentElement;
    const mo = new MutationObserver(() => setStep(html.dataset.mpStep));
    mo.observe(html, { attributes: true, attributeFilter: ['data-mp-step'] });
    return () => mo.disconnect();
  }, []);

  if (phone) return <div aria-hidden className={`neon-city ${scene}`} />; // one picture from neon.css
  return in3d ? <WebglCity scene={scene} guard={!chosen} onExit={() => setIn3d(false)} /> : <PictureCity scene={scene} onMixue={() => { setChosen(true); setIn3d(true); }} />;
}

// Lazy chunk. React only picks the scene; everything per frame happens in the engine.
function WebglCity({ scene, guard, onExit }: { scene: Scene; guard: boolean; onExit: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const fade = useRef<HTMLDivElement>(null);
  const city = useRef<City | null>(null);
  const latest = useRef(scene);
  const exit = useRef(onExit);
  const guarded = useRef(guard);

  useEffect(() => {
    let disposed = false;
    Promise.all([import('./city/engine'), ...PICS.map(load)]).then(([{ createCity }, ...images]) => {
      if (disposed || !root.current || !fade.current) return;
      city.current = createCity(root.current, fade.current, {
        scene: latest.current,
        still: media('(prefers-reduced-motion: reduce)'),
        pics: Object.fromEntries(PICS.map((n, i) => [n, images[i]])) as Pics,
        onExit: () => exit.current(),
        onSlow: guarded.current ? () => exit.current() : undefined,
      });
      if (!city.current) exit.current(); // no WebGL
    }).catch(() => { if (!disposed) exit.current(); });
    return () => { disposed = true; city.current?.dispose(); city.current = null; };
  }, []);

  useEffect(() => { latest.current = scene; city.current?.setScene(scene); }, [scene]);

  return (
    <div ref={root} aria-hidden className={`neon-city ${scene}`}>
      <div ref={fade} className="neon-fade" />
    </div>
  );
}
