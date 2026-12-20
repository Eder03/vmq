import royale from './royale';
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import common from './common';
import home from './home';
import solo from './solo';
import multiplayer from './multiplayer';
import add from './add';

// shortcut: no plurals or date formats, switch to i18next once a text needs them.
type Texts = { en: Record<string, string>; de: Record<string, string> };
const sources: Texts[] = [common, royale, home, solo, multiplayer, add, { en: { 'test.hello': 'Hello {name}', 'test.onlyEn': 'only en' }, de: {} }];

export type Lang = 'en' | 'de';
export const dict: Record<Lang, Record<string, string>> = {
  en: Object.assign({}, ...sources.map((s) => s.en)),
  de: Object.assign({}, ...sources.map((s) => s.de)),
};

export function translate(lang: Lang, key: string, vars?: Record<string, string | number>) {
  const text = dict[lang][key] ?? dict.en[key] ?? key;
  return vars ? text.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : text;
}

const stored = typeof localStorage !== 'undefined' ? localStorage.getItem('lang') : null;
const I18n = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: 'en', setLang: () => {} });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(stored === 'de' ? 'de' : 'en');
  const setLang = (l: Lang) => {
    localStorage.setItem('lang', l);
    document.documentElement.lang = l;
    setLangState(l);
  };
  return <I18n.Provider value={{ lang, setLang }}>{children}</I18n.Provider>;
}

export function useT() {
  const { lang, setLang } = useContext(I18n);
  const t = useCallback((key: string, vars?: Record<string, string | number>) => translate(lang, key, vars), [lang]);
  return { t, lang, setLang };
}
