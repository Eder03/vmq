import { useState, type ReactNode } from 'react';
import { Cat, Heart, PawPrint, RotateCcw, Sparkles } from 'lucide-react';
import Celebration from '../../components/Celebration';
import { useT } from '../../i18n';
import { PointerTrail } from '../PointerTrail';
import './cats.css';

export function CatsScene({ path }: { path: string }) {
  return (
    <>
      <div aria-hidden className={path === '/' ? 'cats-scene' : 'cats-scene cabin'} />
      <PointerTrail className="cats-trail" />
    </>
  );
}

// The targets share the storefront's coordinate system, including when its sides are cropped.
const kittens = [
  { left: '36.4%', top: '95.5%', width: '3%', height: '6%' },
  { left: '55.7%', top: '88%', width: '7%', height: '12%' },
  { left: '69.5%', top: '77.7%', width: '4%', height: '10%' },
];

export function CatsMenu({ children }: { children: ReactNode }) {
  const { t } = useT();
  const [found, setFound] = useState<number[]>([]);
  const complete = found.length === kittens.length;
  return (
    <div className="cats-menu">
      {complete && <Celebration />}
      <div className="cats-street">
        {kittens.map((position, i) => (
          <button key={i} style={position} className="cats-target" disabled={found.includes(i)}
            aria-label={t('cats.cat', { n: i + 1 })} onClick={() => setFound(prev => [...prev, i])}>
            {found.includes(i) && <Heart aria-hidden />}
          </button>
        ))}
      </div>
      <h1 className="cats-title"><span>VMQ</span><small>Full of Cats</small></h1>
      {children}
      <div className="cats-count">
        {complete ? <Sparkles aria-hidden /> : <Cat aria-hidden />}
        <span role="status">{t(complete ? 'cats.found' : 'cats.find')} {found.length}/{kittens.length}</span>
        {complete && <button aria-label={t('cats.reset')} onClick={() => setFound([])}><RotateCcw aria-hidden /></button>}
      </div>
    </div>
  );
}

interface RoomProps {
  room: string;
  hud: ReactNode;
  players: ReactNode;
  chat: ReactNode;
  showRadio: boolean;
  children: ReactNode;
}

export function CatsRoom({ room, hud, players, chat, showRadio, children }: RoomProps) {
  const { t } = useT();
  return (
    <div className="cats-room">
      <div className="cats-score">
        <h1><PawPrint aria-hidden /><span>{room}</span></h1>
        {hud}
      </div>
      <div className="cats-cockpit">
        {children}
        {showRadio && <div className="cats-radio" aria-hidden>
          <span className="cats-pilot"><img alt="" src="/themes/cats/pilot.jpg" /></span>
          {Array.from({ length: 19 }, (_, i) => (
            <i key={i} style={{ animationDelay: -i * .17 + 's', height: (25 + i * 31 % 75) + '%' }} />
          ))}
        </div>}
      </div>
      <section className="cats-crew" aria-label={t('mp.players')}>
        <h2><Cat aria-hidden />{t('mp.players')}</h2>
        <ul>{players}</ul>
      </section>
      {chat}
    </div>
  );
}
