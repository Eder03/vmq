import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import CountdownRing from './CountdownRing';

it('empties clockwise from twelve o’clock', () => {
  const { container } = render(<CountdownRing remaining={15} total={20} />);
  expect(container.querySelector('svg')).toHaveClass('-rotate-90');
  const arc = container.querySelector('circle[stroke-dashoffset]')!;
  const circumference = Number(arc.getAttribute('stroke-dasharray'));
  expect(Number(arc.getAttribute('stroke-dashoffset'))).toBeCloseTo(-circumference / 4);
});
