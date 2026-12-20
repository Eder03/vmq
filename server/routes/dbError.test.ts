import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sendDbError } from './dbError.ts';

test('sendDbError answers 500 with a json error instead of throwing', () => {
  const sent: unknown[] = [];
  const res = { status(c: number) { sent.push(c); return this; }, json(b: unknown) { sent.push(b); return this; } };
  sendDbError(res as never, new Error('boom'));
  assert.deepEqual(sent, [500, { error: 'db error' }]);
});
