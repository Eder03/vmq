import { SignalMenu } from '../themes/signalis/SignalScene';
import { Cutout } from '../themes/persona/PersonaScene';
import type { Accent } from '../lib/accent';
import { Gamepad2, Users, AudioLines } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { useT } from '../i18n';

export default function Home() {
  const accent = useOutletContext<Accent>();
  const persona = accent === 'persona';
  const { t } = useT();
  const logo = <img src="/logo.webp" alt="VMQ" width={896} height={565} className="home-logo h-auto w-full max-w-md" />;
  const actions = (
    <div className="home-actions flex w-full max-w-xs flex-col gap-6">
      {accent === 'kh2' && <span className="kh-command">{t('home.command')}</span>}
      <Button asChild size="lg">
        <Link to="/singleplayer" aria-label={t('home.play')}><Gamepad2 aria-hidden />{persona ? <Cutout text={t('home.play')} /> : t('home.play')}</Link>
      </Button>
      <Button asChild size="lg">
        <Link to="/multiplayer" aria-label={t('home.multiplayer')}><Users aria-hidden />{persona ? <Cutout text={t('home.multiplayer')} /> : t('home.multiplayer')}</Link>
      </Button>
      <Button asChild size="lg">
        <Link to="/vmqdle" aria-label="VMQdle"><AudioLines aria-hidden />{persona ? <Cutout text="VMQdle" /> : "VMQdle"}</Link>
      </Button>
    </div>
  );

  if (accent === 'signalis') return <SignalMenu>{logo}{actions}</SignalMenu>;

  return (
    <div className="home-screen mx-auto flex max-w-xl flex-col items-center gap-10 py-6">
      {logo}
      {actions}
    </div>
  );
}
