import { CheckCircle2, XCircle } from 'lucide-react';
import { useT } from '../i18n';
import { Card } from './ui/card';

export interface Result {
  game: string;
  series?: string;
  song?: string;
  collectors?: string[];
  /** Whether the player guessed right; leave out when unknown. */
  correct?: boolean;
}

// Reveal card of the last round. The live region is always mounted so screen readers announce changes.
export default function RoundResult({ result }: { result: Result | null }) {
  const { t } = useT();
  return (
    <div aria-live="polite">
      {result && (
        <Card className="space-y-1 px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl">{t('result.title')}</h2>
            {result.correct === true && (
              <span className="flex items-center gap-1 font-semibold text-hit"><CheckCircle2 className="size-5" aria-hidden />{t('result.hit')}</span>
            )}
            {result.correct === false && (
              <span className="flex items-center gap-1 font-semibold text-miss"><XCircle className="size-5" aria-hidden />{t('result.miss')}</span>
            )}
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 break-words">
            <dt className="text-ink-muted">{t('result.game')}</dt><dd className="font-semibold">{result.game}</dd>
            {result.series && <><dt className="text-ink-muted">{t('result.series')}</dt><dd>{result.series}</dd></>}
            {result.song && <><dt className="text-ink-muted">{t('result.song')}</dt><dd>{result.song}</dd></>}
            {result.collectors?.length ? (
              <>
                <dt className="text-ink-muted">{t('result.collectors')}</dt>
                <dd className="min-w-0 wrap-anywhere">{result.collectors.join(', ')}</dd>
              </>
            ) : null}
          </dl>
        </Card>
      )}
    </div>
  );
}
