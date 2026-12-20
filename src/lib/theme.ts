export type Theme = 'dark' | 'light';

export function getTheme(): Theme {
  return localStorage.getItem('theme') === 'light' ? 'light' : 'dark';
}

// Class `dark` on <html> is what the Magic UI theme toggler and index.css key on.
export function applyTheme(theme: Theme) {
  localStorage.setItem('theme', theme);
  document.documentElement.classList.toggle('dark', theme === 'dark');
}
