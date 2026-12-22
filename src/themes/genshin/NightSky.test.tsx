import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { NightSky } from './NightSky';

it('keeps only Paimon on the home page and the panorama on the three requested routes', () => {
  const { container, rerender } = render(<NightSky path="/" />);
  expect(container.querySelectorAll('img')).toHaveLength(1);
  expect(container.querySelector('img')).toHaveAttribute('src', '/themes/genshin/paimon.png');
  for (const path of ['/addsong', '/addgame', '/multiplayer']) {
    rerender(<NightSky path={path} />);
    expect(container.querySelector('.panorama')).toBeInTheDocument();
    expect(container.querySelector('img')).toBeNull();
  }
  rerender(<NightSky path="/singleplayer" />);
  expect(container.querySelector('.panorama')).toBeNull();
});
