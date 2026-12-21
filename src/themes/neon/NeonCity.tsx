import './neon.css';
import { useEffect, useRef, useState } from 'react';
import type { City } from './city/engine';
import { sceneFor } from './city/pick';

const media = (q: string) => typeof window.matchMedia === 'function' && window.matchMedia(q).matches;

// WebGL city (lazy chunk). React only picks the scene; everything per frame happens in the engine.
export function NeonCity({ path }: { path: string }) {
  const root = useRef<HTMLDivElement>(null);
  const fade = useRef<HTMLDivElement>(null);
  const city = useRef<City | null>(null);
  const [step, setStep] = useState(() => document.documentElement.dataset.mpStep);
  const scene = sceneFor(path, step);
  const latest = useRef(scene);

  // Multiplayer writes its step onto <html>; follow it to swap house and room.
  useEffect(() => {
    const html = document.documentElement;
    const mo = new MutationObserver(() => setStep(html.dataset.mpStep));
    mo.observe(html, { attributes: true, attributeFilter: ['data-mp-step'] });
    return () => mo.disconnect();
  }, []);

  useEffect(() => {
    let disposed = false;
    import('./city/engine').then(({ createCity }) => {
      if (disposed || !root.current || !fade.current) return;
      city.current = createCity(root.current, fade.current, {
        scene: latest.current,
        lite: media('(pointer: coarse)'),
        still: media('(prefers-reduced-motion: reduce)'),
      });
    }).catch(() => { /* chunk failed to load: the gradient stays */ });
    return () => { disposed = true; city.current?.dispose(); city.current = null; };
  }, []);

  useEffect(() => { latest.current = scene; city.current?.setScene(scene); }, [scene]);

  return (
    <div ref={root} aria-hidden className={`neon-city ${scene}`}>
      <div ref={fade} className="neon-fade" />
    </div>
  );
}
