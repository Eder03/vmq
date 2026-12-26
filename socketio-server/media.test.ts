import { test } from 'node:test';
import assert from 'node:assert/strict';
import { eligible, plan, validMix, defaults } from './media.ts';
import { createLoot, pool } from './loot.ts';
const catalog = ['game', 'anime', 'movie', 'series'].map((mediaType, i) => ({
  _id: String(i),
  game: 'Same',
  mediaType,
  songs: ['opening', 'ending', 'ost', 'insert'].map((songType) => ({
    songType,
    name: songType,
    link: i + songType,
  })),
}));
const mix = { ...defaults, types: ['game', 'anime'], anime: ['opening', 'ost'] };
test('settings reject empty, invalid and mismatched distributions', () => {
  assert.ok(validMix(mix, 5));
  for (const bad of [
    { types: [] },
    { anime: [] },
    { counts: { game: 2, anime: 2 } },
    { types: ['bogus'] },
    { counts: { game: -1, anime: 6 } },
  ])
    assert.ok(!validMix({ ...mix, ...bad }, 5));
});
test('fixed mix and anime filters constrain classic and loot by ID', () => {
  const games = eligible(catalog, mix);
  assert.equal(eligible(catalog, defaults).length, 1);
  assert.deepEqual(
    games.map((g) => g.songs.length),
    [4, 3],
  );
  const rounds = plan(games, { ...mix, counts: { game: 1, anime: 3 } }, 4);
  assert.equal(rounds.filter((r) => r.currentGame._id === '1').length, 3);
  assert.equal(new Set(rounds.map((r) => r.currentSong.link)).size, 4);
  const hunt = createLoot(['p'], games);
  hunt.players.get('p')!.bag = ['1'];
  assert.equal(pool(hunt, games, [{ id: 'p', username: 'Player' }])[0].currentGame.mediaType, 'anime');
});
test('random draws titles uniformly rather than categories and stops at available videos', (t) => {
  const games = [...Array.from({ length: 999 }, (_, i) => ({ ...catalog[0], _id: String(i + 10) })), catalog[1]];
  t.mock.method(Math, 'random', () => 0.653);
  assert.equal(plan(games, mix, 1)[0].currentGame._id, '663');
  assert.throws(() => plan(catalog.slice(0, 1), defaults, 5));
});

test('fixed anime counts include inserts in OST and never mutate the cached catalog', () => {
  const fixed = { ...mix, counts: { game: 1, anime: 2 }, animeCounts: { opening: 1, ost: 1 } };
  assert.ok(validMix(fixed, 3));
  assert.ok(!validMix({ ...fixed, animeCounts: { opening: 1, ost: 2 } }, 3));
  const games = eligible(catalog, fixed);
  const rounds = plan(games, fixed, 3).filter((r) => r.currentGame.mediaType === 'anime');
  assert.equal(rounds.filter((r) => r.currentSong.songType === 'opening').length, 1);
  assert.equal(rounds.filter((r) => ['insert', 'ost'].includes(r.currentSong.songType!)).length, 1);
  assert.equal(catalog[1].songs.length, 4);
  assert.equal(games[1].songs.length, 3);
});

test('movie and series filters work independently, including loot and legacy tracks', () => {
  const data = ['movie', 'series'].map((mediaType) => ({
    mediaType,
    game: mediaType,
    songs: ['song', 'ost', undefined].map((songType, i) => ({ name: 'Track', link: String(i), songType })),
  }));
  const settings = { ...defaults, types: ['movie', 'series'], movie: ['song'], series: ['ost'] };
  assert.ok(validMix(settings, 1, true));
  assert.ok(!validMix({ ...settings, movie: [] }, 1));
  assert.deepEqual(
    eligible(data, settings).map((g) => g.songs.map((s) => s.link)),
    [['0'], ['1']],
  );
  assert.equal(eligible(data, { ...defaults, types: ['movie'] })[0].songs.length, 3);
});
