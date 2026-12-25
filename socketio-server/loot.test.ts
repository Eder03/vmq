import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLoot, act, tick, view, pool } from './loot.ts';

import { newRound, publicSong, roundResult } from './game.ts';

const clients = [{ id: 'a', username: 'Mona' }, { id: 'b', username: 'Jules' }];
const games = Array.from({ length: 50 }, (_, i) => ({
  game: 'Game ' + i,
  songs: [{ name: 'secret', link: 'hidden' }],
}));
test('only nearby pickups enter a private bag, once, and only collected games enter the quiz', () => {
  const s = createLoot(['a', 'b'], games);
  const a = s.players.get('a')!;
  act(s, 'a', { type: 'spawn', zone: 16 });
  assert.equal(a.zone, -1);
  act(s, 'a', { type: 'spawn', zone: 0 });
  act(s, 'b', { type: 'spawn', zone: 0 });
  const item = s.zones[0][0];
  const title = item.titles[0];
  const pick = { type: 'take', id: item.id, title };
  act(s, 'a', pick);
  assert.equal(a.bag.length, 0);
  act(s, 'a', { type: 'walk', x: item.x, y: item.y });
  for (let i = 0; i < 40; i++) tick(s);
  act(s, 'a', pick);
  act(s, 'a', pick);
  assert.deepEqual(a.bag, [title]);
  assert.deepEqual(
    pool(s, games, clients).map((g) => g.currentGame.game),
    [title],
  );
  assert.equal(JSON.stringify(view(s, 'b')).includes('hidden'), false);
  assert.equal('bag' in view(s, 'b').players[0], false);
  act(s, 'a', { type: 'drop', title });
  assert.deepEqual(a.bag, []);
  assert.equal(pool(s, games, clients).length, 0);
});
test('crates, capacity, ready lock and sector boundaries', (t) => {
  t.mock.method(Math, 'random', () => 0.5, { times: 2 });
  const s = createLoot(['a'], games);
  const a = s.players.get('a')!;
  act(s, 'a', { type: 'spawn', zone: 0 });
  const box = s.zones[0].find((i) => i.titles.length === 3)!;
  a.x = box.x;
  a.y = box.y;
  for (const title of [...box.titles]) act(s, 'a', { type: 'take', id: box.id, title });
  const note = s.zones[0][0];
  a.x = note.x;
  a.y = note.y;
  act(s, 'a', { type: 'take', id: note.id, title: note.titles[0] });
  assert.equal(a.bag.length, 3);
  act(s, 'a', { type: 'walk', x: NaN, y: 1 });
  act(s, 'a', { type: 'walk', x: 100, y: 50 });
  for (let i = 0; i < 40; i++) tick(s);
  assert.equal(a.zone, 1);
  act(s, 'a', { type: 'ready' });
  act(s, 'a', { type: 'drop', title: a.bag[0] });
  assert.equal(a.bag.length, 3);
});

test('room settings determine capacity and deadline and reject invalid values', () => {
  const s = createLoot(['a'], games, { seconds: 45, capacity: 1 });
  assert.equal(view(s, 'a').seconds, 45);
  const a = s.players.get('a')!;
  act(s, 'a', { type: 'spawn', zone: 0 });
  for (const item of s.zones[0].slice(0, 2)) {
    a.x = item.x;
    a.y = item.y;
    act(s, 'a', { type: 'take', id: item.id, title: item.titles[0] });
  }
  assert.equal(a.bag.length, 1);
  assert.throws(() => createLoot(['a'], games, { seconds: 10, capacity: 1 }));
  assert.throws(() => createLoot(['a'], games, { seconds: 90, capacity: 21 }));
});

test('scattered notes and crates leave space for players and each other', () => {
  const s = createLoot(['a'], games.slice(0, 4));
  for (const zone of s.zones) {
    const crates = zone.filter((i) => i.crate).length;
    assert.ok(crates <= 3 && zone.length - crates >= 2 && zone.length - crates <= 7);
    for (const i of zone) {
      assert.ok(Math.hypot(i.x - 50, i.y - 50) > 13);
      assert.equal(new Set(i.titles).size, i.titles.length);
      for (const j of zone) if (i !== j) assert.ok(Math.hypot(i.x - j.x, i.y - j.y) >= 11);
    }
  }
});

