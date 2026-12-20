import { describe, expect, it } from 'vitest';
import { guessingRate } from './scoring';

describe('guessingRate', () => {
  it('is 0 before the first round', () => expect(guessingRate(0, 0)).toBe(0));
  it('rounds to two decimals', () => expect(guessingRate(1, 3)).toBe(33.33));
  it('reaches 100', () => expect(guessingRate(4, 4)).toBe(100));
});
