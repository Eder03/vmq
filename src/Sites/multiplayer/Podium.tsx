import { Crown, RotateCcw } from 'lucide-react';
import { useT } from '../../i18n';
import { cn } from '../../lib/utils';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import type { RankedClient } from './ranking';

const step = {
  1: { box: 'border-gold text-gold sm:order-2 sm:pt-10', },
  2: { box: 'border-silver text-silver sm:order-1 sm:pt-6' },
  3: { box: 'border-bronze text-bronze sm:order-3' },
} as const;

interface Props { players: RankedClient[]; isHost: boolean; onBack: () => void }

// Final result: top 3 as podium steps, the rest as a list.
export default function Podium({ players, isHost, onBack }: Props) {
  const { t } = useT();
  const top = players.filter((p) => p.rank <= 3);
  const rest = players.filter((p) => p.rank > 3);
  return (
    <div className="podium mx-auto w-full max-w-3xl space-y-8 text-center">
      <h1 className="font-display text-display">{t('mp.final')}</h1>
      <ul className="flex flex-col items-stretch gap-4 sm:flex-row sm:items-end sm:justify-center">
        {top.map((p) => (
          <li key={p.id} className={cn('flex flex-1 items-center gap-3 rounded-lg border-2 bg-surface p-4 sm:flex-col sm:gap-2', step[p.rank as 1 | 2 | 3].box)}>
            <span className="font-hud text-display tabular-nums">{p.rank}</span>
            {p.rank === 1 && <Crown className="size-6" aria-hidden />}
            <img src={p.skin} alt="" className="size-16 rounded-pill bg-surface-raised object-cover" />
            <span className="min-w-0 flex-1 truncate font-semibold text-ink sm:flex-none">{p.username}</span>
            <span className="font-hud text-hud">{t('mp.pts', { n: p.points })}</span>
          </li>
        ))}
      </ul>
      {rest.length > 0 && (
        <Card className="mx-auto max-w-xl p-2">
          <ol className="divide-y divide-line text-left">
            {rest.map((p) => (
              <li key={p.id} className="flex items-center gap-3 p-3">
                <span className="w-8 font-hud">{p.rank}.</span>
                <img src={p.skin} alt="" className="size-8 rounded-pill object-cover" />
                <span className="min-w-0 flex-1 truncate">{p.username}</span>
                <span className="font-hud">{t('mp.pts', { n: p.points })}</span>
              </li>
            ))}
          </ol>
        </Card>
      )}
      {isHost && <Button size="lg" onClick={onBack}><RotateCcw aria-hidden />{t('mp.back')}</Button>}
    </div>
  );
}
