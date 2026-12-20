import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import GuessBox from './GuessBox';

const games = ['Super Mario Galaxy', 'The Legend of Zelda: Ocarina of Time', 'Mario Kart 8', 'Halo 3'];

function Harness({ onSubmit }: { onSubmit: (g: string) => void }) {
  const [locked, setLocked] = useState(false);
  return <GuessBox options={games} locked={locked} onSubmit={(g) => { onSubmit(g); setLocked(true); }} />;
}

describe('GuessBox', () => {
  it('Enter submits the first fuzzy match, then locks', async () => {
    const onSubmit = vi.fn();
    render(<Harness onSubmit={onSubmit} />);
    await userEvent.type(screen.getByRole('combobox'), 'ocarnia{Enter}'); // typo on purpose
    expect(onSubmit).toHaveBeenCalledWith('The Legend of Zelda: Ocarina of Time');
    expect(screen.getByRole('combobox')).toBeDisabled();
  });

  it('arrow down picks the next match', async () => {
    const onSubmit = vi.fn();
    render(<Harness onSubmit={onSubmit} />);
    await userEvent.type(screen.getByRole('combobox'), 'mario{ArrowDown}{Enter}');
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(['Super Mario Galaxy', 'Mario Kart 8']).toContain(onSubmit.mock.calls[0][0]);
  });

  it('unlocking for the next round empties the box', async () => {
    const { rerender } = render(<GuessBox options={games} locked={false} onSubmit={vi.fn()} />);
    await userEvent.type(screen.getByRole('combobox'), 'halo{Enter}');
    rerender(<GuessBox options={games} locked onSubmit={vi.fn()} />);
    rerender(<GuessBox options={games} locked={false} onSubmit={vi.fn()} />);
    expect(screen.getByRole('combobox')).toHaveValue('');
  });

  it('Esc clears the input', async () => {
    render(<Harness onSubmit={vi.fn()} />);
    const box = screen.getByRole('combobox');
    await userEvent.type(box, 'halo{Escape}');
    expect(box).toHaveValue('');
  });
});
