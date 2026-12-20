// Shapes returned by GET /getAll.
export interface ApiSong {
  name?: string;
  link?: string;
  composers?: string | string[];
  songapproved?: boolean;
}

export interface MusicGame {
  game: string;
  series?: string;
  publisher?: string;
  developer?: string;
  platforms?: string[];
  genres?: string[];
  songs: ApiSong[];
}

export interface GameInfo {
  game: string;
  series: string;
  publisher: string;
  developer: string;
  platforms: string[];
  genres: string[];
}

export interface SongRow {
  name: string;
  link: string;
  composers: string;
  approved: boolean;
}

export const emptyGame: GameInfo = { game: '', series: '', publisher: '', developer: '', platforms: [], genres: [] };

export const toGameInfo = (g: MusicGame): GameInfo => ({
  game: g.game,
  series: g.series ?? '',
  publisher: g.publisher ?? '',
  developer: g.developer ?? '',
  platforms: g.platforms ?? [],
  genres: g.genres ?? [],
});

export const toSongRow = (s: ApiSong): SongRow => ({
  name: s.name ?? '',
  link: s.link ?? '',
  composers: Array.isArray(s.composers) ? s.composers.join(', ') : (s.composers ?? ''),
  approved: s.songapproved ?? false,
});
