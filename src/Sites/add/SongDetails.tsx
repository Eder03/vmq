import Field from '../../components/Field';
import { useT } from '../../i18n';
import type { Details } from './types';

export default function SongDetails({
  mediaType,
  value,
  change,
}: {
  mediaType: string;
  value: Details;
  change: (patch: Partial<Details>) => void;
}) {
  const { t } = useT();
  const anime = mediaType === 'anime';
  const game = mediaType === 'game';
  return (
    <>
      {!game && (
        <div className={anime ? 'grid gap-3 sm:grid-cols-3' : ''}>
          <label className="grid gap-2 text-sm">
            {t('media.kind')}
            <select
              required
              aria-label={t('media.kind')}
              className="h-11 rounded-md border border-line bg-surface-raised px-3"
              value={value.songType}
              onChange={(e) => change({ songType: e.target.value })}
            >
              <option value="" disabled>
                {t('media.chooseKind')}
              </option>
              {(anime ? ['opening', 'ending', 'ost', 'insert'] : ['song', 'ost']).map((k) => (
                <option key={k} value={k}>
                  {k === 'ost' ? 'OST' : k[0].toUpperCase() + k.slice(1)}
                </option>
              ))}
            </select>
          </label>
          {anime &&
            (['season', 'number'] as const).map((k) => (
              <Field
                key={k}
                type="number"
                min={1}
                label={t('media.' + k)}
                value={value[k]}
                onChange={(e) => change({ [k]: e.target.value })}
              />
            ))}
        </div>
      )}
      {(game || (value.songType && value.songType !== 'ost')) && (
        <Field
          label={t('media.artist')}
          value={value.artists}
          onChange={(e) => change({ artists: e.target.value })}
        />
      )}
      {(game || value.songType === 'ost') && (
        <Field
          label={t('add.composers')}
          placeholder={t('add.composersPh')}
          value={value.composers}
          onChange={(e) => change({ composers: e.target.value })}
        />
      )}
    </>
  );
}
