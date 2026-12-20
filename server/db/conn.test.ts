import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.ATLAS_URI = 'mongodb://localhost:27017';
const { getDb } = await import('./conn.ts');

test('getDb throws a clear error before the connection is up', () => {
  assert.throws(() => getDb(), /not connected/i);
});
