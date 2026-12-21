import { useState } from 'react';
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
import { useThemeColors } from '../lib/accent';
import NeonLogo from './reactbits/NeonLogo';

// Slim header (name left, settings + profile right), action bar below, page with DESIGN.md gutters.
export default function AppShell() {
  const { t } = useT();
  const { pathname } = useLocation();
  const [accent, setScheme] = useState(getAccent);
  const kingdom = accent === 'kh2';
  const night = accent === 'genshin';
  const [theme, setTheme] = useState(getTheme);
  const [accent, accent2, accent3] = useThemeColors();

  return (
    <div className="isolate flex min-h-dvh flex-col">
      {kingdom ? <KingdomSky path={pathname} /> : night ? <NightSky path={pathname} /> : <MusicBackdrop />}
      <header className="flex h-14 items-center justify-between gap-4 border-b border-line bg-abyss px-4 md:px-8">
        <Link to="/" className="flex items-center gap-2 rounded-sm font-display text-title font-extrabold tracking-[-0.02em] text-ink" aria-label={t('nav.home')}>
          {kingdom ? <Crown aria-hidden className="size-7 fill-accent text-accent" /> : night ? <img alt="" className="size-9 rounded-full border border-accent" src="/genshin/icon.webp" /> : <AudioLines aria-hidden className="size-7 text-accent" />}VMQ
      <MusicBackdrop />
      <header className="flex h-20 items-center justify-between gap-4 border-b border-line bg-abyss px-4 md:px-8">
        <Link to="/" className="flex items-center gap-2 rounded-sm" aria-label={t('nav.home')}>
          <AudioLines aria-hidden className="size-9 text-accent" />
          {/* WebGL neon heat map; glows up under the cursor. Hot to cold: theme colour 2, primary, 3. */}
          {/* NeonLogo fills its parent (h-full), so the parent needs a fixed size. */}
          {accent && (
            <div className="h-12 w-32">
            <NeonLogo
              text="VMQ"
              fontFamily='"Unbounded Variable", system-ui, sans-serif'
              fontWeight={800}
              scale={0.9}
              baseColor={accent}
              colors={[`color-mix(in srgb, ${accent2} 40%, white)`, accent2, accent, accent3, `color-mix(in srgb, ${accent3} 40%, black)`]}
            />
            </div>
          )}
        </Link>
        <div className="flex items-center gap-1">
          {!night && !kingdom && <AnimatedThemeToggler
            theme={theme}
            onThemeChange={(next) => { applyTheme(next); setTheme(next); }}
            aria-label={theme === 'dark' ? t('nav.lightMode') : t('nav.darkMode')}
            className={buttonVariants({ variant: 'ghost', size: 'icon' })}
          />}
          <SettingsDialog accent={accent} onAccent={a => { setAccent(a); setScheme(a); }} />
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
