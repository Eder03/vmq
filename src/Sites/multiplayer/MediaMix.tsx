import { types, kinds, type Mix } from '../../../socketio-server/media';
import { useT } from '../../i18n';
import { Input } from '../../components/ui/input';

export default function MediaMix({
  value,
  onChange,
  total,
  loot,
}: {
  value: Mix;
  onChange: (m: Mix) => void;
  total: number;
  loot: boolean;
}) {
  const { t } = useT();
  const fixed = !loot && !!value.counts;
  function group(anime: boolean) {
    const selected = anime ? value.anime : value.types;
    const counts = anime ? value.animeCounts : value.counts;
    const target = anime ? value.counts?.anime : total;
    const sum = Object.values(counts ?? {}).reduce((a, b) => a + b, 0);
    const save = (keys: string[], numbers?: Record<string, number>) =>
      onChange(
        anime
          ? { ...value, anime: keys, animeCounts: numbers }
          : {
              ...value,
              types: keys,
              counts: numbers,
              animeCounts: keys.includes('anime') && numbers ? value.animeCounts : undefined,
            },
      );
    return (
      <fieldset className="space-y-2">
        <legend className="mb-2 font-semibold">{t(anime ? 'media.songs' : 'media.title')}</legend>
        {!loot && (!anime || fixed) && (
          <label className="flex items-center justify-between gap-2 text-small">
            {t('media.distribution')}
            <select
              aria-label={t('media.distribution')}
              className="rounded-md border border-line bg-surface-raised p-2"
              value={counts ? 'fixed' : 'random'}
              onChange={(e) =>
                save(
                  selected,
                  e.target.value === 'fixed'
                    ? Object.fromEntries(
                        selected.map((k, i) => [k, i ? 1 : Math.max(1, (target ?? 1) - selected.length + 1)]),
                      )
                    : undefined,
                )
              }
            >
              <option value="random">{t('media.random')}</option>
              <option value="fixed">{t('media.fixed')}</option>
            </select>
          </label>
        )}
        <div className="grid gap-2 sm:grid-cols-2">
          {(anime ? kinds : types).map((key) => {
            const checked = selected.includes(key);
            const label = t('media.' + key);
            return (
              <div
                key={key}
                className={
                  'flex min-h-11 items-center gap-1 rounded-md border px-2 ' +
                  (checked ? 'border-accent bg-accent/10' : 'border-line')
                }
              >
                <label className="flex flex-1 items-center gap-2 py-2 text-small">
                  <input
                    type="checkbox"
                    className="size-4 accent-accent"
                    checked={checked}
                    onChange={() => {
                      const next = checked ? selected.filter((k) => k !== key) : [...selected, key];
                      save(next, counts ? Object.fromEntries(next.map((k) => [k, counts[k] ?? 1])) : undefined);
                    }}
                  />
                  {label}
                </label>
                {checked && counts && (
                  <Input
                    className="h-9 w-16 px-1"
                    aria-label={t('media.count', { type: label })}
                    type="number"
                    min={1}
                    required
                    value={counts[key] || ''}
                    onChange={(e) => save(selected, { ...counts, [key]: Number(e.target.value) })}
                  />
                )}
              </div>
            );
          })}
        </div>
        {!selected.length ? (
          <p role="alert" className="text-small text-miss">
            {t('media.required')}
          </p>
        ) : counts ? (
          <p className={sum === target ? 'text-hit' : 'text-miss'} aria-live="polite">
            {sum} / {target} {t('mp.lobby.rounds')}
          </p>
        ) : null}
      </fieldset>
    );
  }
  return (
    <div className="space-y-4">
      {group(false)}
      {value.types.includes('anime') && group(true)}
    </div>
  );
}
