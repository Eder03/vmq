export interface Client { id: string; username: string; points: number; skin: string }
export type RankedClient = Client & { rank: number };

/** Sorts by points; equal points share a rank (1, 1, 3). */
export function rankClients(clients: Client[]): RankedClient[] {
  const sorted = [...clients].sort((a, b) => b.points - a.points);
  let rank = 1;
  return sorted.map((p, i) => {
    if (i > 0 && p.points < sorted[i - 1].points) rank = i + 1;
    return { ...p, rank };
  });
}
