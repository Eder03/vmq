import { test, expect } from '@playwright/test';
import { currentGame, pickOption } from './helpers';

const FRAME = 'iframe[title="YouTube video player"]';

test('singleplayer: correct guess scores a point after the round', async ({ page }) => {
  await page.goto('/singleplayer');
  const game = await currentGame(page, FRAME);
  await pickOption(page, game.game);
  await expect(page.getByText('Correct!')).toBeVisible({ timeout: 40_000 });
  await expect(page.getByText('Points', { exact: true }).locator('..')).toContainText('1');
  await expect(page.getByText('Last song')).toBeVisible();
});

test('singleplayer: guess by keyboard', async ({ page }) => {
  await page.goto('/singleplayer');
  const game = await currentGame(page, FRAME);
  const box = page.getByRole('combobox');
  await box.fill(game.game);
  // exact name is the first match: down and back up, then Enter
  await box.press('ArrowDown');
  await box.press('ArrowUp');
  await box.press('Enter');
  await expect(box).toBeDisabled();
  await expect(page.getByText('Correct!')).toBeVisible({ timeout: 40_000 });
});
