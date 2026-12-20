import { expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PlayArea from './PlayArea';

it('allows replacement guesses and reveals the same non-interactive player', async () => {
  const onGuess = vi.fn();
  const props = { total: 20, options: ['Halo', 'Mario'], result: null, video: '/embed/test', onGuess, inlineReveal: true };
  const { rerender } = render(<PlayArea {...props} remaining={10} locked={false} reveal={false} />);
  const player = screen.getByTitle('YouTube video player');
  const stage = screen.getByRole('timer').parentElement;
  expect(player.parentElement).toBe(stage);
  expect(stage).toHaveClass('h-44');
  const box = screen.getByRole('combobox');
  await userEvent.type(box, 'halo{Enter}');
  expect(screen.queryByRole('listbox')).toBeNull();
  await userEvent.click(box);
  expect(box).toHaveValue('');
  expect(screen.getByText(/Halo/)).toBeInTheDocument();
  await userEvent.type(box, 'mario{Enter}');
  expect(onGuess.mock.calls).toEqual([['Halo'], ['Mario']]);
  rerender(<PlayArea {...props} remaining={0} locked reveal />);
  expect(box).toBeDisabled();
  expect(screen.getByTitle('YouTube video player')).toBe(player);
  expect(player.parentElement).toBe(stage);
  expect(player).toHaveClass('pointer-events-none', 'aspect-video');
  expect(player).toHaveAttribute('tabindex', '-1');
  expect(screen.queryByRole('button')).toBeNull();
});
