// Pure helpers (no WebGL), so they are unit-testable.
export type Scene = 'street' | 'cockpit' | 'house' | 'room';

export function sceneFor(path: string, mpStep?: string): Scene {
  const route = path.toLowerCase().replace(/\/$/, '');
  if (route === '/singleplayer') return 'cockpit';
  if (route === '/multiplayer') return mpStep === 'game' ? 'room' : 'house';
  return 'street';
}

// Closest screen-space target under the pointer, within its own radius.
export function nearest<T>(targets: { x: number; y: number; r: number; t: T }[], x: number, y: number): T | null {
  let best: T | null = null, bestD = Infinity;
  for (const c of targets) {
    const d = Math.hypot(c.x - x, c.y - y);
    if (d <= c.r && d < bestD) { best = c.t; bestD = d; }
  }
  return best;
}

// Deterministic city: the same seed gives the same skyline on every visit.
export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
