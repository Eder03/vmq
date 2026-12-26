import type { Game, SelectedSong } from './game.ts';

export const types = ['game', 'anime', 'movie', 'series'];
export const kinds = ['opening', 'ending', 'ost'];
export const screenKinds = ['song', 'ost'];
export type Mix = {
  movie?: string[];
  series?: string[];
  types: string[];
  anime: string[];
  counts?: Record<string, number>;
  animeCounts?: Record<string, number>;
};
export const defaults: Mix = { types: ['game'], anime: kinds };
function subset(list: unknown, allowed: string[]): list is string[] {
  return (
    Array.isArray(list) &&
    list.length > 0 &&
    list.length <= allowed.length &&
    new Set(list).size === list.length &&
    list.every((v) => allowed.includes(v))
  );
}
function fits(keys: string[], counts: Record<string, number>, total: number) {
  return (
    !!counts &&
    typeof counts === 'object' &&
    Object.keys(counts).length === keys.length &&
    keys.every((k) => Number.isSafeInteger(counts[k]) && counts[k] > 0) &&
    keys.reduce((sum, k) => sum + counts[k], 0) === total
  );
}
export function validMix(input: unknown, total: number, loot = false): input is Mix {
  if (!input || typeof input !== 'object' || !Number.isSafeInteger(total) || total < 1) return false;
  const m = input as Mix;
  if (!subset(m.types, types) || (m.types.includes('anime') && !subset(m.anime, kinds))) return false;
  for (const key of ['movie', 'series'] as const) {
    if (m[key] !== undefined && !subset(m[key], screenKinds)) return false;
  }
  if (m.counts === undefined) return m.animeCounts === undefined;
  return (
    !loot &&
    fits(m.types, m.counts, total) &&
    (m.animeCounts === undefined || (m.types.includes('anime') && fits(m.anime, m.animeCounts, m.counts.anime)))
  );
}
const kind = (v?: string) => (v === 'insert' ? 'ost' : (v ?? ''));
export function eligible(data: Game[], m: Mix) {
  return data
    .filter((g) => m.types.includes(g.mediaType ?? 'game'))
    .map((g) => {
      const songs = g.songs.filter((s) => {
        if (!s.link) return false;
        if (g.mediaType === 'anime') return m.anime.includes(kind(s.songType));
        if (g.mediaType === 'movie' || g.mediaType === 'series') {
          const selected = m[g.mediaType] ?? screenKinds;
          // Unclassified legacy songs are only eligible without a restrictive filter.
          return selected.length === screenKinds.length || selected.includes(s.songType ?? '');
        }
        return true;
      });
      return { ...g, songs: [...new Map(songs.map((s) => [s.link, s])).values()] };
    })
    .filter((g) => g.songs.length);
}
export function capacity(data: Game[]) {
  const totals: Record<string, number> = { all: 0 };
  for (const g of data) {
    const type = g.mediaType ?? 'game';
    totals[type] = (totals[type] ?? 0) + g.songs.length;
    totals.all += g.songs.length;
    if (type === 'anime')
      for (const s of g.songs) {
        const k = kind(s.songType);
        totals[k] = (totals[k] ?? 0) + 1;
      }
  }
  return totals;
}
export function shortage(data: Game[], m: Mix, total: number, loot = false) {
  const totals = capacity(data);
  const needs = loot ? { all: 1 } : m.counts ? { ...m.counts, ...m.animeCounts } : { all: total };
  for (const [key, n] of Object.entries(needs))
    if ((totals[key] ?? 0) < n) return { key, available: totals[key] ?? 0 };
}
export function plan(data: Game[], m: Mix, total: number) {
  const rounds: Omit<SelectedSong, 'video'>[] = [];
  // Draw a title uniformly, then one of its remaining songs. Never mutate the server cache.
  function draw(games: Game[], n: number, filter?: string) {
    const candidates = games
      .map((currentGame) => ({
        currentGame,
        songs: currentGame.songs.filter((s) => !filter || kind(s.songType) === filter),
      }))
      .filter((c) => c.songs.length);
    for (let i = 0; i < n; i++) {
      if (!candidates.length) throw Error('Insufficient songs');
      const index = Math.floor(Math.random() * candidates.length);
      const { currentGame, songs } = candidates[index];
      const [currentSong] = songs.splice(Math.floor(Math.random() * songs.length), 1);
      rounds.push({ currentGame, currentSong });
      if (!songs.length) candidates.splice(index, 1);
    }
  }
  if (!m.counts) draw(data, total);
  else
    for (const type of m.types) {
      const games = data.filter((g) => (g.mediaType ?? 'game') === type);
      if (type === 'anime' && m.animeCounts) for (const k of m.anime) draw(games, m.animeCounts[k], k);
      else draw(games, m.counts[type]);
    }
  for (let i = rounds.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rounds[i], rounds[j]] = [rounds[j], rounds[i]];
  }
  return rounds;
}
