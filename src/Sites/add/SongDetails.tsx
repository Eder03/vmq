import Field from '../../components/Field';
import { useT } from '../../i18n';
import type { Details } from './types';

export default function SongDetails({
  anime,
  value,
  change,
}: {
  anime: boolean;
  value: Details;
  change: (patch: Partial<Details>) => void;
}) {
  const { t } = useT();
  return (
    <>
      <Field
        label={t('media.artist')}
        value={value.artists}
        onChange={(e) => change({ artists: e.target.value })}
      />
      {anime && (
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="grid gap-2 text-sm">
            {t('media.kind')}
            <select
              className="h-11 rounded-md border border-line bg-surface-raised px-3"
              value={value.songType}
              onChange={(e) => change({ songType: e.target.value })}
            >
              {['opening', 'ending', 'ost', 'insert'].map((k) => (
                <option key={k} value={k}>
                  {k === 'ost' ? 'OST' : k[0].toUpperCase() + k.slice(1)}
                </option>
              ))}
            </select>
          </label>
          {(['season', 'number'] as const).map((k) => (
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
    </>
  );
}
