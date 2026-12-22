import { act, render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { NeonCity } from './NeonCity';

it('picks the scene from the route and the multiplayer step', async () => {
  const { container, rerender } = render(<NeonCity path="/" />);
  const city = () => container.querySelector('.neon-city')!;
  expect(city()).toHaveClass('street');
  rerender(<NeonCity path="/singleplayer" />);
  expect(city()).toHaveClass('cockpit');
  rerender(<NeonCity path="/multiplayer" />);
  expect(city()).toHaveClass('house');
  await act(async () => { document.documentElement.dataset.mpStep = 'game'; });
  expect(city()).toHaveClass('room');
  delete document.documentElement.dataset.mpStep;
});
