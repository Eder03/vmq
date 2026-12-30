import { CatsMenu } from '../themes/cats/CatsScene';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_URL } from '../config';
import { SignalMenu } from '../themes/signalis/SignalScene';
import { Cutout } from '../themes/persona/PersonaScene';
import type { Accent } from '../lib/accent';
import { Gamepad2, Users, AudioLines } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { useT } from '../i18n';

function DailyBadge() {
  const { lang } = useT();
  const [until, setUntil] = useState(0);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const token = document.cookie.match(/(?:^|; )vmqdle=([a-f0-9-]{36})(?:;|$)/)?.[1];
    if (!token) return;
    const refresh = () =>
      axios
        .post(API_URL + '/daily', { token, statusOnly: true })
        .then(({ data }) => setUntil(data.finished ? data.resetAt : 0))
        .catch(() => undefined);
    void refresh();
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, []);
  useEffect(() => {
    if (!until) return;
    const timer = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n >= until) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [until]);
  if (until <= now) return null;
  const seconds = Math.ceil((until - now) / 1000);
  const countdown = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
  return (
    <span
      role="timer"
      className="shrink-0 rounded-pill border border-current px-2 py-1 font-sans text-xs font-semibold tabular-nums tracking-normal"
      title={lang === 'de' ? 'Gespielt · Neue Challenge in' : 'Completed · Next challenge in'}
    >
      ✓ {countdown}
    </span>
  );
}
export default function Home() {
  const accent = useOutletContext<Accent>();
  const persona = accent === 'persona';
  const { t } = useT();
  const logo = (
    <img src="/logo.webp" alt="VMQ" width={896} height={565} className="home-logo h-auto w-full max-w-md" />
  );
  const actions = (
    <div className="home-actions flex w-full max-w-xs flex-col gap-6">
      {accent === 'kh2' && <span className="kh-command">{t('home.command')}</span>}
      <Button asChild size="lg">
        <Link to="/singleplayer" aria-label={t('home.play')}>
          <Gamepad2 aria-hidden />
          {persona ? <Cutout text={t('home.play')} /> : t('home.play')}
        </Link>
      </Button>
      <Button asChild size="lg">
        <Link to="/multiplayer" aria-label={t('home.multiplayer')}>
          <Users aria-hidden />
          {persona ? <Cutout text={t('home.multiplayer')} /> : t('home.multiplayer')}
        </Link>
      </Button>
      <Button asChild size="lg">
        <Link to="/vmqdle" aria-label="VMQdle">
          <AudioLines aria-hidden />
          {persona ? <Cutout text="VMQdle" /> : 'VMQdle'}
          <DailyBadge />
        </Link>
      </Button>
    </div>
  );

  if (accent === 'cats') return <CatsMenu>{actions}</CatsMenu>;

  if (accent === 'signalis')
    return (
      <SignalMenu>
        {logo}
        {actions}
      </SignalMenu>
    );

  return (
    <div className="home-screen mx-auto flex max-w-xl flex-col items-center gap-10 py-6">
      {logo}
      {actions}
    </div>
  );
}
