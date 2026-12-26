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
    songs: [{ name: 'Corridors of Time', link: 'abc' }],
    platforms: ['SNES'],
    genres: ['RPG'],
    publisher: 'Square',
    developer: 'Square',
    approved: false,
  });
});
