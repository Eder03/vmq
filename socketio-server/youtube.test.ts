import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseISO8601Duration } from './youtube.ts';

test('parseISO8601Duration reads minutes and seconds', () => {
  assert.equal(parseISO8601Duration('PT4M13S'), 253);
  assert.equal(parseISO8601Duration('PT45S'), 45);
  assert.equal(parseISO8601Duration('PT3M'), 180);
});

test('parseISO8601Duration reads hours', () => {
  assert.equal(parseISO8601Duration('PT1H2M3S'), 3723);
  assert.equal(parseISO8601Duration('PT2H'), 7200);
});

test('parseISO8601Duration returns 0 for unparsable input', () => {
  assert.equal(parseISO8601Duration('garbage'), 0);
});
