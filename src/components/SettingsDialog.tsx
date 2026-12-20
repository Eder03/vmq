import { useId, useState } from 'react';
import { Check, Settings } from 'lucide-react';
import { useT, type Lang } from '../i18n';
import { ACCENTS, getAccent, setAccent, type Accent } from '../lib/accent';
import { Button } from './ui/button';
import { Dialog, DialogClose, DialogContent, DialogTrigger } from './ui/dialog';
import { inputClass } from './ui/input';
import { Label } from './ui/label';

// Full class names so Tailwind generates them.
const SWATCH: Record<Accent, string> = { cyan: 'bg-pulse', red: 'bg-signal', purple: 'bg-volt', green: 'bg-hit', orange: 'bg-streak' };

// Gear in the header: language and accent color, applied immediately and kept in localStorage.
export default function SettingsDialog() {
  const { t, lang, setLang } = useT();
  const [accent, setAccentState] = useState<Accent>(getAccent);
  const id = useId();

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t('nav.settings')}><Settings aria-hidden /></Button>
      </DialogTrigger>
      <DialogContent title={t('nav.settings')}>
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
                  className="flex h-11 cursor-pointer items-center gap-2 rounded-pill border border-line px-3 has-checked:border-ink has-focus-visible:outline-2 has-focus-visible:outline-accent"
                >
                  <input
                    type="radio" name={`${id}a`} value={a} checked={accent === a} className="sr-only"
                    onChange={() => { setAccent(a); setAccentState(a); }}
                  />
                  <span aria-hidden className={`size-5 rounded-pill ${SWATCH[a]}`} />
                  <span className="text-small">{t(`accent.${a}`)}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="flex justify-end">
            <DialogClose asChild><Button variant="confirm"><Check aria-hidden />{t('settings.done')}</Button></DialogClose>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
