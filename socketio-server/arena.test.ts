import test from 'node:test';
import assert from 'node:assert/strict';
import { replenish, fighter, advance, score, startRound, pool, damage, arena } from './arena.ts';

const names = ['Halo', 'Doom', 'Celeste', 'Portal'];
test('collecting a disc earns points and puts the title into the quiz draw', () => {
  const s = arena('TEST');
  const p = fighter('1', 'Ana');
  s.players.push(p);
  startRound(s, names);
  s.drops = [{ x: p.x, y: p.y, kind: 'disc', game: 'Halo' }];
  advance(s, new Map());
  assert.equal(p.points, 10);
  assert.deepEqual(pool(s), ['Halo']);
  assert.equal(s.drops.length, 0);
});

test('shield, knockout and respawn keep everyone in the game', () => {
  const p = fighter('1', 'Ana');
  p.shield = 2;
  damage(p, 100);
  assert.equal(p.hp, 100);
  p.shield = 0;
  p.points = 40;
  damage(p, 100);
  assert.equal(p.points, 10);
  const s = arena('TEST');
  s.players.push(p);
  for (let i = 0; i < 20; i++) advance(s, new Map());
  assert.equal(p.hp, 100);
  assert.equal(p.ko, 0);
});

test('private picks stay hidden and only the final choice scores, with collector bonus', () => {
  const s = arena('TEST');
  const a = fighter('1', 'Ana'),
    b = fighter('2', 'Ben');
  s.players.push(a, b);
  a.bag.push('Halo');
  const picks = new Map([
    ['1', 'Doom'],
    ['2', 'Halo'],
  ]);
  picks.set('1', 'Halo');
  assert.equal(s.answer, '');
  score(s, picks, 'Halo', 'Title');
  assert.deepEqual(
    s.players.map((p) => p.points),
    [150, 100],
  );
  assert.equal(s.answer, 'Halo');
});

test('shockwaves affect nearby opponents only and show their origin', () => {
  const s = arena('TEST');
  const a = fighter('a', 'A'),
    b = fighter('b', 'B'),
    c = fighter('c', 'C');
  b.x += 100;
  c.x += 260;
  s.players.push(a, b, c);
  s.drops.push({ x: a.x, y: a.y, kind: 'pulse' });
  advance(s, new Map());
  assert.equal(b.hp, 65);
  assert.equal(b.x, 595);
  assert.equal(c.hp, 100);
  assert.equal(s.waves.length, 1);
});

test('late drops stay in the safe area and movement is capped', () => {
  const s = arena('TEST');
  s.options = names;
  s.radius = 120;
  const a = fighter('1', 'Ana');
  s.players.push(a);
  replenish(s);
  assert.ok(s.drops.length > 0);
  assert.ok(s.drops.every((d) => Math.hypot(d.x - 400, d.y - 240) < 120));
  advance(s, new Map([['1', { x: 9000, y: 240, target: true }]]));
  assert.equal(a.x, 415);
});
