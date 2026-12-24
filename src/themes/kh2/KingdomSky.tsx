import './kh2.css';
import { PointerTrail } from '../PointerTrail';

export function KingdomSky({ path }: { path: string }) {
  const form = /^\/(addgame|addsong)\/?$/i.test(path);
  return (
    <>
      <div className={form ? 'kh-sky town' : 'kh-sky twilight'} aria-hidden />
      <PointerTrail className="kh-trail" />
    </>
  );
}