test('two nearby players cannot claim the same note and expired actions are ignored', () => {
  const s = createLoot(['a', 'b'], games);
  const note = s.zones[0][0];
  for (const p of s.players.values()) Object.assign(p, { zone: 0, x: note.x, y: note.y });
  const pick = { type: 'take', id: note.id, title: note.titles[0] };
  act(s, 'a', pick);
  act(s, 'b', pick);
  assert.deepEqual(view(s, 'b').bag, []);
  s.ends = Date.now();
  act(s, 'a', { type: 'drop', title: pick.title });
  assert.deepEqual(view(s, 'a').bag, [pick.title]);
});

test('each sector rolls its own note and crate counts including both extremes', (t) => {
  for (const [roll, notes, crates] of [
    [0, 2, 0],
    [0.999, 7, 3],
  ]) {
    t.mock.method(Math, 'random', () => roll, { times: 2 });
    const zone = createLoot(['a'], games).zones[0];
    assert.equal(zone.filter((i) => !i.crate).length, notes);
    assert.equal(zone.filter((i) => i.crate).length, crates);
  }
});

test('rejects repeated occupied positions without snapping the next free point to a grid', (t) => {
  const rolls = [0, 0, ...Array(102).fill(0.5), 0.237, 0.927];
  t.mock.method(Math, 'random', () => rolls.shift()!, { times: rolls.length });
  const first = createLoot(['a'], games).zones[0][0];
  assert.equal(first.x, 8 + 84 * 0.237);
  assert.equal(first.y, 8 + 84 * 0.927);
});

test('movement is limited to 3 units per server tick even on diagonals', () => {
  const s = createLoot(['a'], games);
  act(s, 'a', { type: 'spawn', zone: 0 });
  act(s, 'a', { type: 'walk', x: 90, y: 90 });
  tick(s);
  const p = s.players.get('a')!;
  assert.ok(Math.abs(Math.hypot(p.x - 50, p.y - 50) - 3) < 1e-8);
});

test('one round per pickup, capped by unique videos, with all collectors only on reveal', () => {
  const catalog = [
    { game: 'A', songs: [{ name: 'One', link: '1' }, { name: 'Two', link: '2' }] },
    { game: 'B', songs: [{ name: 'Three', link: '3' }, { name: 'Copy', link: '3' }] },
    { game: 'C', songs: [{ name: 'Four', link: '4' }, { name: 'Five', link: '5' }] },
  ];
  const s = createLoot(['a', 'b'], catalog);
  s.players.get('a')!.bag = ['A', 'B', 'C'];
  s.players.get('b')!.bag = ['A', 'B'];
  const rounds = pool(s, catalog, clients);
  assert.deepEqual(rounds.map(r => r.currentGame.game).sort(), ['A', 'A', 'B', 'C']);
  assert.equal(new Set(rounds.map(r => r.currentSong.link)).size, 4);
  for (const entry of rounds) {
    const song = { ...entry, video: 'test' };
    assert.deepEqual(publicSong(song), { video: 'test' });
    const result = roundResult(song, newRound(entry.currentGame.game), []);
    assert.deepEqual(result.collectors, result.game === 'C' ? ['Mona'] : ['Mona', 'Jules']);
  }
});

test('one pickup randomly selects one song even when more are available', (t) => {
  const catalog = [{ game: 'Super Mario 64', songs: [{ name: 'A', link: '1' }, { name: 'B', link: '2' }] }];
  const s = createLoot(['a'], catalog);
  s.players.get('a')!.bag = ['Super Mario 64'];
  let roll = 0;
  t.mock.method(Math, 'random', () => roll);
  assert.deepEqual(pool(s, catalog, clients).map(r => r.currentSong.link), ['2']);
  roll = 0.9;
  assert.deepEqual(pool(s, catalog, clients).map(r => r.currentSong.link), ['1']);
});
