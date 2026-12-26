import ChipSelect from '../../components/ChipSelect';
import Field from '../../components/Field';
import { Label } from '../../components/ui/label';
import { useT } from '../../i18n';
import { genres, platforms } from './options';
import type { GameInfo } from './types';

interface Props {
  editing?: boolean;
  children?: React.ReactNode;
  value: GameInfo;
  onChange: (value: GameInfo) => void;
}

// All game fields; used for "new game" and for editing an existing one.
export default function GameFields({ value, onChange, editing, children }: Props) {
  const { t } = useT();
  const game = value.mediaType === 'game';
  const text = (
    key: 'aliases' | 'releaseYear' | 'studio' | 'director' | 'game' | 'series' | 'publisher' | 'developer',
  ) => ({
    value: value[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...value, [key]: e.target.value }),
  });
  return (
    <div className="flex flex-col gap-4">
      <Field label={t('add.game')} placeholder={game ? t('add.gamePh') : undefined} required {...text('game')} />
      {children}
      <Field label={t('add.series')} placeholder={game ? t('add.seriesPh') : undefined} {...text('series')} />
      <Field label={t('media.aliases')} {...text('aliases')} />
      <Field type="number" min={1} max={9999} label={t('media.year')} {...text('releaseYear')} />
      {game ? (
        <>
          <Field label={t('add.publisher')} placeholder={t('add.publisherPh')} {...text('publisher')} />
          <Field label={t('add.developer')} placeholder={t('add.developerPh')} {...text('developer')} />
          <div className="flex flex-col gap-2">
            <Label>{t('add.platforms')}</Label>
            <ChipSelect
              label={t('add.platforms')}
              options={platforms}
              value={value.platforms}
              onChange={(p) => onChange({ ...value, platforms: p })}
            />
          </div>
        </>
      ) : (
        <>
          <Field label={t('media.studio')} {...text('studio')} />
          {(editing || value.mediaType === 'anime') && (
            <Field
              label={t(value.mediaType === 'anime' ? 'media.author' : 'media.director')}
              {...text('director')}
            />
          )}
        </>
      )}
      <div className="flex flex-col gap-2">
        <Label>{t('add.genres')}</Label>
        <ChipSelect
          label={t('add.genres')}
          options={
            game
              ? genres
              : [
                  'Action',
                  'Adventure',
                  'Comedy',
                  'Drama',
                  'Fantasy',
                  'Horror',
                  'Mystery',
                  'Romance',
                  'Sci-Fi',
                  'Slice of Life',
                  'Sports',
                  'Thriller',
                  'Animation',
                  'Documentary',
                  'Musical',
                  'History',
                ]
          }
          value={value.genres}
          onChange={(g) => onChange({ ...value, genres: g })}
        />
      </div>
    </div>
  );
}
