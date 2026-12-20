import { Link, Outlet, useLocation } from 'react-router-dom';
import { ArrowLeft, Music, Plus, UserRound } from 'lucide-react';
import { useT } from '../i18n';
import SettingsDialog from './SettingsDialog';
import { Button } from './ui/button';

// Slim header (name left, settings + profile right), action bar below, page with DESIGN.md gutters.
export default function AppShell() {
  const { t } = useT();
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-14 items-center justify-between gap-4 border-b border-line bg-abyss px-4 md:px-8">
        <Link to="/" className="rounded-sm font-display text-title font-extrabold tracking-[-0.02em] text-ink" aria-label={t('nav.home')}>
          VMQ
        </Link>
        <div className="flex items-center gap-1">
          <SettingsDialog />
          {/* shortcut: profile is a placeholder until login exists (F18/F19). */}
          <Button variant="ghost" size="icon" disabled aria-label={t('nav.profile')} title={t('nav.profileSoon')}>
            <UserRound aria-hidden />
          </Button>
        </div>
      </header>
      <nav aria-label={t('nav.actions')} className="flex flex-wrap items-center gap-3 px-4 pt-4 md:px-8">
        {pathname !== '/' && (
          <Button asChild variant="secondary" size="sm">
            <Link to="/"><ArrowLeft aria-hidden />{t('nav.back')}</Link>
          </Button>
        )}
        <div className="ml-auto flex flex-wrap gap-3">
          <Button asChild variant="secondary" size="sm">
            <Link to="/addgame"><Plus aria-hidden />{t('nav.addGame')}</Link>
          </Button>
          <Button asChild variant="secondary" size="sm">
            <Link to="/addsong"><Music aria-hidden />{t('nav.addSong')}</Link>
          </Button>
        </div>
      </nav>
      <main className="flex-1 px-4 py-6 md:px-8 md:py-8">
        <Outlet />
      </main>
    </div>
  );
}
