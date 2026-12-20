import { test, expect } from '@playwright/test';
import { currentGame, pickOption } from './helpers';

test('singleplayer: correct guess scores a point after the round', async ({ page }) => {
  await page.goto('/singleplayer');
  const game = await currentGame(page, 'iframe[title="YouTube video player"]');
  await pickOption(page, game.game);
  await expect(page.getByText('You got 1 points')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText('Last game info')).toBeVisible();
});
