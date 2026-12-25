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

test('the standard room keeps chat at the bottom right and clear of the players', async ({ browser }) => {
  const page = await enter(browser, 'ChatHost');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByLabel('Lobby name').fill('chat-placement');
  await page.getByRole('button', { name: 'Create & join' }).click();
  await expect(page.getByRole('button', { name: 'Start game' })).toBeVisible();

  const panel = page.locator('.vmq-card').filter({ has: page.getByRole('log') });
  const players = page.getByRole('region', { name: 'Players' });
  await expect(panel).toHaveCSS('position', 'fixed');
  for (const height of [900, 600]) {
    await page.setViewportSize({ width: 1440, height });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect.poll(() => panel.evaluate(el => el.getBoundingClientRect().bottom)).toBeCloseTo(height - 24);
    const rect = await panel.evaluate(el => el.getBoundingClientRect());
    expect(rect.right).toBeCloseTo(1440 - 32);
    expect(rect.left).toBeGreaterThan(await players.evaluate(el => el.getBoundingClientRect().right));
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(panel).toBeHidden();
  const trigger = page.getByRole('button', { name: 'Chat' });
  await expect.poll(() => trigger.evaluate(el => el.getBoundingClientRect().right)).toBeCloseTo(390 - 16);
  await trigger.click();
  await expect(page.getByRole('dialog').getByRole('log')).toBeVisible();
  await page.close();
});
