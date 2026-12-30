import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import Multiplayer from './Multiplayer';

vi.mock('axios', () => ({ default: { get: async () => ({ data: [] }) } }));
vi.mock('socket.io-client', () => ({
  io: () => {
    let created: (() => void) | undefined;
    return {
      id: 'one',
      on(event: string, handler: (data?: unknown) => void) {
        if (event === 'lobbyCreated') created = handler;
        if (event === 'connect') handler();
        if (event === 'updateClients')
          handler([{ id: 'one', username: 'Jules', skin: '/skins/1.png', points: 2 }]);
      },
      emit(event: string) {
        if (event === 'createLobby') created?.();
      },
      disconnect: vi.fn(),
    };
  },
}));

Element.prototype.scrollTo ??= vi.fn();

it.each([
  ['signalis', '.signal-room'],
  ['cats', '.cats-cockpit'],
])('keeps match controls in the %s room', async (accent, selector) => {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <Routes>
        <Route element={<Outlet context={accent} />}>
          <Route index element={<Multiplayer />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
  await user.type(screen.getByLabelText('Username'), 'Jules');
  await user.click(screen.getByRole('button', { name: 'Confirm' }));
  expect(document.querySelector(selector)).toBeNull();
  await user.type(screen.getByLabelText('Lobby name'), 'Penrose');
  await user.click(screen.getByRole('button', { name: 'Create & join' }));
  expect(document.querySelector(selector)).toBeVisible();
  if (accent === 'signalis') expect(screen.getByText('Status')).toBeVisible();
  expect(screen.getByText('Penrose')).toBeVisible();
  expect(screen.getByRole('region', { name: 'Players' })).toHaveTextContent('Jules');
  expect(screen.getByRole('button', { name: 'Start game' })).toBeVisible();
  expect(screen.getByRole('slider', { name: 'Volume' })).toBeEnabled();
  if (accent === 'cats') {
    expect(document.querySelector(selector)).toContainElement(screen.getByRole('slider'));
    expect(screen.queryByRole('log')).toBeNull();
    const chat = screen.getByRole('button', { name: 'Chat' });
    expect(chat).toHaveAttribute('aria-expanded', 'false');
    await user.click(chat);
    expect(chat).toHaveAttribute('aria-expanded', 'true');
  }
  expect(screen.getByRole('log', { name: 'Chat' })).toBeInTheDocument();
});
