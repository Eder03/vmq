import { expect, test } from '@playwright/test';

test('royale: join by code, move, replace a guess and see the same reveal', async ({ page, browser }) => {
  const guest = await browser.newPage({ viewport: { width: 390, height: 844 } });
  try {
    for (const p of [page, guest]) {
      await p.route('**/embed/**', (route) => route.fulfill({ body: 'Silent test player' }));
      await p.goto('/royale');
    }
    await page.getByLabel('Player name').fill('Alex');
    await page.getByRole('button', { name: 'Create room' }).click();
    const code = await page.locator('main strong').innerText();
    await guest.getByLabel('Player name').fill('Kim');
    await guest.getByLabel(/Room code/).fill(code);
    await guest.getByRole('button', { name: 'Join' }).click();
    await expect(page.getByText('Kim', { exact: true })).toBeVisible();
    await expect(guest.getByRole('button', { name: 'Start match' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Start match' }).click();
    const board = page.locator('svg[aria-label="Collect games"]');
    await expect(board).toBeVisible({ timeout: 35000 });
    const marker = board.getByText('You', { exact: true });
    const before = await marker.boundingBox();
    await page.keyboard.down('ArrowLeft');
    await expect.poll(async () => (await marker.boundingBox())?.x).toBeLessThan(before!.x - 10);
    await page.keyboard.up('ArrowLeft');
    await guest.locator('svg[aria-label="Collect games"]').click({ position: { x: 120, y: 80 } });
    const choices = page.locator('main button[aria-pressed]');
    await expect(choices.first()).toBeEnabled({ timeout: 26000 });
    await choices.first().click();
    await expect(choices.first()).toHaveAttribute('aria-pressed', 'true');
    await choices.nth(1).click();
    await expect(choices.nth(1)).toHaveAttribute('aria-pressed', 'true');
    const chosen = (await choices.nth(1).innerText()).split(' · ').slice(1).join(' · ').trim();
    await expect(guest.getByText('Round result', { exact: true })).toBeVisible({ timeout: 17000 });
    await expect(guest.getByRole('listitem').filter({ hasText: 'Alex' })).toContainText(chosen);
    await expect(page.getByRole('listitem').filter({ hasText: 'Alex' })).toContainText(chosen);
  } finally {
    await guest.close();
  }
});
