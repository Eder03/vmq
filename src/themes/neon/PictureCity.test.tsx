import { fireEvent, render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { PictureCity, stageTransform } from './PictureCity';

const CENTER = { x: 672, y: 378, zoom: 1 };

it('covers the window at every size, also when looking into a corner', () => {
  for (const [w, h] of [[1440, 810], [2560, 1080], [800, 1200]]) {
    for (const view of [CENTER, { x: 0, y: 0, zoom: 1 }, { x: 1344, y: 756, zoom: 3 }]) {
      const [x, y, s] = stageTransform(view, w, h, [1, -1]).match(/-?[\d.]+/g)!.map(Number);
      expect(x).toBeLessThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(0);
      expect(x + 1344 * s).toBeGreaterThanOrEqual(w - 1);
      expect(y + 756 * s).toBeGreaterThanOrEqual(h - 1);
    }
  }
});

it('zooms into the wall map and back out with Escape, a click beside it or a page change', () => {
  const { container, rerender } = render(<PictureCity scene="street" onMixue={() => {}} />);
  const open = () => { fireEvent.click(container.querySelector('.np-map')!); };
  const zoomed = () => document.documentElement.classList.contains('neon-map');
  open(); expect(zoomed()).toBe(true);
  fireEvent.keyDown(window, { key: 'Escape' }); expect(zoomed()).toBe(false);
  open(); fireEvent.click(document.body); expect(zoomed()).toBe(false);
  open(); rerender(<PictureCity scene="cockpit" onMixue={() => {}} />); expect(zoomed()).toBe(false);
  expect(container.querySelector('.np-scene.active img')).toHaveAttribute('src', '/themes/neon/cockpit.webp');
});
