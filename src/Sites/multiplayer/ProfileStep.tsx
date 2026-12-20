import { useId, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useT } from '../../i18n';
import { cn } from '../../lib/utils';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';

export interface Skin { url: string; name: string }
const PER_PAGE = 6;

interface Props {
  skins: Skin[];
  skin: string;
  onSkin: (url: string) => void;
  username: string;
  onUsername: (name: string) => void;
  onConfirm: () => void;
}

// Step 1: pick a skin (paged) and a username.
export default function ProfileStep({ skins, skin, onSkin, username, onUsername, onConfirm }: Props) {
  const { t } = useT();
  const id = useId();
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(skins.length / PER_PAGE));
  const shown = skins.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <Card className="mx-auto w-full max-w-2xl space-y-6">
      <h1 className="font-display text-title">{t('mp.profile.title')}</h1>
      <ul aria-label={t('mp.skins')} className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {shown.map((s) => (
          <li key={s.url}>
            <button
              type="button" aria-pressed={skin === s.url} onClick={() => onSkin(s.url)}
              className={cn('w-full overflow-hidden rounded-md border-2 bg-surface-raised text-left', skin === s.url ? 'border-hit' : 'border-line')}
            >
              <img src={s.url} alt={s.name} className="aspect-[5/3] w-full object-contain p-1" />
              <span className="block truncate px-3 py-2 text-small">{s.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-center gap-3">
        <Button variant="ghost" size="icon" aria-label={t('mp.prev')} disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft aria-hidden /></Button>
        <span className="text-small text-ink-muted">{t('mp.page', { page, pages })}</span>
        <Button variant="ghost" size="icon" aria-label={t('mp.next')} disabled={page >= pages} onClick={() => setPage(page + 1)}><ChevronRight aria-hidden /></Button>
      </div>
      <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); onConfirm(); }}>
        <Label htmlFor={id}>{t('mp.username')}</Label>
        <Input id={id} value={username} onChange={(e) => onUsername(e.target.value)} />
        <Button type="submit" className="mt-2">{t('mp.confirm')}</Button>
      </form>
    </Card>
  );
}
