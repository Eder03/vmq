import ChipSelect from '../../components/ChipSelect';
import Field from '../../components/Field';
import { Label } from '../../components/ui/label';
import { useT } from '../../i18n';
import { genres, platforms } from './options';
import type { GameInfo } from './types';

interface Props {
  value: GameInfo;
  onChange: (value: GameInfo) => void;
}

// All game fields; used for "new game" and for editing an existing one.
export default function GameFields({ value, onChange }: Props) {
  const { t } = useT();
  const text = (key: 'game' | 'series' | 'publisher' | 'developer') => ({
    value: value[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...value, [key]: e.target.value }),
  });
  return (
    <div className="flex flex-col gap-4">
      <Field label={t('add.game')} placeholder={t('add.gamePh')} required {...text('game')} />
      <Field label={t('add.series')} placeholder={t('add.seriesPh')} required {...text('series')} />
      <Field label={t('add.publisher')} placeholder={t('add.publisherPh')} {...text('publisher')} />
      <Field label={t('add.developer')} placeholder={t('add.developerPh')} {...text('developer')} />
      <div className="flex flex-col gap-2">
        <Label>{t('add.platforms')}</Label>
        <ChipSelect label={t('add.platforms')} options={platforms} value={value.platforms} onChange={(p) => onChange({ ...value, platforms: p })} />
      </div>
      <div className="flex flex-col gap-2">
        <Label>{t('add.genres')}</Label>
        <ChipSelect label={t('add.genres')} options={genres} value={value.genres} onChange={(g) => onChange({ ...value, genres: g })} />
      </div>
    </div>
  );
}
