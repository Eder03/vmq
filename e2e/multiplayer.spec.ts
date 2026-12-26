import { test, expect, type Browser, type Page } from '@playwright/test';
import { currentGame, otherGame, pickOption } from './helpers';

async function enter(browser: Browser, name: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto('/multiplayer');
  await page.getByLabel('Username').fill(name);
  await page.getByRole('button', { name: 'Confirm' }).click();
  return page;
}

test('multiplayer: two players, lobby, hit and points', async ({ browser }) => {
  const host = await enter(browser, 'Host');
  await host.getByLabel('Lobby name').fill('e2e-room');
  await host.getByLabel('Rounds').fill('1');
  await host.getByRole('button', { name: 'Create & join' }).click();
  await expect(host.getByRole('button', { name: 'Start game' })).toBeVisible();

  const guest = await enter(browser, 'Guest');
  await guest.getByRole('button', { name: 'Join', exact: true }).click();
  await expect(host.getByText('Guest', { exact: true })).toBeVisible();
  await expect(guest.getByText('Host', { exact: true })).toBeVisible();
  await expect(guest.getByRole('button', { name: 'Start game' })).toHaveCount(0);

  await host.getByRole('button', { name: 'Start game' }).click();
  const game = await currentGame(host, 'iframe[title="YouTube video player"]');
  await pickOption(host, otherGame(game).game);
  await pickOption(guest, game.game);
  await host.getByRole('combobox').click();
  await expect(host.getByRole('combobox')).toHaveValue('');
  await pickOption(host, game.game);
  await pickOption(guest, otherGame(game).game);

  // One round: after the timer the podium shows the server-side score
  await expect(host.getByText('Final result')).toBeVisible({ timeout: 40_000 });
  const hostStep = host.getByRole('listitem').filter({ hasText: 'Host' });
  await expect(hostStep.getByText('1 pts')).toBeVisible();
  await expect(guest.getByRole('listitem').filter({ hasText: 'Guest' }).getByText('0 pts')).toBeVisible();
});

