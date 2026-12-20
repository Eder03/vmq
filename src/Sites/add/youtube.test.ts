import { describe, expect, it } from 'vitest';
import { extractYoutubeId, splitList } from './youtube';

describe('extractYoutubeId', () => {
  it.each([
    ['https://youtu.be/dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=5', 'dQw4w9WgXcQ'],
    ['https://www.youtube.com/embed/dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['not a link', ''],
  ])('%s', (url, id) => expect(extractYoutubeId(url)).toBe(id));
});

describe('splitList', () => {
  it('trims and drops empties', () => expect(splitList('a, b,, c ')).toEqual(['a', 'b', 'c']));
});
