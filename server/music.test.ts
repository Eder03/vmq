import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toMusicDoc } from './music.ts';

test('toMusicDoc copies the fields and always sets approved to false', () => {
  const body = {
    game: 'Chrono Trigger',
    series: 'Chrono',
    songs: [{ name: 'Corridors of Time', link: 'abc' }],
    platforms: ['SNES'],
    genres: ['RPG'],
    publisher: 'Square',
    developer: 'Square',
    approved: true,
    extra: 'dropped',
  };
  assert.deepEqual(toMusicDoc(body), {
    mediaType: 'game',
    game: 'Chrono Trigger',
    series: 'Chrono',
    songs: [{ name: 'Corridors of Time', link: 'abc', composers: undefined, songapproved: false }],
    platforms: ['SNES'],
    genres: ['RPG'],
    publisher: 'Square',
    developer: 'Square',
    approved: false,
  });
});

test('anime preserves aliases and opening metadata and validates the category', () => {
  const body = {
    game: 'Example',
    mediaType: 'anime',
    aliases: ['Alias'],
    songs: [{ name: 'One', link: '12345678901', songType: 'opening', season: 1 }],
  };
  assert.equal(toMusicDoc(body).mediaType, 'anime');
  assert.deepEqual(toMusicDoc(body).aliases, ['Alias']);
  assert.equal(toMusicDoc(body).songs[0].season, 1);
  assert.throws(() => toMusicDoc({ ...body, mediaType: 'bad' }));
  assert.throws(() => toMusicDoc({ ...body, songs: [{ name: 'One', link: 'a' }] }));
});

test('movie and series require a kind and store only matching credits', () => {
  for (const mediaType of ['movie', 'series']) {
    const song = { name: 'Track', link: 'abc', artists: ['A'], composers: ['C'] };
    const make = (songType?: string) =>
      toMusicDoc({ game: 'Title', mediaType, songs: [{ ...song, songType }] }).songs[0];
    assert.throws(() => make());
    assert.throws(() => make('opening'));
    assert.deepEqual(make('ost').artists, []);
    assert.deepEqual(make('song').composers, []);
    assert.equal(make('song').songType, 'song');
  }
});
