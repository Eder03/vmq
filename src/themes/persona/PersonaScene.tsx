import { PointerTrail } from '../PointerTrail';
import './persona.css';

const scenes: Record<string, string> = {
  '/addgame': 'tokyo',
  '/addsong': 'tokyo',
  '/singleplayer': 'quiz',
  '/multiplayer': 'multiplayer',
};

export function PersonaScene({ path }: { path: string }) {
  const scene = scenes[path.toLowerCase().replace(/\/$/, '')] ?? 'crossing';
  return (
    <>
      <div aria-hidden className={`persona-scene ${scene}`}>
        {scene === 'crossing' && <div className="persona-print" />}
      </div>
      <PointerTrail className="persona-trail" />
    </>
  );
}

// Keep the translated label intact for screen readers while styling the letters separately.
export function Cutout({ text }: { text: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="persona-cutout">
        {Array.from(text, (letter, i) => <span key={i}>{letter}</span>)}
      </span>
    </>
  );
}
