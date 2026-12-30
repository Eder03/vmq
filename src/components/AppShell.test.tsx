import { expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import AppShell from './AppShell';
import { getAccent } from '../lib/accent';

it('persists the night theme and restores the previous light mode when switching colors', async () => {
  localStorage.setItem('theme', 'light');
  const user = userEvent.setup();
  render(<MemoryRouter><AppShell /></MemoryRouter>);
  await user.click(screen.getByRole('button', { name: 'Settings' }));
  await user.click(screen.getByRole('radio', { name: 'Genshin Impact' }));
  expect(getAccent()).toBe('genshin');
  expect(document.documentElement.dataset.accent).toBe('genshin');
  expect(document.querySelector('.night-sky')).toBeInTheDocument();
  await user.click(screen.getByRole('radio', { name: 'Purple' }));
  expect(document.querySelector('.night-sky')).toBeNull();
  expect(getAccent()).toBe('purple');
  expect(localStorage.getItem('theme')).toBe('light');
});

it('switches from Kingdom Hearts 2 to Genshin without mixing their artwork', async () => {
  const user = userEvent.setup();
  render(<MemoryRouter><AppShell /></MemoryRouter>);
  await user.click(screen.getByRole('button', { name: 'Settings' }));
  await user.click(screen.getByRole('radio', { name: 'Kingdom Hearts 2' }));
  expect(getAccent()).toBe('kh2');
  expect(document.querySelector('header button:disabled img')).toHaveAttribute('src', '/themes/kh2/icon.jpeg');
  expect(document.querySelector('.night-sky')).toBeNull();
  await user.click(screen.getByRole('radio', { name: 'Genshin Impact' }));
  expect(document.querySelector('.kh-sky')).toBeNull();
  expect(document.querySelector('.paimon')).toBeInTheDocument();
  expect(document.querySelector('header button:disabled img')).toHaveAttribute('src', '/themes/genshin/portrait.webp');
});

it.each(['/', '/singleplayer', '/multiplayer'])('shows the home landscape without the extra Sora on %s', path => {
  localStorage.setItem('accent', 'kh2');
  render(<MemoryRouter initialEntries={[path]}><AppShell /></MemoryRouter>);
  expect(document.querySelector('.kh-sky')).toHaveClass('twilight');
  expect(document.querySelector('.kh-sky img')).toBeNull();
});

it.each(['/addgame', '/addsong'])('uses the town panorama on %s', path => {
  localStorage.setItem('accent', 'kh2');
  render(<MemoryRouter initialEntries={[path]}><AppShell /></MemoryRouter>);
  expect(document.querySelector('.kh-sky')).toHaveClass('town');
});

it('keeps the VMQ wordmark static when an accent color is available', () => {
  localStorage.setItem('accent', 'blue');
  document.documentElement.style.setProperty('--color-accent', '#4488ff');
  try {
    render(<MemoryRouter><AppShell /></MemoryRouter>);
    expect(document.querySelector('header a')).toHaveTextContent('VMQ');
    expect(document.querySelector('header canvas')).toBeNull();
  } finally {
    document.documentElement.style.removeProperty('--color-accent');
  }
});

it.each([
  ['/', 'crossing'],
  ['/singleplayer', 'quiz'],
  ['/multiplayer', 'multiplayer'],
  ['/addgame', 'tokyo'],
  ['/addsong/', 'tokyo'],
])('uses the Persona 5 Royal scene for %s', (path, scene) => {
  localStorage.setItem('accent', 'persona');
  render(<MemoryRouter initialEntries={[path]}><AppShell /></MemoryRouter>);
  expect(document.querySelector('.persona-scene')).toHaveClass(scene);
  expect(document.querySelector('header button:disabled img')).toHaveAttribute('src', '/themes/persona/futaba.webp');
});

it.each([
  ['/', 'transmission'],
  ['/singleplayer', 'unit'],
  ['/multiplayer', 'unit'],
  ['/addgame', 'gate'],
  ['/addsong/', 'gate'],
])('restores SIGNALIS artwork for %s', (path, scene) => {
  localStorage.setItem('accent', 'signalis');
  render(<MemoryRouter initialEntries={[path]}><AppShell /></MemoryRouter>);
  expect(document.querySelector('.signal-scene')).toHaveClass(scene);
  expect(document.querySelector('header button:disabled img')).toHaveAttribute('src', '/themes/signalis/portrait.webp');
  expect(document.querySelector('.persona-scene')).toBeNull();
});

it('switches to Full of Cats and restores the normal header when leaving it', async () => {
  const user = userEvent.setup();
  render(<MemoryRouter><AppShell /></MemoryRouter>);
  await user.click(screen.getByRole('button', { name: 'Settings' }));
  await user.click(screen.getByRole('radio', { name: 'Full of Cats' }));
  expect(getAccent()).toBe('cats');
  expect(document.querySelector('header button:disabled img')).toHaveAttribute('src', '/themes/cats/pilot.jpg');
  await user.click(screen.getByRole('radio', { name: 'Blue' }));
  expect(document.querySelector('.cats-scene')).toBeNull();
});
