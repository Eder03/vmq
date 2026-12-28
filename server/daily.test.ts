import test from 'node:test';
import assert from 'node:assert/strict';
import { viennaDay, advance } from './daily.ts';
test('Vienna midnight in summer and winter', () => {
  for (const instant of ['2026-07-01T22:00:00Z', '2026-01-01T23:00:00Z']) {
    const time = Date.parse(instant);
    assert.equal(viennaDay(time - 1).slice(-2), '01');
    assert.equal(viennaDay(time).slice(-2), '02');
  }
});
test('skips and misses advance, third result closes the day', () => {
  let run = { points: 0, results: [] as number[], step: 0 };
  for (const hit of [false, true, true, false, false, false, false, false]) run = advance(run, hit);
  assert.deepEqual(run.results, [4, 5, 0]);
  assert.equal(run.points, 9);
  assert.throws(() => advance(run, true));
});
