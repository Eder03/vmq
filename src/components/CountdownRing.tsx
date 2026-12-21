import { lazy, Suspense } from 'react';
import { useT } from '../i18n';
import { cn } from '../lib/utils';

interface Props {
  remaining: number;
  total: number;
}

// WebGL backdrop is only fetched once the timer shows up.
const CrystalBall = lazy(() => import('./CrystalBall'));

const R = 45;
const C = 2 * Math.PI * R;

// DESIGN.md Countdown Ring: pulse stroke, signal + pulsing in the last 5 s.
export default function CountdownRing({ remaining, total }: Props) {
  const { t } = useT();
  const urgent = remaining > 0 && remaining <= 5;
  const progress = total > 0 ? Math.max(0, Math.min(1, remaining / total)) : 0;

  return (
    <div role="timer" aria-label={`${remaining} ${t('timer.seconds')}`} className="relative mx-auto aspect-square h-full">
      <Suspense fallback={null}><CrystalBall /></Suspense>
      <svg viewBox="0 0 100 100" className="relative size-full -rotate-90" aria-hidden>
        <circle cx="50" cy="50" r={R} fill="none" strokeWidth="8" className="stroke-surface-raised" />
        <circle
          cx="50" cy="50" r={R} fill="none" strokeWidth="8" strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C * (progress - 1)}
          className={cn('transition-[stroke-dashoffset] duration-1000 ease-linear', urgent ? 'stroke-signal animate-pulse' : 'stroke-accent')}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {remaining > 0 ? (
          <>
            <span className={cn('font-hud text-5xl tabular-nums', urgent && 'text-signal')}>{remaining}</span>
            <span className="text-small text-ink-muted">{t('timer.seconds')}</span>
          </>
        ) : (
          <span className="px-4 text-small text-ink-muted">{t('timer.loading')}</span>
        )}
      </div>
    </div>
  );
}
