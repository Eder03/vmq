import { Link, Outlet } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useT, type Lang } from '../i18n';
import { Button } from './ui/button';

// Header + page frame with the DESIGN.md gutters (16 mobile / 32 desktop).
export default function AppShell() {
  const { t, lang, setLang } = useT();
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center justify-between gap-4 border-b border-line bg-abyss px-4 py-2 md:px-8">
        <Link to="/" className="rounded-sm font-display text-title font-extrabold tracking-[-0.02em] text-ink" aria-label={t('nav.home')}>
          VMQ
        </Link>
        <nav className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link to="/addgame" aria-label={t('nav.add')}><Plus aria-hidden /><span className="hidden sm:inline">{t('nav.add')}</span></Link>
          </Button>
          <div role="group" aria-label={t('nav.language')} className="flex rounded-pill border border-line p-0.5">
            {(['en', 'de'] as Lang[]).map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={lang === l}
                onClick={() => setLang(l)}
                className="h-10 min-w-11 rounded-pill px-3 font-hud text-small uppercase aria-pressed:bg-pulse aria-pressed:text-void"
              >
                {l}
              </button>
            ))}
          </div>
        </nav>
      </header>
      <main className="flex-1 px-4 py-6 md:px-8 md:py-10">
        <Outlet />
      </main>
    </div>
  );
}
