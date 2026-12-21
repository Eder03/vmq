export const ACCENTS = ['blue', 'red', 'purple', 'green', 'orange', 'genshin', 'kh2'] as const;
import { useEffect, useState } from 'react';
export const ACCENTS = ['blue', 'red', 'purple', 'green', 'orange'] as const;
export type Accent = (typeof ACCENTS)[number];

export function getAccent(): Accent {
  const v = localStorage.getItem('accent');
  return (ACCENTS as readonly string[]).includes(v ?? '') ? (v as Accent) : 'blue';
}

export function setAccent(a: Accent) {
  localStorage.setItem('accent', a);
  document.documentElement.dataset.accent = a;
}

const THEME_VARS = ['--color-accent', '--color-accent-2', '--color-accent-3'] as const;

/** Resolved theme colours [primary, 2, 3] as hex, for canvas/WebGL code that cannot read CSS vars. Follows accent and light/dark switches. */
export function useThemeColors() {
  const [colors, setColors] = useState<string[]>([]);
  useEffect(() => {
    const root = document.documentElement;
    const read = () => { const s = getComputedStyle(root); setColors(THEME_VARS.map(v => s.getPropertyValue(v).trim())); };
    read();
    const mo = new MutationObserver(read);
    mo.observe(root, { attributes: true, attributeFilter: ['class', 'data-accent'] });
    return () => mo.disconnect();
  }, []);
  return colors;
}
