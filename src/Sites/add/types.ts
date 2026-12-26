import type { Title } from '../../lib/titles';
import { splitList } from './youtube';
export type Details = { composers: string; artists: string; songType: string; season: string; number: string };
export const initialDetails: Details = { composers: '', artists: '', songType: '', season: '', number: '' };
export function songInfo(v: Details, mediaType: string) {
  return {
    artists: mediaType !== 'game' && v.songType === 'ost' ? [] : splitList(v.artists),
    composers: mediaType === 'game' || v.songType === 'ost' ? splitList(v.composers) : [],
    ...(mediaType !== 'game' && { songType: v.songType }),
    ...(mediaType === 'anime' && { season: Number(v.season) || null, number: Number(v.number) || null }),
  };
}
export function titleInfo(v: GameInfo) {
  return { ...v, aliases: splitList(v.aliases), releaseYear: Number(v.releaseYear) || null };
}
// Shapes returned by GET /getAll.
export interface ApiSong {
  artists?: string[];
  songType?: string;
  season?: number | null;
  number?: number | null;
  name?: string;
  link?: string;
  composers?: string | string[];
  songapproved?: boolean;
}

export interface MusicGame extends Title {
  studio?: string;
  director?: string;
  game: string;
  series?: string;
  publisher?: string;
  developer?: string;
  platforms?: string[];
  genres?: string[];
  songs: ApiSong[];
}

export interface GameInfo {
  mediaType: string;
  aliases: string;
  releaseYear: string;
  studio: string;
  director: string;
  game: string;
  series: string;
  publisher: string;
  developer: string;
  platforms: string[];
  genres: string[];
}

export interface SongRow extends Details {
  name: string;
  link: string;
  composers: string;
  approved: boolean;
}

export const emptyGame: GameInfo = {
  mediaType: 'game',
  aliases: '',
  releaseYear: '',
  studio: '',
  director: '',
  game: '',
  series: '',
  publisher: '',
  developer: '',
  platforms: [],
  genres: [],
};

export const toGameInfo = (g: MusicGame): GameInfo => ({
  mediaType: g.mediaType ?? 'game',
  aliases: g.aliases?.join(', ') ?? '',
  releaseYear: String(g.releaseYear ?? ''),
  studio: g.studio ?? '',
  director: g.director ?? '',
  game: g.game,
  series: g.series ?? '',
  publisher: g.publisher ?? '',
  developer: g.developer ?? '',
  platforms: g.platforms ?? [],
  genres: g.genres ?? [],
});

export const toSongRow = (s: ApiSong): SongRow => ({
  artists: s.artists?.join(', ') ?? '',
  songType: s.songType ?? '',
  season: String(s.season ?? ''),
  number: String(s.number ?? ''),
  name: s.name ?? '',
  link: s.link ?? '',
  composers: Array.isArray(s.composers) ? s.composers.join(', ') : (s.composers ?? ''),
  approved: s.songapproved ?? false,
});
