import { describe, expect, it } from 'vitest';
import { rankClients } from './ranking';

const c = (username: string, points: number) => ({ id: username, username, points, skin: '' });

describe('rankClients', () => {
  it('sorts by points and shares ranks on ties', () => {
    const r = rankClients([c('a', 1), c('b', 5), c('c', 5), c('d', 0)]);
    expect(r.map((p) => [p.username, p.rank])).toEqual([['b', 1], ['c', 1], ['a', 3], ['d', 4]]);
  });
  it('does not mutate the input', () => {
    const input = [c('a', 1), c('b', 2)];
    rankClients(input);
    expect(input[0].username).toBe('a');
  });
});
