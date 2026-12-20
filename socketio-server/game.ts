// Pure game rules for the multiplayer server. The server is the only source of truth (F08, F38).

export type Song = { name: string; link: string; composers?: string[] | string };
export type Game = { game: string; series?: string; songs: Song[] };
export type SelectedSong = { video: string; currentGame: Game; currentSong: Song };
export type Player = { id: string; username: string; points: number };
export type Round = {
  answer: string;
  finished: boolean;
  guesses: Record<string, { guess: string; correct: boolean }>;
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

export function newRound(answer: string): Round {
  return { answer, finished: false, guesses: {} };
}

// One guess per player and round; nothing counts after the timer.
export function applyGuess(round: Round, playerId: string, guess: string): { accepted: boolean; points: number } {
  const text = String(guess ?? '').trim();
  if (round.finished || !text || round.guesses[playerId]) return { accepted: false, points: 0 };
  const correct = normalize(text) === normalize(round.answer);
  round.guesses[playerId] = { guess: text, correct };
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
    series: selected.currentGame.series,
    song: selected.currentSong.name,
    composers: selected.currentSong.composers,
    guesses: players
      .filter((p) => round.guesses[p.id])
      .map((p) => ({ username: p.username, ...round.guesses[p.id] })),
  };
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
