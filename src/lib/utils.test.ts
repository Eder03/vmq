import { expect, it } from 'vitest';
import { cn } from './utils';

it('keeps the text color next to a custom font size', () => {
  expect(cn('text-accent', 'text-title')).toBe('text-accent text-title');
  expect(cn('text-ink', 'text-miss')).toBe('text-miss');
});
