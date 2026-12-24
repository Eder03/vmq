import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { ShibuyaExtras } from './ShibuyaExtras';

it('deals a different challenge and returns focus to the letter on Escape', async () => {
  const user = userEvent.setup();
  render(<ShibuyaExtras />);
  const letter = screen.getByRole('button', { name: 'Draw a challenge' });
  await user.click(letter);
  const challenge = screen.getByRole('dialog').querySelector('p')!;
  const first = challenge.textContent;
  await user.click(screen.getByRole('button', { name: 'Draw again' }));
  expect(challenge.textContent).not.toBe(first);
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(letter).toHaveFocus();
});

it('cycles through two visual remixes and back to the original crossing', () => {
  const { container } = render(<ShibuyaExtras />);
  const record = screen.getByRole('button', { name: 'Remix the lights' });
  for (const mix of ['ice', 'gold', 'red']) {
    fireEvent.click(record);
    expect(container.firstChild).toHaveAttribute('data-mix', mix);
  }
});

it('rewards three quick espresso clicks and resets after a pause', () => {
  vi.useFakeTimers();
  try {
    render(<ShibuyaExtras />);
    const cup = screen.getByRole('button', { name: 'Espresso combo' });
    fireEvent.click(cup);
    fireEvent.click(cup);
    fireEvent.click(cup);
    expect(screen.getByText('Overdrive!')).toBeVisible();
    act(() => vi.advanceTimersByTime(2500));
    expect(screen.queryByText('Overdrive!')).toBeNull();
    fireEvent.click(cup);
    expect(screen.getByText('Espresso!')).toBeVisible();
  } finally {
    vi.useRealTimers();
  }
});
