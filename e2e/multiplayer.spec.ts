import { test, expect, type Browser, type Page } from '@playwright/test';
import { currentGame, otherGame, pickOption } from './helpers';

async function enter(browser: Browser, name: string): Promise<Page> {
  const page = await (await browser.newContext()).newPage();
  await page.goto('/multiplayer');
  await page.getByPlaceholder('Benutzername').fill(name);
  await page.getByRole('button', { name: 'Bestätigen' }).click();
  return page;
}

test('multiplayer: two players, lobby, hit and points', async ({ browser }) => {
  const host = await enter(browser, 'Host');
  await host.getByPlaceholder('Cool Room').fill('e2e-room');
  await host.getByRole('spinbutton').fill('1');
  await host.getByRole('button', { name: 'Erstellen & Beitreten' }).click();
  await expect(host.getByRole('button', { name: 'Start Game' })).toBeVisible();

  const guest = await enter(browser, 'Guest');
  await guest.getByRole('button', { name: 'Beitreten', exact: true }).click();
  await expect(host.getByText('Guest', { exact: true })).toBeVisible();
  await expect(guest.getByText('Host', { exact: true })).toBeVisible();
  await expect(guest.getByRole('button', { name: 'Start Game' })).toHaveCount(0);

  await host.getByRole('button', { name: 'Start Game' }).click();
  const game = await currentGame(host, '#youtube-video');
  await pickOption(host, game.game);
  await pickOption(guest, otherGame(game).game);

  // One round: after the timer the podium shows the server-side score
  await expect(host.getByText('Endergebnis')).toBeVisible({ timeout: 40_000 });
  const hostStep = host.locator('.podium-step', { hasText: 'Host' });
  await expect(hostStep.getByText('1 Pkt.')).toBeVisible();
  await expect(guest.locator('.podium-step', { hasText: 'Guest' }).getByText('0 Pkt.')).toBeVisible();
});
