import { test, expect } from '@playwright/test';

test('home page loads with both game modes', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Multiplayer' })).toBeVisible();
});
