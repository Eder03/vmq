import { expect, it } from 'vitest';
import { nearest, sceneFor } from './pick';

it('maps routes and the multiplayer step to scenes', () => {
  expect(sceneFor('/')).toBe('street');
  expect(sceneFor('/addSong/')).toBe('street');
  expect(sceneFor('/singleplayer')).toBe('cockpit');
  expect(sceneFor('/multiplayer', 'lobby')).toBe('house');
  expect(sceneFor('/multiplayer', 'game')).toBe('room');
});

it('picks the closest target inside its radius', () => {
  const targets = [{ x: 0, y: 0, r: 10, t: 'a' }, { x: 8, y: 0, r: 10, t: 'b' }, { x: 100, y: 0, r: 5, t: 'c' }];
  expect(nearest(targets, 6, 0)).toBe('b');
  expect(nearest(targets, 2, 0)).toBe('a');
  expect(nearest(targets, 90, 0)).toBeNull();
});
