import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Teach tailwind-merge our type scale, otherwise `text-title` counts as a color and drops `text-ink` etc.
const twMerge = extendTailwindMerge({
  extend: { classGroups: { 'font-size': [{ text: ['hero', 'display', 'title', 'body', 'small', 'hud'] }] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
