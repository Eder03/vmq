import { test, expect } from '@playwright/test';

test('home page loads with both game modes', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Play', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Multiplayer' })).toBeVisible();
});

test('KH2 button sound follows navigation, dialog clicks and the saved preference', async ({ page }) => {
  await page.goto('/');
  const settings = page.getByRole('button', { name: 'Settings' });
  const sound = page.getByRole('switch', { name: 'Button-Sound' });
  await settings.click();
  await page.getByText('Kingdom Hearts 2').click();
  await expect(sound).toBeChecked();
  const audio = page.locator('audio[src="/themes/kh2/kh_select_cut.mp3"]');
  await audio.evaluate(el => el.addEventListener('playing', () => {
    el.setAttribute('data-played', 'yes');
  }));
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(audio).toHaveAttribute('data-played', 'yes');
  await audio.evaluate(el => {
    (el as HTMLAudioElement).pause();
    el.removeAttribute('data-played');
  });
  await page.locator('a[href="/addgame"]').click();
  await expect(audio).toHaveAttribute('data-played', 'yes');
  await settings.click();
  await sound.click();
  await page.reload();
  await settings.click();
  await expect(sound).not.toBeChecked();
  await expect(audio).toHaveCount(0);
  await sound.click();
  await page.getByText('Blue', { exact: true }).click();
  await expect(audio).toHaveCount(0);
  await expect(sound).toHaveCount(0);
});

test('Mondstadt responds to clicks and restores the illustrated theme on request', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('accent', 'genshin'));
  await page.goto('/');
  const scene = page.locator('.mondstadt canvas');
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(scene).toBeVisible({ timeout: 15000 });
  await page.getByRole('button', { name: 'Spin the windmills' }).first().click();
  await page.getByRole('button', { name: 'Wave to Paimon' }).click();
  await expect(page.locator('.mond-burst')).toBeVisible();
  const lamp = page.getByRole('button', { name: 'Light the city' });
  await lamp.click();
  await expect(lamp).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('switch', { name: '3D Mondstadt' }).click();
  await expect(scene).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.paimon')).toBeVisible();
  await expect(scene).toHaveCount(0);
});

test('reduced motion keeps the Genshin illustrations without a WebGL scene', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => localStorage.setItem('accent', 'genshin'));
  await page.goto('/');
  await expect(page.locator('.paimon')).toBeVisible();
  await expect(page.locator('.mondstadt')).toHaveCount(0);
});
