import { test, expect } from '@playwright/test';
import { readCache } from './seed';

const API = 'http://localhost:5055';

test('add game writes an unapproved game to the test DB', async ({ page, request }) => {
  await page.goto('/addgame');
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

test('KH2 keeps selected platforms and genres highlighted after the pointer leaves', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('accent', 'kh2'));
  await page.goto('/addgame');
  for (const name of ['Platforms', 'Genres']) {
    const chip = page.getByRole('group', { name }).getByRole('button').first();
    const background = () => chip.evaluate(el => getComputedStyle(el).backgroundImage);
    const initial = await background();
    await chip.click();
    await page.mouse.move(0, 0);
    await expect(chip).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(background).not.toBe(initial);
    await chip.click();
    await page.mouse.move(0, 0);
    await expect(chip).toHaveAttribute('aria-pressed', 'false');
    await expect.poll(background).toBe(initial);
  }
});

test('KH2 keeps platform and genre toggles silent while other buttons play', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('accent', 'kh2'));
  await page.goto('/addgame');
  const audio = page.locator('audio[src="/themes/kh2/kh_select_cut.mp3"]');
  await audio.evaluate(el => {
    (el as HTMLAudioElement).play = async () => { el.setAttribute('data-played', 'yes'); };
  });
  for (const name of ['Platforms', 'Genres']) {
    const chip = page.getByRole('group', { name }).getByRole('button').first();
    await chip.click();
    await chip.click();
  }
  expect(await audio.getAttribute('data-played')).toBeNull();
  await page.getByRole('button', { name: 'Settings' }).click();
  await expect(audio).toHaveAttribute('data-played', 'yes');
});
