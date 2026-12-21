import { fireEvent, render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { NeonCity } from './NeonCity';

it('picks the scene from the route', () => {
  const { container, rerender } = render(<NeonCity path="/" />);
  const city = () => container.querySelector('.neon-city')!;
  expect(city()).toHaveClass('street');
  rerender(<NeonCity path="/addSong/" />);
  expect(city()).toHaveClass('street');
  rerender(<NeonCity path="/singleplayer" />);
  expect(city()).toHaveClass('cockpit');
  rerender(<NeonCity path="/multiplayer" />);
  expect(city()).toHaveClass('mp');
});

it('shows the name of a clicked map pin on the holo screen', () => {
  const { container } = render(<NeonCity path="/" />);
  const pin = container.querySelector('[data-pin="Arasaka Tower"]')!;
  fireEvent.click(pin);
  expect(container.querySelector('.holo-label')).toHaveTextContent('Arasaka Tower');
});
