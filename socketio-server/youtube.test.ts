import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseISO8601Duration } from './youtube.ts';

test('parseISO8601Duration reads minutes and seconds', () => {
  assert.equal(parseISO8601Duration('PT4M13S'), 253);
  assert.equal(parseISO8601Duration('PT45S'), 45);
  assert.equal(parseISO8601Duration('PT3M'), 180);
});

// Current behavior kept: hours are not parsed (the regex has no H group).
test('parseISO8601Duration ignores hours', () => {
  assert.equal(parseISO8601Duration('PT1H2M3S'), 0);
});
