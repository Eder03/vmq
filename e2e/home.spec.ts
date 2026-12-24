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

test('Persona 5 Royal keeps the menu accessible and changes artwork with the route', async ({ page }) => {
  await page.goto('/');
  const settings = page.getByRole('button', { name: 'Settings' });
  await settings.click();
  await page.getByText('Persona 5 Royal').click();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.reload();
  await expect(page.getByRole('link', { name: 'Play', exact: true })).toBeVisible();
  await expect(page.locator('.persona-scene')).toHaveCSS('background-image', /crossing\.jpg/);
  await page.getByRole('link', { name: 'Multiplayer' }).click();
  const scene = page.locator('.persona-scene');
  await expect(scene).toHaveCSS('background-image', /lobby\.webp/);
  await expect(page.getByRole('heading', { name: 'Choose a skin and a username' })).toHaveCSS('text-shadow', 'none');
  await page.getByLabel('Username').fill('Jules');
  await page.getByRole('button', { name: 'Confirm' }).click();
  await expect(page.getByLabel('Lobby name')).toBeVisible();
  await expect(scene).toHaveCSS('background-image', /lobby\.webp/);
  await page.getByRole('link', { name: 'Add song' }).click();
  await expect(page.locator('.persona-scene')).toHaveCSS('background-image', /tokyo\.webp/);
  await expect(page.locator('.song-art')).toHaveCount(0);
  await settings.click();
  await page.getByText('Blue', { exact: true }).click();
  await expect(page.locator('.persona-scene')).toHaveCount(0);
});

test('Persona menu highlights only the cutout and keeps its hit area steady', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('accent', 'persona'));
  await page.goto('/');
  const links = page.locator('.home-actions a');
  await expect(links).toHaveCount(2);
  await page.evaluate(() => document.fonts.ready);
  const fills = () => links.evaluateAll(items => items.map(el => getComputedStyle(el, '::before').backgroundColor));
  const idle = ['rgb(0, 0, 0)', 'rgb(0, 0, 0)'];
  expect(await fills()).toEqual(idle);
  for (const link of await links.all()) {
    const rect = await link.boundingBox();
    await link.hover();
    await expect(link).toHaveCSS('box-shadow', 'none');
    await expect(link).toHaveCSS('clip-path', /^polygon/);
    await expect(link).toHaveCSS('transform', 'none');
    expect(await link.boundingBox()).toEqual(rect);
    // Map a transparent corner and the center through both menu rotations.
    const hits = await link.evaluate(el => {
      const probe = document.createElement('span');
      el.appendChild(probe);
      const points = [1, 50].map(percent => {
        probe.style.cssText = `position:absolute;left:${percent}%;top:${percent}%;pointer-events:none`;
        const { x, y } = probe.getBoundingClientRect();
        return el.contains(document.elementFromPoint(x, y));
      });
      probe.remove();
      return points;
    });
    expect(hits).toEqual([false, true]);
    expect(await link.evaluate(el => getComputedStyle(el, '::before').backgroundColor)).toBe('rgb(224, 0, 40)');
    await page.mouse.move(0, 0);
    expect(await fills()).toEqual(idle);
  }
});

test('Persona stickers work on mobile and reset when leaving the menu', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => localStorage.setItem('accent', 'persona'));
  await page.goto('/');
  const letter = page.getByRole('button', { name: 'Draw a challenge' });
  await letter.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(letter).toBeFocused();
  await page.getByRole('button', { name: 'Remix the lights' }).click();
  await expect(page.getByText('Ice mix')).toBeVisible();
  await page.getByRole('button', { name: 'Espresso combo' }).click({ clickCount: 3 });
  await expect(page.getByText('Overdrive!')).toBeVisible();
  await expect(page.getByText('Ice mix')).toHaveCount(0);
  await page.getByRole('link', { name: 'Add song' }).click();
  await expect(letter).toHaveCount(0);
  await page.getByRole('link', { name: 'Back' }).click();
  await expect(page.locator('.shibuya-extras')).toHaveAttribute('data-mix', 'red');
});
