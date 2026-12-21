import type { Accent } from '../lib/accent';
import { Gamepad2, Users } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { useT } from '../i18n';

export default function Home() {
  const kingdom = useOutletContext<Accent>() === 'kh2';
  const { t } = useT();
  return (
    <div className="home-screen mx-auto flex max-w-xl flex-col items-center gap-10 py-6">
      <img src="/logo.webp" alt="VMQ" width={896} height={565} className="home-logo h-auto w-full max-w-md" />
      <div className="home-actions flex w-full max-w-xs flex-col gap-6">
        {kingdom && <span className="kh-command">{t('home.command')}</span>}
        <Button asChild size="lg">
          <Link to="/singleplayer"><Gamepad2 aria-hidden />{t('home.play')}</Link>
        </Button>
        <Button asChild size="lg">
          <Link to="/multiplayer"><Users aria-hidden />{t('home.multiplayer')}</Link>
        </Button>
      </div>
    </div>
  );
}
