import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { useT } from '../i18n';

export default function Home() {
  const { t } = useT();
  return (
    <main className="mx-auto flex max-w-xl flex-col items-center gap-8 px-4 py-10">
      <img src="/DAS_IST_DAS_BESTE_DAS_MEINE_AUGEN_JE_GESEHEN_HABEN.png" alt="VMQ" className="w-full max-w-md" />
      <div className="flex w-full max-w-xs flex-col gap-4">
        <Button asChild size="lg">
          <Link to="/singleplayer">{t('home.play')}</Link>
        </Button>
        <Button asChild size="lg">
          <Link to="/multiplayer">{t('home.multiplayer')}</Link>
        </Button>
      </div>
    </main>
  );
}
