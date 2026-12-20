import type { ReactNode } from 'react';
import { Crown } from 'lucide-react';
import { useT } from '../i18n';
import { cn } from '../lib/utils';
import { Card } from './ui/card';

interface Props {
  skin: string;
  name: string;
  points?: number;
  host?: boolean;
  /** Short status under the name, e.g. the guess of this round. */
  badge?: { text: string; tone: 'hit' | 'miss' | 'neutral' };
  /** Show a "+1" flash. */
  gain?: boolean;
  children?: ReactNode;
}

const tone = { hit: 'text-hit', miss: 'text-miss', neutral: 'text-ink-muted' };

// Player card shared by solo (own stats) and multiplayer (lobby list).
export default function PlayerCard({ skin, name, points, host, badge, gain, children }: Props) {
  const { t } = useT();
  return (
    <Card className="relative flex min-h-24 items-center gap-4 px-4 py-2">
      <img src={skin} alt="" className="size-16 shrink-0 rounded-pill bg-surface-raised object-cover" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-semibold">{name}</span>
          {host && <Crown role="img" aria-label={t('mp.host')} className="size-4 shrink-0 text-gold" />}
        </div>
        {points !== undefined && <div className="font-hud text-hud tabular-nums">{points} <span className="text-small text-ink-muted">{t('hud.points')}</span></div>}
        {badge && <div className={cn('truncate text-small', tone[badge.tone])}>{badge.text}</div>}
        {children}
      </div>
      {gain && <span aria-hidden className="absolute top-2 right-3 animate-bounce font-hud text-hud text-hit">+1</span>}
    </Card>
  );
}
