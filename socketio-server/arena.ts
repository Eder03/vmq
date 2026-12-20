export type Point = { x: number; y: number };
export type Move = Point & { target: boolean };
export type Drop = Point & ({ kind: 'disc'; game: string } | { kind: 'heal' | 'shield' | 'pulse' | 'boost' });
export type Fighter = ReturnType<typeof fighter>;
export type Arena = ReturnType<typeof arena>;
type Phase = 'lobby' | 'loading' | 'hunt' | 'listen' | 'quiz' | 'reveal' | 'end';

export function fighter(id: string, name: string, bot = false) {
  return {
    id,
    name,
    bot,
    x: 400,
    y: 240,
    hp: 100,
    points: 0,
    shield: 0,
    boost: 0,
    ko: 0,
    bag: [] as string[],
    pick: '',
    gain: 0,
  };
}

export function arena(code: string) {
  return {
    code,
    phase: 'lobby' as Phase,
    round: 0,
    seconds: 0,
    radius: 480,
    players: [] as Fighter[],
    drops: [] as Drop[],
    waves: [] as (Point & { ticks: number })[],
    options: [] as string[],
    video: '',
    answer: '',
    song: '',
  };
}

export function shuffle<T>(values: T[]) {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function startRound(s: Arena, names: string[]) {
  s.round++;
  s.phase = 'hunt';
  s.seconds = 16;
  s.radius = 480;
  s.options = names;
  s.waves = [];
  s.answer = s.song = s.video = '';
  s.players.forEach((p, i) => {
    const angle = (i * 2 * Math.PI) / s.players.length;
    Object.assign(p, {
      x: 400 + 140 * Math.cos(angle),
      y: 240 + 110 * Math.sin(angle),
      bag: [],
      pick: '',
      gain: 0,
      ko: 0,
      boost: 0,
      shield: 0,
      hp: p.ko ? 100 : Math.min(100, p.hp + 25),
    });
  });
  const items = ['pulse', 'boost', 'shield', 'heal', 'pulse', 'boost', 'shield', 'heal'] as const;
  const cells = shuffle(
    Array.from({ length: 32 }, (_, i) => ({ x: 50 + 100 * (i % 8), y: 60 + 120 * Math.floor(i / 8) })),
  ).filter((c) => s.players.every((p) => distance(c, p) > 34));
  s.drops = [...names, ...names].map((game) => ({ ...cells.pop()!, kind: 'disc', game }));
  for (const kind of items) s.drops.push({ ...cells.pop()!, kind });
}

export function damage(p: Fighter, n: number) {
  if (p.ko || p.shield) return;
  p.hp = Math.max(0, p.hp - n);
  if (!p.hp) {
    p.ko = 20;
    p.points = Math.max(0, p.points - 30);
    p.boost = 0;
  }
}

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (n: number, max: number) => Math.min(max - 18, Math.max(18, n));

// Spawn fresh supplies in the playable part of the map as the storm closes in.
export function replenish(s: Arena) {
  const cells = shuffle(
    Array.from({ length: 70 }, (_, i) => ({ x: 40 + (i % 10) * 80, y: 36 + Math.floor(i / 10) * 68 })),
  ).filter(
    (c) =>
      distance(c, { x: 400, y: 240 }) < s.radius &&
      s.drops.every((d) => distance(c, d) > 55) &&
      s.players.every((p) => distance(c, p) > 42),
  );
  const options = shuffle(s.options);
  const items = shuffle(['pulse', 'boost', 'shield', 'heal'] as const);
  for (const [index, cell] of cells.slice(0, 6).entries()) {
    if (s.drops.length >= 24) break;
    if (index % 2 === 0) s.drops.push({ ...cell, kind: 'disc', game: options[(index / 2) % options.length] });
    else s.drops.push({ ...cell, kind: items.pop()! });
  }
}

// One server tick = 100ms. Clients only submit directions or destinations.
export function advance(s: Arena, moves: Map<string, Move>) {
  s.waves = s.waves.filter((w) => --w.ticks > 0);
  for (const p of s.players) {
    if (p.ko) {
      if (!--p.ko) Object.assign(p, { hp: 100, x: 400, y: 240, shield: 20 });
      continue;
    }
    if (p.shield) p.shield--;
    if (p.boost) p.boost--;
    let move = moves.get(p.id);
    if (p.bot) {
      const targets = s.drops.filter((d) => distance(d, { x: 400, y: 240 }) < s.radius + 30);
      const nearest = targets.sort((a, b) => distance(a, p) - distance(b, p))[0];
      move = { target: true, x: nearest?.x ?? 400, y: nearest?.y ?? 240 };
    }
    if (move) {
      const dx = move.x - (move.target ? p.x : 0),
        dy = move.y - (move.target ? p.y : 0);
      const speed = (p.bot ? 8 : 15) * (p.boost ? 1.7 : 1);
      const scale = speed / Math.max(move.target ? speed : 1, Math.hypot(dx, dy));
      p.x = clamp(p.x + dx * scale, 800);
      p.y = clamp(p.y + dy * scale, 480);
    }
    if (distance(p, { x: 400, y: 240 }) > s.radius) damage(p, 3);
  }
  for (const d of s.drops.slice()) {
    const p = s.players
      .filter((q) => !q.ko && distance(q, d) <= 31)
      .sort((a, b) => distance(a, d) - distance(b, d))[0];
    if (!p) continue;
    s.drops.splice(s.drops.indexOf(d), 1);
    switch (d.kind) {
      case 'disc':
        p.points += 10;
        p.bag.push(d.game);
        break;
      case 'heal':
        p.hp = Math.min(100, p.hp + 45);
        break;
      case 'boost':
        p.boost = 45;
        break;
      case 'shield':
        p.shield = 45;
        break;
      case 'pulse':
        s.waves.push({ x: p.x, y: p.y, ticks: 6 });
        for (const q of s.players) {
          if (q === p || q.ko || q.shield || distance(q, p) > 210) continue;
          const force = 95 / Math.max(1, distance(q, p));
          q.x = clamp(q.x + (q.x - p.x) * force, 800);
          q.y = clamp(q.y + (q.y - p.y) * force, 480);
          damage(q, 35);
        }
    }
  }
}

export function pool(s: Arena) {
  const discs = s.players.flatMap((p) => p.bag);
  return discs.length ? discs : s.options;
}

export function score(s: Arena, picks: Map<string, string>, answer: string, song: string) {
  s.phase = 'reveal';
  s.answer = answer;
  s.song = song;
  for (const p of s.players) {
    p.pick = picks.get(p.id) ?? '';
    p.gain = p.pick === answer ? (p.bag.includes(answer) ? 150 : 100) : 0;
    p.points += p.gain;
    if (!p.gain) damage(p, 35);
  }
}
