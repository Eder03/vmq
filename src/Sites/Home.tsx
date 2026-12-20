import { Gamepad2, Users } from 'lucide-react';
import { NightEmblem } from '../components/NightSky';
import { Link, useOutletContext } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { useT } from '../i18n';

export default function Home() {
  const night = useOutletContext<boolean>();
  const { t } = useT();
  return (
    <div className="home-screen mx-auto flex max-w-xl flex-col items-center gap-10 py-6">
      {night ? <NightEmblem /> : <img src="/logo.webp" alt="VMQ" width={896} height={565} className="home-logo h-auto w-full max-w-md" />}
      <div className="flex w-full max-w-xs flex-col gap-6">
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
