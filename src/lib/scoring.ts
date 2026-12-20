/** Percentage of rounds guessed right, two decimals. */
export function guessingRate(points: number, rounds: number): number {
  return rounds > 0 ? Math.round((points / rounds) * 10000) / 100 : 0;
}
