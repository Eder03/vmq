import type { Game, Player, SelectedSong } from './game.ts';

type Point = { x: number; y: number };
type Runner = Point & { zone: number; bag: string[]; ready: boolean; target?: Point };
type Pickup = Point & { id: number; titles: string[]; crate: boolean };
type Hunt = { capacity: number; players: Map<string, Runner>; zones: Pickup[][]; ends: number; nextId: number };
export type LootView = ReturnType<typeof view>;

export type LootSettings = { seconds: number; capacity: number };
export function validSettings(value: unknown): value is LootSettings {
  if (!value || typeof value !== 'object') return false;
  const { seconds, capacity } = value as LootSettings;
  return (
    Number.isInteger(seconds) &&
    seconds >= 15 &&
    seconds <= 300 &&
    Number.isInteger(capacity) &&
    capacity >= 1 &&
    capacity <= 20
  );
}

export function createLoot(
  ids: string[],
  games: Game[],
  settings: LootSettings = { seconds: 90, capacity: 3 },
): Hunt {
  if (!validSettings(settings)) throw Error('Invalid settings');
  const titles = [...new Set(games.map((g) => g._id ?? g.game))];
  if (!titles.length) throw Error('Empty loot catalog');
  let nextId = 0;
  const zones = Array.from({ length: 16 }, () => {
    const deck = [...titles];
    const items: Pickup[] = [];
    const free = (x: number, y: number) =>
      Math.hypot(x - 50, y - 50) > 13 && items.every((item) => Math.hypot(x - item.x, y - item.y) >= 11);
    const notes = 2 + Math.floor(Math.random() * 6);
    const crates = Math.floor(Math.random() * 4);
    for (let n = 0; n < notes + crates; n++) {
      const crate = n >= notes;
      const count = crate ? Math.min(3, titles.length) : 1;
      if (deck.length < count) deck.splice(0, deck.length, ...titles);
      const draw = () => deck.splice(Math.floor(Math.random() * deck.length), 1)[0];
      // Sample continuous coordinates, keeping the landing spot and entrances clear.
      let x: number, y: number;
      do {
        x = 8 + 84 * Math.random();
        y = 8 + 84 * Math.random();
      } while (!free(x, y));
      items.push({ id: nextId++, crate, x, y, titles: Array.from({ length: count }, draw) });
    }
    return items;
  });
  const players = new Map<string, Runner>();
  for (const id of ids) players.set(id, { zone: -1, x: 50, y: 50, bag: [], ready: false });
  return { players, zones, nextId, capacity: settings.capacity, ends: Date.now() + settings.seconds * 1000 };
}

const nearby = (p: Point, item: Point) => Math.hypot(p.x - item.x, p.y - item.y) <= 13;
const coordinate = (n: unknown): n is number => typeof n === 'number' && n >= 0 && n <= 100;

export function act(s: Hunt, id: string, input: unknown) {
  const p = s.players.get(id);
  if (!p || p.ready || Date.now() >= s.ends || !input || typeof input !== 'object') return;
  const a = input as Record<string, unknown>;
  if (p.zone < 0) {
    if (a.type === 'spawn' && typeof a.zone === 'number' && Number.isInteger(a.zone) && s.zones[a.zone])
      p.zone = a.zone;
    return;
  }
  const items = s.zones[p.zone];
  if (a.type === 'walk' && coordinate(a.x) && coordinate(a.y)) p.target = { x: a.x, y: a.y };
  if (a.type === 'stop') p.target = undefined;
  if (a.type === 'ready' && p.bag.length) p.ready = true;
  if (typeof a.title !== 'string') return;
  if (a.type === 'take' && p.bag.length < s.capacity && !p.bag.includes(a.title)) {
    const item = items.find((i) => i.id === a.id);
    if (!item || !nearby(p, item) || !item.titles.includes(a.title)) return;
    p.bag.push(a.title);
    item.titles.splice(item.titles.indexOf(a.title), 1);
    if (!item.titles.length) items.splice(items.indexOf(item), 1);
  }
  if (a.type === 'drop' && p.bag.includes(a.title)) {
    p.bag.splice(p.bag.indexOf(a.title), 1);
    const pile = items.find((i) => nearby(p, i));
    if (pile) {
      if (!pile.titles.includes(a.title)) pile.titles.push(a.title);
      pile.crate = true;
    } else items.push({ id: s.nextId++, x: p.x, y: p.y, titles: [a.title], crate: false });
  }
}

// Only server ticks move runners. Repeated commands cannot increase speed.
export function tick(s: Hunt) {
  const step = 3;
  for (const p of s.players.values()) {
    if (p.ready || !p.target) continue;
    const dx = p.target.x - p.x,
      dy = p.target.y - p.y;
    const distance = Math.hypot(dx, dy);
    const factor = step / Math.max(step, distance);
    p.x += dx * factor;
    p.y += dy * factor;
    if (distance <= step) p.target = undefined;
    const col = p.zone % 4;
    if (Math.abs(p.y - 50) <= 10 && p.x >= 99 && col < 3) {
      p.zone++;
      p.x = 6;
    } else if (Math.abs(p.y - 50) <= 10 && p.x <= 1 && col > 0) {
      p.zone--;
      p.x = 94;
    } else if (Math.abs(p.x - 50) <= 10 && p.y >= 99 && p.zone < 12) {
      p.zone += 4;
      p.y = 6;
    } else if (Math.abs(p.x - 50) <= 10 && p.y <= 1 && p.zone >= 4) {
      p.zone -= 4;
      p.y = 94;
    } else continue;
    p.target = undefined;
  }
}

export function view(s: Hunt, id: string) {
  const p = s.players.get(id)!;
  return {
    capacity: s.capacity,
    zone: p.zone,
    bag: p.bag,
    ready: p.ready,
    seconds: Math.max(0, Math.ceil((s.ends - Date.now()) / 1000)),
    players: Array.from(s.players, ([id, r]) => ({
      id,
      zone: r.zone,
      x: r.x,
      y: r.y,
      count: r.bag.length,
      ready: r.ready,
    })),
    items: (s.zones[p.zone] ?? []).map((i) => ({
      ...i,
      near: nearby(p, i),
      titles: i.crate && !nearby(p, i) ? [] : i.titles,
    })),
  };
}

function shuffle<T>(values: T[]) {
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

// Freeze the final bags and names before the quiz, including players who later disconnect.
export function pool(s: Hunt, games: Game[], clients: Pick<Player, 'id' | 'username'>[]) {
  const byTitle = new Map<string, string[]>();
  for (const { id, username } of clients) {
    for (const title of s.players.get(id)?.bag ?? []) {
      const names = byTitle.get(title) ?? [];
      names.push(username);
      byTitle.set(title, names);
    }
  }

  const rounds: Omit<SelectedSong, 'video'>[] = [];
  for (const [title, collectors] of byTitle) {
    const matches = games.filter(g => (g._id ?? g.game) === title);
    const videos = new Map(matches.flatMap(g => g.songs).filter(song => song.link).map(song => [song.link, song]));
    for (const currentSong of shuffle([...videos.values()]).slice(0, collectors.length)) {
      rounds.push({ currentGame: matches[0], currentSong, collectors });
    }
  }
  return shuffle(rounds);
}
