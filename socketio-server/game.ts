// Pure game rules for the multiplayer server. The server is the only source of truth (F08, F38).

export type Song = { songType?:string; name: string; link: string; composers?: string[] | string };
export type Game = { _id?:string; mediaType?:string; aliases?:string[]; releaseYear?:number; game: string; series?: string; songs: Song[] };
export type SelectedSong = { video: string; currentGame: Game; currentSong: Song; collectors?: string[] };
export type Player = { id: string; username: string; points: number };
export type Round = {
  answer: string;
  videoTitles?: ReadonlySet<string>;
  finished: boolean;
  guesses: Record<string, { guess: string; correct: boolean; at: number }>;
};

// Case, accents, punctuation and spacing do not matter. Aliases come with F02.
export function normalize(text: string): string {
  return String(text ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

// What players may see while the song plays: no game, no song name.
export function publicSong(selected: SelectedSong): { video: string } {
  return { video: selected.video };
}

const POINTS_CORRECT = 1;

export function newRound(answer: string, videoTitles?: ReadonlySet<string>): Round {
  return { answer, videoTitles, finished: false, guesses: {} };
}

// Last selection per player wins; nothing counts after the timer.
// `at` is when the held guess was submitted; re-sending the same guess keeps the earlier time.
export function applyGuess(round: Round, playerId: string, guess: string, now = Date.now()): { accepted: boolean; points: number } {
  const text = String(guess ?? '').trim();
  if (round.finished || !text) return { accepted: false, points: 0 };
  const correct = round.videoTitles ? round.videoTitles.has(text) : normalize(text) === normalize(round.answer);
  const prev = round.guesses[playerId];
  const at = prev && normalize(prev.guess) === normalize(text) ? prev.at : now;
  round.guesses[playerId] = { guess: text, correct, at };
  return { accepted: true, points: correct ? POINTS_CORRECT : 0 };
}

// Points are booked only when the round ends, so nobody can read correctness from live scores.
export function settleRound(round: Round, players: Player[]): void {
  if (round.finished) return;
  round.finished = true;
  for (const p of players) {
    if (round.guesses[p.id]?.correct) p.points += POINTS_CORRECT;
  }
}

export function roundResult(selected: SelectedSong, round: Round, players: Player[]) {
  return {
    game: selected.currentGame.game,
    ...(selected.currentGame._id && {titleId:selected.currentGame._id}),
    series: selected.currentGame.series,
    song: selected.currentSong.name,
    composers: selected.currentSong.composers,
    ...(selected.collectors && { collectors: selected.collectors }),
    guesses: players
      .filter((p) => round.guesses[p.id])
      .map((p) => ({ username: p.username, guess: round.guesses[p.id].guess, correct: round.guesses[p.id].correct })),
    fastestId: fastestCorrect(round),
  };
}

// Id of the player whose held correct guess came in first, or null if nobody was right.
export function fastestCorrect(round: Round): string | null {
  let best: string | null = null;
  for (const [id, g] of Object.entries(round.guesses)) {
    if (g.correct && (best === null || g.at < round.guesses[best].at)) best = id;
  }
  return best;
}

// Shared first places stay shared.
export function winners<T extends Player>(players: T[]): T[] {
  if (players.length === 0) return [];
  const top = Math.max(...players.map((p) => p.points));
  return players.filter((p) => p.points === top);
}

// Trust boundary for usernames and room names: trimmed string of 1-24 chars, else null.
export function validateName(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const name = value.trim();
  return name.length >= 1 && name.length <= 24 ? name : null;
}

/** True once every player in the lobby has reported the song playing (left players don't block). */
export function allReady(ready: Set<string>, players: Pick<Player, 'id'>[]): boolean {
  return players.every((p) => ready.has(p.id));
}
