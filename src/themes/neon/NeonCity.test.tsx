import { act, fireEvent, render, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { NeonCity } from './NeonCity';

const createCity = vi.hoisted(() => vi.fn());
vi.mock('./city/engine', () => ({ createCity }));
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); createCity.mockReset(); });

it('shows phones one picture only', () => {
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('coarse') }));
  const { container } = render(<NeonCity path="/" />);
  expect(container.querySelector('.neon-city')).toBeEmptyDOMElement();
});

it('shows 3D first; the Mixue sign leads to the pictures and back', async () => {
  HTMLImageElement.prototype.decode = async () => {};
  createCity.mockReturnValue({ setScene: vi.fn(), dispose: vi.fn() });
  const { container } = render(<NeonCity path="/" />);
  await waitFor(() => expect(createCity).toHaveBeenCalledTimes(1));
  expect(container.querySelector('.np')).toBeNull();
  expect(createCity.mock.calls[0][2].onSlow).toBeDefined();
  act(() => createCity.mock.calls[0][2].onExit());
  expect(container.querySelector('.np')).not.toBeNull();
  fireEvent.click(container.querySelector('.np-mixue')!);
  await waitFor(() => expect(createCity).toHaveBeenCalledTimes(2), { timeout: 2000 });
  expect(container.querySelector('.np')).toBeNull();
  expect(createCity.mock.calls[1][2].onSlow).toBeUndefined(); // chosen on purpose: no automatic way out
});

it('falls back to the pictures when the 3D city cannot start', async () => {
  HTMLImageElement.prototype.decode = async () => {};
  createCity.mockReturnValue(null);
  const { container } = render(<NeonCity path="/" />);
  await waitFor(() => expect(container.querySelector('.np')).not.toBeNull());
});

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
