import { test, expect } from '@playwright/test';
import { readCache } from './seed';

const API = 'http://localhost:5055';

test('add game writes an unapproved game to the test DB', async ({ page, request }) => {
  await page.goto('/addgame');
  await page.getByRole('button', { name: 'Add a new game instead' }).click();
  await page.getByPlaceholder('Game e.g. Mario Kart 8').fill('E2E Test Game');
  await page.getByPlaceholder('Gameseries e.g. Mario Kart').fill('E2E Series');
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByPlaceholder('Songname e.g. Main Theme').fill('E2E Theme');
  await page.getByPlaceholder('YouTube URL e.g. https://youtu.be/UC_U0l2E-Rs').fill('https://youtu.be/dQw4w9WgXcQ');
  await page.getByRole('button', { name: 'Submit' }).click();
  await expect(page.getByText('Song successfully added!')).toBeVisible();

  const games = await (await request.get(`${API}/getAll`)).json();
  const added = games.find((g: { game: string }) => g.game === 'E2E Test Game');
  expect(added).toMatchObject({ series: 'E2E Series', approved: false, songs: [{ name: 'E2E Theme', link: 'dQw4w9WgXcQ' }] });
});

test('add song appends a song to an existing game', async ({ page, request }) => {
  const game = readCache()[0].game;
  await page.goto('/addsong');
  await page.getByRole('combobox').fill(game);
  await page.getByRole('option', { name: game, exact: true }).first().click();
  await page.getByPlaceholder('Songname e.g. Main Theme').fill('E2E Added Song');
  await page.getByPlaceholder('YouTube URL e.g. https://youtu.be/UC_U0l2E-Rs').fill('https://youtu.be/dQw4w9WgXcQ');
  await page.getByRole('button', { name: 'Submit' }).click();
  await expect(page.getByText('Song successfully added!')).toBeVisible();

  const games = await (await request.get(`${API}/getAll`)).json();
  const updated = games.find((g: { game: string }) => g.game === game);
  expect(updated.songs.map((s: { name: string }) => s.name)).toContain('E2E Added Song');
});
