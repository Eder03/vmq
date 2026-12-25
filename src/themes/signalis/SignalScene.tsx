import type { ReactNode } from 'react';
import { useT } from '../../i18n';
import { PointerTrail } from '../PointerTrail';
import './signalis.css';

export function SignalMark() {
  return (
    <svg viewBox="0 0 36 32" width="36" height="32" fill="currentColor" aria-hidden>
      <path d="M0 30 16 2h7L10 24h13l4 6Z M18 14l4-7 13 23h-6Z M14 22l3-6 4 6Z" />
    </svg>
  );
}

export function SignalScene({ path }: { path: string }) {
  const route = path.toLowerCase().replace(/\/$/, '');
  const game = route === '/singleplayer' || route === '/multiplayer';
  const scene = !route ? 'transmission' : game ? 'unit' : 'gate';
  return (
    <>
      <div aria-hidden className={`signal-scene ${scene}`} />
      <div aria-hidden className="signal-crt" />
      <PointerTrail className="signal-trail" />
    </>
  );
}

// Decorative frequency display. The selected mode tunes the dial via CSS.
function Receiver() {
  const { t } = useT();
  return (
    <div className="signal-receiver" aria-hidden>
      <div className="signal-frequency">
        <span>{t('home.receiver')}</span>
        <b /> kHz
      </div>
      <div className="signal-spectrum">
        {Array.from({ length: 48 }, (_, i) => (
          <i key={i} style={{ height: 12 + (i * 37 % 80) + '%', animationDelay: -i * .17 + 's' }} />
        ))}
      </div>
      <div className="signal-dial"><i /></div>
      <span className="signal-serial">LSTR–512</span>
    </div>
  );
}

export function SignalMenu({ children }: { children: ReactNode }) {
  const { t } = useT();
  return (
    <div className="signal-menu">
      <div className="signal-window">
        <div className="signal-console">
          <h1>VMQ</h1>
          <p>{t('home.vmq')}</p>
          {children}
        </div>
      </div>
      <Receiver />
    </div>
  );
}
