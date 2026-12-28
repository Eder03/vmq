import { test, expect } from '@playwright/test';
test('daily profile, saved stages and final table', async ({ page }) => {
  await page.route('**/skins.json', (r) => r.fulfill({ json: [{ url: '/skins/1.png', name: 'Scout' }] }));
  await page.addInitScript(`window.YT={Player:class {
 constructor(node,{events}){this.events=events;this.node=node;setTimeout(()=>events.onReady({target:this}),10)}
 getIframe(){return this.node}
 destroy(){}
 setVolume(){}
 loadVideoById(opts){window.clip=opts;this.events.onStateChange({target:this,data:1})}
 pauseVideo(){window.paused=true}
 }}`);
  await page.route('**/embed/**', (r) => r.fulfill({ body: 'mock video' }));
  await page.goto('/');
  await page.getByRole('link', { name: 'VMQdle' }).click();
  await page.getByRole('button', { name: /Scout/ }).click();
  await page.getByRole('textbox').fill('Test Daily');
  await page.getByRole('button', { name: 'Confirm', exact: true }).click();
  const step = page.locator('[aria-current=step]');
  await expect(step).toHaveText('0.1 s');
  await page.getByRole('button', { name: 'Listen' }).click();
  await page.waitForFunction('window.paused');
  expect(await page.evaluate('window.clip')).toMatchObject({ startSeconds: 10, endSeconds: 10.1 });
  await page.getByRole('button', { name: /Skip/ }).click();
  await expect(step).toHaveText('0.5 s');
  await page.reload();
  await expect(step).toHaveText('0.5 s');
  for (let i = 1; i < 15; i++) {
    await expect(step).toHaveText([0.1, 0.5, 2, 8, 15][i % 5] + ' s');
    await page.getByRole('button', { name: /Skip|Reveal/ }).click();
    if (i % 5 === 4) {
      await expect(page.locator('iframe[src*="controls=1"]')).toBeVisible();
      await page.getByRole('button', { name: i === 14 ? 'Leaderboard' : 'Next round' }).click();
    }
  }
  await expect(page.getByRole('table')).toBeVisible();
  await page.reload();
  const row = page.getByRole('row').filter({ hasText: 'Test Daily' }).last();
  await expect(row.getByText('Missed')).toHaveCount(3);
  await expect(step).toHaveCount(0);
  await page.goto('/');
  const timer = page.getByRole('timer');
  await expect(timer).toHaveText(/✓ \d\d:\d\d:\d\d/);
  const before = await timer.textContent();
  await expect(timer).not.toHaveText(before!);
});
