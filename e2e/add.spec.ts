import { test, expect } from '@playwright/test';
import { readCache } from './seed';

const API = 'http://localhost:5055';

test('add game writes an unapproved game to the test DB', async ({ page, request }) => {
  await page.goto('/addgame');
  await page.getByRole('button', { name: 'Game', exact: true }).click();
  await page.getByPlaceholder('Game e.g. Mario Kart 8').fill('E2E Test Game');
  await page.getByPlaceholder('Gameseries e.g. Mario Kart').fill('E2E Series');
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByPlaceholder('Songname e.g. Main Theme').fill('E2E Theme');
  await page
    .getByPlaceholder('YouTube URL e.g. https://youtu.be/UC_U0l2E-Rs')
    .fill('https://youtu.be/dQw4w9WgXcQ');
  await page.getByRole('button', { name: 'Submit' }).click();
  await expect(page.getByText('Song successfully added!')).toBeVisible();

  const games = await (await request.get(`${API}/getAll`)).json();
  const added = games.find((g: { game: string }) => g.game === 'E2E Test Game');
  expect(added).toMatchObject({
    series: 'E2E Series',
    approved: false,
    songs: [{ name: 'E2E Theme', link: 'dQw4w9WgXcQ' }],
  });
});

test('add song appends a song to an existing game', async ({ page, request }) => {
  const game = readCache()[0].game;
  await page.goto('/addsong');
  await page.getByRole('button', { name: 'Game', exact: true }).click();
  await page.getByRole('combobox').fill(game);
  await page.getByRole('option', { name: game, exact: true }).first().click();
  await page.getByPlaceholder('Songname e.g. Main Theme').fill('E2E Added Song');
  await page
    .getByPlaceholder('YouTube URL e.g. https://youtu.be/UC_U0l2E-Rs')
    .fill('https://youtu.be/dQw4w9WgXcQ');
  await page.getByRole('button', { name: 'Submit' }).click();
  await expect(page.getByText('Song successfully added!')).toBeVisible();

  const games = await (await request.get(`${API}/getAll`)).json();
  const updated = games.find((g: { game: string }) => g.game === game);
  expect(updated.songs.map((s: { name: string }) => s.name)).toContain('E2E Added Song');
});

test('KH2 keeps selected platforms and genres highlighted after the pointer leaves', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('accent', 'kh2'));
  await page.goto('/addgame');
  await page.getByRole('button', { name: 'Game', exact: true }).click();
  for (const name of ['Platforms', 'Genres']) {
    const chip = page.getByRole('group', { name }).getByRole('button').first();
    const background = () => chip.evaluate((el) => getComputedStyle(el).backgroundImage);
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
  await page.getByRole('button', { name: 'Game', exact: true }).click();
  const audio = page.locator('audio[src="/themes/kh2/kh_select_cut.mp3"]');
  await audio.evaluate((el) => {
    (el as HTMLAudioElement).play = async () => {
      el.setAttribute('data-played', 'yes');
    };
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

test('anime creation and alias search preserve opening metadata', async ({ page, request }) => {
  await page.goto('/addgame');
  await page.getByRole('button', { name: 'Anime', exact: true }).click();
  await expect(page.getByLabel('Manga author')).toBeVisible();
  await page.getByLabel('Title', { exact: true }).fill('Test Anime');
  await page.getByLabel('Alternative titles').fill('Hidden Alias');
  await expect(page.getByText('Platforms', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByLabel('Season').fill('2');
  await page.getByLabel('Songname').fill('Theme');
  await page.getByLabel('YouTube URL').fill('https://youtu.be/fakeAnime01');
  await page.getByRole('button', { name: 'Submit' }).click();
  await expect(page.getByText('Song successfully added!')).toBeVisible();
  await page.getByRole('combobox').fill('Hidden Alias');
  await page.getByRole('option', { name: 'Test Anime', exact: true }).click();
  await expect(page.getByText('Theme', { exact: false }).first()).toBeVisible();
  const titles = await (await request.get(API + '/getGames')).json();
  const title = titles.find((g: { game: string }) => g.game === 'Test Anime');
  expect(title).not.toHaveProperty('songs');
  const detail = await (await request.get(API + '/titles/' + title._id)).json();
  expect(detail).toMatchObject({ mediaType: 'anime', songs: [{ songType: 'opening', season: 2 }] });
});

test('movie credits and duplicate protection across simultaneous submissions', async ({ page, request }) => {
  const game = 'Parallel ' + Date.now();
  const data = { game, mediaType: 'movie', songs: [{ name: 'One', link: 'mockMovie02', songType: 'ost' }] };
  const responses = await Promise.all([
    request.post(API + '/addMusic', { data }),
    request.post(API + '/addMusic', { data }),
  ]);
  expect(responses.map((r) => r.status()).sort()).toEqual([200, 409]);
  await page.goto('/addgame');
  await page.getByRole('button', { name: 'Movie', exact: true }).click();
  await page.getByLabel('Title', { exact: true }).fill(game.toUpperCase());
  await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled();
  await page.getByRole('button', { name: game + ' Add song' }).click();
  const kind = page.getByLabel('Song type');
  await expect(kind).toHaveValue('');
  await kind.selectOption('song');
  await expect(page.getByLabel('Artists')).toBeVisible();
  await expect(page.getByLabel('Composers')).toHaveCount(0);
  await kind.selectOption('ost');
  await expect(page.getByLabel('Artists')).toHaveCount(0);
  await expect(page.getByLabel('Composers')).toBeVisible();
  await expect(page.getByLabel('Director')).toHaveCount(0);
});

for (const medium of ['Movie', 'Series']) {
  test(`${medium} keeps its director when the first track is an OST`, async ({ page, request }) => {
    const title = medium + Date.now();
    await page.goto('/addgame');
    await page.getByRole('button', { name: medium, exact: true }).click();
    await page.getByLabel('Title', { exact: true }).fill(title);
    await page.getByLabel('Director').fill('Test Director');
    await page.getByRole('button', { name: 'Next' }).click();
    await page.getByLabel('Song type').selectOption('song');
    await expect(page.getByLabel('Director')).toHaveCount(0);
    await page.getByLabel('Song type').selectOption('ost');
    await expect(page.getByLabel('Director')).toHaveCount(0);
    await page.getByLabel('Songname').fill('Theme');
    await page.getByLabel('YouTube URL').fill('https://youtu.be/fakeMovie01');
    await page.getByRole('button', { name: 'Submit' }).click();
    await expect(page.getByText('Song successfully added!')).toBeVisible();
    const titles = await (await request.get(API + '/getGames')).json();
    const entry = titles.find((g: { game: string }) => g.game === title);
    expect(await (await request.get(API + '/titles/' + entry._id)).json()).toMatchObject({
      director: 'Test Director',
    });
  });
}