test('the standard room centers play in the viewport and keeps chat clear of the players', async ({ browser }) => {
  const page = await enter(browser, 'ChatHost');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByLabel('Lobby name').fill('chat-placement');
  await page.getByRole('button', { name: 'Create & join' }).click();
  await expect(page.getByRole('button', { name: 'Start game' })).toBeVisible();

  const panel = page.locator('.vmq-card').filter({ has: page.getByRole('log') });
  const players = page.getByRole('region', { name: 'Players' });
  await expect(panel).toHaveCSS('position', 'fixed');
  const result = page.locator('.play-area [aria-live="polite"]');
  const centered = page.locator('[role="timer"], .play-area [cmdk-root], main .border:has(input[type="range"]), .mp-start button, main section[aria-label]');
  await expect(centered).toHaveCount(5);
  for (const [width, height] of [[1440, 900], [1024, 600], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    const offsets = await centered.evaluateAll(elements => elements.map(el => {
      const { left, width } = el.getBoundingClientRect();
      return Math.abs(left + width / 2 - document.documentElement.clientWidth / 2);
    }));
    expect(Math.max(...offsets)).toBeLessThan(1);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const lastSong = await result.evaluate(el => el.getBoundingClientRect());
    expect(lastSong.left).toBeCloseTo(32);
    const timer = await page.getByRole('timer').evaluate(el => el.getBoundingClientRect());
    expect(lastSong.top + lastSong.height / 2).toBeCloseTo(timer.top + timer.height / 2, 0);
    expect(lastSong.right).toBeLessThan(await players.evaluate(el => el.getBoundingClientRect().left));
    await expect.poll(() => panel.evaluate(el => el.getBoundingClientRect().bottom)).toBeCloseTo(height - 24);
    const rect = await panel.evaluate(el => el.getBoundingClientRect());
    expect(rect.right).toBeCloseTo(width - 32);
    expect(rect.left).toBeGreaterThan(await players.evaluate(el => el.getBoundingClientRect().right));
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(panel).toBeHidden();
  await expect(result).toHaveCSS('position', 'static');
  const trigger = page.getByRole('button', { name: 'Chat' });
  await expect.poll(() => trigger.evaluate(el => el.getBoundingClientRect().right)).toBeCloseTo(390 - 16);
  await trigger.click();
  await expect(page.getByRole('dialog').getByRole('log')).toBeVisible();
  await page.close();
});

test('Looting hides labels until hover and uses the configured inventory', async ({ browser }) => {
  const page = await enter(browser, 'Collector');
  await page.route('**/embed/*', route => route.fulfill({ body: 'mock' }));
  await page.getByLabel('Lobby name').fill('loot-test');
  await page.getByLabel('Game mode').selectOption('loot');
  await expect(page.getByLabel('Rounds')).toHaveCount(0);
  await page.getByLabel('Loot time').fill('60');
  await page.getByLabel('Inventory').fill('2');
  await page.getByRole('button', { name: 'Create & join' }).click();
  await page.getByRole('button', { name: 'Start game' }).click();
  await page.getByRole('button', { name: 'B2' }).click();
  const note = page.locator('.loot-item[data-crate=false]').first();
  await expect(note).toBeVisible();
  await page.mouse.move(0, 0);
  await expect(note.locator('span')).toBeHidden();
  await note.hover();
  await expect(note.locator('span')).toBeVisible();
  const title = await note.locator('span').innerText();
  await note.click();
  await page.mouse.move(0, 0);
  await expect(note.locator('span')).toBeHidden();
  await page.getByRole('button', { name: 'Collect', exact: true }).click();
  await expect(page.locator('.loot-bag li')).toContainText(title);
  await expect(page.locator('.loot-bag h2')).toContainText('1/2');
  await page.getByRole('button', { name: 'Ready', exact: true }).click();
  await expect(page.locator('iframe')).toHaveCount(1, { timeout: 15000 });
  await expect(page.getByText('1/1', { exact: true })).toBeVisible();
  await expect(page.getByText('Collected by')).toHaveCount(0);
  await expect(page.locator('.round-result').getByText('Collector', { exact: true })).toBeVisible({ timeout: 35000 });
  await expect(page.getByText('Final result')).toBeVisible({ timeout: 12000 });
  await page.close();
});

test('media distribution validates both totals and hides quotas for looting',async({browser})=>{
 const page=await enter(browser,'Planner');
 const create=page.getByRole('button',{name:'Create & join'});
 await expect(page.getByLabel('Game',{exact:true})).toBeChecked();
 await page.getByLabel('Anime',{exact:true}).check();
 await page.getByLabel('Distribution').first().selectOption('fixed');
 await page.getByLabel('Anime rounds').fill('5');
 await expect(create).toBeDisabled();
 await page.getByLabel('Game rounds').fill('15');
 await page.getByLabel('Distribution').last().selectOption('fixed');
 await page.getByLabel('Opening rounds').fill('4');
 await expect(create).toBeDisabled();
 await page.getByLabel('Opening rounds').fill('3');
 await expect(create).toBeEnabled();
 await page.getByLabel('Game mode').selectOption('loot');
 await expect(page.getByLabel('Distribution')).toHaveCount(0);
 await expect(page.getByLabel('Opening',{exact:true})).toBeChecked();
 await page.close();
});

test('retrying lobby creation sees a newly added movie without a restart', async ({ browser, request }) => {
  const api = 'http://localhost:5055';
  const catalog = await (await request.get(api + '/getAll')).json();
  const movies = catalog.filter((entry: { mediaType: string }) => entry.mediaType === 'movie');
  const available = movies.reduce((sum: number, entry: { songs: { link: string }[] }) =>
    sum + new Set(entry.songs.map(song => song.link).filter(Boolean)).size, 0);
  const page = await enter(browser, 'Host');
  await page.getByLabel('Lobby name').fill('catalog-refresh');
  await page.getByLabel('Game', { exact: true }).uncheck();
  await page.getByLabel('Movie', { exact: true }).check();
  await page.getByLabel('Rounds', { exact: true }).fill(String(available + 1));
  const create = page.getByRole('button', { name: 'Create & join' });
  await create.click();
  await expect(page.getByRole('alert')).toContainText('Total · ' + available);
  const added = await request.post(api + '/addMusic', {
    data: { game: 'New movie ' + Date.now(), mediaType: 'movie', songs: [{ name: 'Theme', songType: 'song', link: 'mockMovie01' }] },
  });
  expect(added.ok()).toBe(true);
  await create.click();
  await expect(page.getByRole('button', { name: 'Start game' })).toBeVisible();
  await page.close();
});

test('movie and series filters stay independent in looting',async({browser})=>{
 const page=await enter(browser,'Filters');
 for (const type of ['Movie','Series'])await page.getByLabel(type,{exact:true}).check();
 const movie=page.getByRole('group',{name:'Movie tracks'});
 const series=page.getByRole('group',{name:'Series tracks'});
 await movie.getByLabel('Song').uncheck();
 await series.getByLabel('OST').uncheck();
 await page.getByLabel('Game mode').selectOption('loot');
 await expect(movie.getByLabel('OST')).toBeChecked();
 await expect(series.getByLabel('Song')).toBeChecked();
 await movie.getByLabel('OST').uncheck();
 await expect(page.getByRole('button',{name:'Create & join'})).toBeDisabled();
 await page.close();
});
