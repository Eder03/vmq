import { useRef, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { getAccent, setAccent } from '../lib/accent';
import { KingdomSky } from './KingdomSky';
import { NightSky } from './NightSky';
import { MusicBackdrop } from './MusicBackdrop';
import { Crown, AudioLines, ArrowLeft, Music, Plus, UserRound } from 'lucide-react';
import { useT } from '../i18n';
import SettingsDialog from './SettingsDialog';
import { AnimatedThemeToggler } from './magicui/animated-theme-toggler';
import { Button, buttonVariants } from './ui/button';
import { applyTheme, getTheme } from '../lib/theme';

// Slim header (name left, settings + profile right), action bar below, page with DESIGN.md gutters.
export default function AppShell() {
  const { t } = useT();
  const { pathname } = useLocation();
  const [accent, setScheme] = useState(getAccent);
  const kingdom = accent === 'kh2';
  const night = accent === 'genshin';
  const [buttonSound, setButtonSound] = useState(() => localStorage.getItem('kh2ButtonSound') !== 'off');
  const sound = useRef<HTMLAudioElement>(null);

  function playButtonSound(event: React.MouseEvent) {
    const audio = sound.current;
    if (!audio || !(event.target instanceof Element)) return;
    const button = event.target.closest('button, a[href], [role="button"]');
    if (!button || button.matches(':disabled, [aria-disabled="true"], [data-silent]')) return;
    audio.currentTime = 0;
    // Rapid clicks can interrupt a pending play request.
    void audio.play().catch(() => {});
  }

  const [theme, setTheme] = useState(getTheme);

  return (
    <div className="isolate flex min-h-dvh flex-col" onClickCapture={playButtonSound}>
      {/* eslint-disable-next-line jsx-a11y/media-has-caption -- Decorative click sound without speech. */}
      {kingdom && buttonSound && <audio ref={sound} src="/kh2/kh_select_cut.mp3" preload="auto" />}
      {kingdom ? <KingdomSky path={pathname} /> : night ? <NightSky path={pathname} /> : <MusicBackdrop />}
      <header className="flex h-14 items-center justify-between gap-4 border-b border-line bg-abyss px-4 md:px-8">
        <Link to="/" className="flex items-center gap-2 rounded-sm font-display text-title font-extrabold tracking-[-0.02em] text-ink" aria-label={t('nav.home')}>
          {kingdom ? (
            <Crown aria-hidden className="size-7 fill-accent text-accent" />
          ) : night ? (
            <img alt="" className="size-9 rounded-full border border-accent" src="/genshin/icon.webp" />
          ) : (
            <AudioLines aria-hidden className="size-7 text-accent" />
          )}
          VMQ
        </Link>
        <div className="flex items-center gap-1">
          {!night && !kingdom && <AnimatedThemeToggler
            theme={theme}
            onThemeChange={(next) => { applyTheme(next); setTheme(next); }}
            aria-label={theme === 'dark' ? t('nav.lightMode') : t('nav.darkMode')}
            className={buttonVariants({ variant: 'ghost', size: 'icon' })}
          />}
          <SettingsDialog
            accent={accent}
            onAccent={a => { setAccent(a); setScheme(a); }}
            buttonSound={buttonSound}
            onButtonSound={enabled => {
              localStorage.setItem('kh2ButtonSound', enabled ? 'on' : 'off');
              setButtonSound(enabled);
            }}
          />
          {/* shortcut: profile is a placeholder until login exists (F18/F19). */}
          <Button variant="ghost" size="icon" disabled aria-label={t('nav.profile')} title={t('nav.profileSoon')}>
            {kingdom ? <img src="/kh2/icon.jpeg" alt="" className="size-10 rounded-full" /> : night ? <img src="/genshin/portrait.webp" alt="" className="size-8 rounded-full bg-surface-raised" /> : <span className="relative block" aria-hidden>
              <svg viewBox="0 0 40 16" className="absolute -top-3 left-1/2 h-4! w-9! -translate-x-1/2 text-accent" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M5 5Q20 14 35 5L31 11Q20 16 9 11Z" />
                <path d="M20 0L22 5L27 6L22 7L20 12L18 7L13 6L18 5Z" fill="currentColor" stroke="none" />
              </svg>
              <UserRound className="block" />
            </span>}
          </Button>
        </div>
      </header>
      <nav aria-label={t('nav.actions')} className="flex flex-wrap items-center gap-3 px-4 pt-2 md:px-8">
        {pathname !== '/' && (
          <Button asChild variant="secondary" size="sm">
            <Link to="/"><ArrowLeft aria-hidden />{t('nav.back')}</Link>
          </Button>
        )}
        <div className="ml-auto flex flex-wrap justify-end gap-2 max-sm:[&_a]:px-3 max-sm:[&_a]:text-xs">
          <Button asChild variant="secondary" size="sm">
            <Link to="/addgame"><Plus aria-hidden />{t('nav.addGame')}</Link>
          </Button>
          <Button asChild variant="secondary" size="sm">
            <Link to="/addsong"><Music aria-hidden />{t('nav.addSong')}</Link>
          </Button>
        </div>
      </nav>
      <main className="flex-1 px-4 pt-3 pb-6 md:px-8">
        <Outlet context={accent} />
      </main>
    </div>
  );
}
