import { useId, useState } from 'react';
import { Check, Settings } from 'lucide-react';
import { useT, type Lang } from '../i18n';
import { ACCENTS, getAccent, setAccent, type Accent } from '../lib/accent';
import { Button } from './ui/button';
import { Dialog, DialogClose, DialogContent, DialogTrigger } from './ui/dialog';
import { inputClass } from './ui/input';
import { Label } from './ui/label';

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
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}a`}>{t('settings.accent')}</Label>
            <select
              id={`${id}a`} className={inputClass} value={accent}
              onChange={(e) => { const a = e.target.value as Accent; setAccent(a); setAccentState(a); }}
            >
              {ACCENTS.map((a) => <option key={a} value={a}>{t(`accent.${a}`)}</option>)}
            </select>
          </div>
          <div className="flex justify-end">
            <DialogClose asChild><Button variant="confirm"><Check aria-hidden />{t('settings.done')}</Button></DialogClose>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
