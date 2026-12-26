import { expect, it } from 'vitest';
import { choices } from './titles';

it('disambiguates exact title collisions only and preserves alias and ID', () => {
  const entries = [
    { _id: 'a', game: 'Echo', mediaType: 'series', aliases: ['Sound'] },
    { _id: 'b', game: 'Echo', mediaType: 'movie' },
    { _id: 'c', game: 'Echoes' },
  ];
  const list = choices(entries, (k) => k.slice(6));
  expect(list.map((o) => o.label)).toEqual(['Echo (series)', 'Echo (movie)', 'Echoes']);
  expect(list[0]).toMatchObject({ id: 'a', aliases: ['Sound'] });
});
