import { useId } from 'react';
import { Check, Settings } from 'lucide-react';
import { useT, type Lang } from '../i18n';
import { ACCENTS, type Accent } from '../lib/accent';
import { Button } from './ui/button';
import { Dialog, DialogClose, DialogContent, DialogTrigger } from './ui/dialog';
import { inputClass } from './ui/input';
import { Label } from './ui/label';

// Full class names so Tailwind generates them.
const SWATCH: Record<Accent, string> = { blue: 'bg-pulse', red: 'bg-signal', purple: 'bg-volt', green: 'bg-hit', orange: 'bg-streak', genshin: 'moon-swatch', kh2: 'kh-swatch', neon: 'neon-swatch' };

// Gear in the header: language and accent color, applied immediately and kept in localStorage.
export default function SettingsDialog({ accent, onAccent, mondstadt, onMondstadt, buttonSound, onButtonSound }: {
  accent: Accent;
  onAccent: (value: Accent) => void;
  mondstadt: boolean;
  onMondstadt: (enabled: boolean) => void;
  buttonSound: boolean;
  onButtonSound: (enabled: boolean) => void;
}) {
  const { t, lang, setLang } = useT();
  const id = useId();

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t('nav.settings')}><Settings aria-hidden /></Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto" title={t('nav.settings')}>
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}l`}>{t('settings.language')}</Label>
            <select id={`${id}l`} className={inputClass} value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
              <option value="en">English</option>
              <option value="de">Deutsch</option>
            </select>
          </div>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-small font-semibold text-ink-muted">{t('settings.accent')}</legend>
            <div className="flex flex-wrap gap-2">
              {ACCENTS.map((a) => (
                <label
                  key={a}
                  data-scheme={a} className="flex h-11 cursor-pointer items-center gap-2 rounded-pill border border-line px-3 has-checked:border-ink has-focus-visible:outline-2 has-focus-visible:outline-accent"
                >
                  <input
                    type="radio" name={`${id}a`} value={a} checked={accent === a} className="sr-only"
                    onChange={() => onAccent(a)}
                  />
                  <span aria-hidden className={`size-5 rounded-pill ${SWATCH[a]}`} />
                  <span className="text-small">{t(`accent.${a}`)}</span>
                </label>
              ))}
            </div>
          </fieldset>
          {(accent === 'kh2' || accent === 'genshin') && (
            <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 font-semibold">
              {accent === 'kh2' ? 'Button-Sound' : '3D Mondstadt'}
              <input type="checkbox" role="switch" checked={accent === 'kh2' ? buttonSound : mondstadt}
                onChange={e => (accent === 'kh2' ? onButtonSound : onMondstadt)(e.target.checked)}
                className="h-6 w-11 cursor-pointer appearance-none rounded-full border border-line bg-surface-raised p-0.5 checked:bg-accent after:block after:size-[18px] after:rounded-full after:bg-ink checked:after:translate-x-5 checked:after:bg-void" />
            </label>
          )}
          <div className="flex justify-end">
            <DialogClose asChild><Button variant="confirm"><Check aria-hidden />{t('settings.done')}</Button></DialogClose>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
