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

test('SIGNALIS keeps both modes accessible and removes its effects on theme change', async ({ page }) => {
  await page.goto('/');
  const settings = page.getByRole('button', { name: 'Settings' });
  await settings.click();
  await page.getByText('SIGNALIS', { exact: true }).click();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.reload();
  await expect(page.locator('.signal-receiver')).toBeVisible();
  const play = page.getByRole('link', { name: 'Play', exact: true });
  const multiplayer = page.getByRole('link', { name: 'Multiplayer', exact: true });
  const frequency = () => page.locator('.signal-frequency b').evaluate(el => getComputedStyle(el, '::before').content);
  await page.mouse.move(0, 0);
  await expect(page.locator('header a img')).toHaveAttribute('src', '/themes/signalis/mark.png');
  await expect(page.getByRole('img', { name: 'VMQ' })).toHaveAttribute('src', '/logo.webp');
  const controls = [settings, page.getByRole('link', { name: 'Add title' }), page.getByRole('link', { name: 'Add song' })];
  const stations = ['145.500', '121.000', '174.800'];
  for (const [i, control] of controls.entries()) {
    await control.hover();
    await expect.poll(frequency).toContain(stations[i]);
    await page.mouse.move(0, 0);
    await expect.poll(frequency).toContain('163.000');
  }
  await play.focus();
  for (let i = controls.length - 1; i >= 0; i--) {
    await page.keyboard.press('Shift+Tab');
    await expect(controls[i]).toBeFocused();
    await expect.poll(frequency).toContain(stations[i]);
  }
  await multiplayer.hover();
  await expect.poll(frequency).toContain('189.000');
  await page.mouse.move(0, 0);
  await multiplayer.focus();
  await page.keyboard.press('Shift+Tab');
  await expect(play).toBeFocused();
  await expect.poll(frequency).toContain('112.600');
  await page.keyboard.press('Tab');
  await expect(multiplayer).toBeFocused();
  await expect.poll(frequency).toContain('189.000');
  await page.keyboard.press('Enter');
  await expect(page.locator('.signal-scene.unit')).toBeVisible();
  await page.getByRole('link', { name: 'Add song' }).click();
  await expect(page.locator('.signal-scene.gate')).toBeVisible();
  await expect(page.locator('.song-art')).toHaveCount(0);
  await settings.click();
  await page.getByText('Persona 5 Royal').click();
  await expect(page.locator('.signal-scene, .signal-crt, .signal-trail')).toHaveCount(0);
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('link', { name: 'Home', exact: true }).click();
  await expect(page.locator('.persona-scene.crossing')).toBeVisible();
  await expect(page.locator('.shibuya-extras')).toHaveCount(0);
});

test('SIGNALIS tunes VMQdle and keeps the reset timer inside the daily key', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('accent', 'signalis');
    document.cookie = 'vmqdle=11111111-1111-1111-1111-111111111111; path=/';
  });
  await page.route('**/daily', route => route.fulfill({ json: { finished: true, resetAt: Date.now() + 3600000 } }));
  await page.goto('/');
  const daily = page.getByRole('link', { name: 'VMQdle' });
  await expect(daily.getByRole('timer')).toBeVisible();
  for (const width of [320, 840, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await daily.hover();
    await expect.poll(() => page.locator('.signal-frequency b').evaluate(el => getComputedStyle(el, '::before').content)).toContain('132.400');
    expect(await daily.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
  await page.mouse.move(0, 0);
  await page.getByRole('link', { name: 'Multiplayer' }).focus();
  await page.keyboard.press('Tab');
  await expect(daily).toBeFocused();
  await expect(page.locator('.signal-menu')).toHaveCSS('--frequency', '"132.400"');
});

test('Full of Cats lets players find each kitten once and restart', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('accent', 'cats'));
  await page.goto('/');
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (let n = 1; n <= 3; n++) {
      const cat = page.getByRole('button', { name: 'Cat ' + n });
      await cat.click();
      await expect(cat).toBeDisabled();
      await expect(page.getByRole('status')).toContainText(n + '/3');
    }
    await page.getByRole('button', { name: 'Play again' }).click();
    await expect(page.getByRole('status')).toContainText('0/3');
  }
});
