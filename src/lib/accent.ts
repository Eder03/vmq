export const ACCENTS = ['blue', 'red', 'purple', 'green', 'orange', 'genshin', 'kh2', 'neon', 'persona', 'signalis', 'cats'] as const;
export type Accent = (typeof ACCENTS)[number];

export function getAccent(): Accent {
  const v = localStorage.getItem('accent');
  return (ACCENTS as readonly string[]).includes(v ?? '') ? (v as Accent) : 'blue';
}

export function setAccent(a: Accent) {
  localStorage.setItem('accent', a);
  document.documentElement.dataset.accent = a;
}
