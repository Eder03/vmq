// Design review: screenshots of every screen at 360 px and desktop, plus a horizontal-overflow check.
// Opt-in: `SHOTS=1 npx playwright test e2e/screens.spec.ts`, images land in test-results/screens/.
import { test, expect } from '@playwright/test';

const OUT = 'test-results/screens';
test.skip(!process.env.SHOTS, 'set SHOTS=1 to take design screenshots');

for (const [name, w] of [['mobile', 360], ['desktop', 1280]] as const) {
  test(`shots ${name}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 800 });
    const shot = async (n: string) => {
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(overflow, `${name}/${n} scrolls horizontally`).toBe(false);
      await page.screenshot({ path: `${OUT}/${name}-${n}.png`, fullPage: true });
    };
    await page.goto('/'); await page.waitForTimeout(800); await shot('home');
    await page.goto('/singleplayer'); await page.waitForTimeout(3000); await shot('solo');
    await page.goto('/addgame'); await page.waitForTimeout(1500); await shot('add');
    await page.goto('/multiplayer'); await page.waitForTimeout(2500); await shot('mp-profile');
    await page.getByRole('textbox').last().fill('Host');
    await page.getByRole('button', { name: /confirm/i }).click();
    await page.waitForTimeout(1000); await shot('mp-lobby');
    await page.getByRole('textbox').first().fill('shots');
    await page.getByRole('spinbutton').fill('1');
    await page.getByRole('button', { name: /create/i }).click();
    await expect(page.getByRole('button', { name: /start/i })).toBeVisible();
    await shot('mp-room');
    await page.getByRole('button', { name: /start/i }).click();
    await page.waitForTimeout(4000); await shot('mp-game');
  });
}

test('shots light', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'light'));
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const [n, url] of [['home', '/'], ['solo', '/singleplayer'], ['add', '/addsong']] as const) {
    await page.goto(url); await page.waitForTimeout(2000);
    await page.screenshot({ path: `${OUT}/light-${n}.png`, fullPage: true });
  }
});

test('shots reveal', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/singleplayer');
  // round (song start or 6 s fallback + 20 s), then the video replaces the countdown
  await expect(page.getByRole('button', { name: 'Play video' })).toBeVisible({ timeout: 40_000 });
  await page.screenshot({ path: `${OUT}/desktop-reveal.png`, fullPage: true });
});
