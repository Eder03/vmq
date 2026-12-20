import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import AddFlow from './AddFlow';

vi.mock('axios', () => ({ default: { get: () => Promise.resolve({ data: [] }) } }));

it('keeps the decorative records exclusive to the song page', async () => {
  const view = render(<AddFlow mode="song" />);
  expect(await screen.findByRole('heading', { name: 'Add a song to a game' })).toBeVisible();
  expect(view.container.querySelectorAll('[aria-hidden="true"] img')).toHaveLength(2);
  view.rerender(<AddFlow mode="game" />);
  expect(view.container.querySelectorAll('[aria-hidden="true"] img')).toHaveLength(0);
});
