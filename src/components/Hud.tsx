import { useId } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useT } from '../i18n';

interface Props {
  round?: number;
  maxRounds?: number;
  points: number;
  volume?: number;
  onVolume?: (v: number) => void;
}

// HUD bar (DESIGN.md Layout): round, points and volume live here, never pinned absolutely.
export default function Hud({ round, maxRounds, points, volume, onVolume }: Props) {
  const { t } = useT();
  const volId = useId();
  const stat = 'flex flex-col items-center gap-1';
  const label = 'text-small uppercase tracking-[0.08em] text-ink-muted';

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-line bg-surface px-5 py-3">
      {round !== undefined && (
        <div className={stat}>
          <span className={label}>{t('hud.round')}</span>
          <span className="font-hud text-hud tabular-nums">{maxRounds ? `${round}/${maxRounds}` : round}</span>
        </div>
      )}
      <div className={stat}>
        <span className={label}>{t('hud.points')}</span>
        <span className="font-hud text-hud tabular-nums">{points}</span>
      </div>
      {volume !== undefined && onVolume && (
        <div className="flex items-center gap-2">
          {volume === 0 ? <VolumeX className="size-5 text-ink-muted" aria-hidden /> : <Volume2 className="size-5 text-ink-muted" aria-hidden />}
          <label htmlFor={volId} className="sr-only">{t('hud.volume')}</label>
          <input
            id={volId} type="range" min={0} max={100} value={volume}
            onChange={(e) => onVolume(Number(e.target.value))}
            className="w-28 accent-accent"
          />
          <span className="w-10 font-hud text-small tabular-nums">{volume}%</span>
        </div>
      )}
    </div>
  );
}
