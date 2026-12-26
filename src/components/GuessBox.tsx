import type { Choice } from '../lib/titles';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Command } from 'cmdk';
import Fuse from 'fuse.js';
import { Check, Search } from 'lucide-react';
import { useT } from '../i18n';
import { cn } from '../lib/utils';

interface Props {
  options: string[] | Choice[];
  onSubmit: (value: string) => void;
  /** Set by the parent after a submit; reset it for the next round. */
  locked?: boolean;
  label?: string;
  /** Focus the box whenever it is (un)locked for a new round. */
  focusOnRound?: boolean;
}

// Core input (DESIGN.md, Guess Box). Also used to pick a game in the add flow.
export default function GuessBox({ options, onSubmit, locked = false, label, focusOnRound }: Props) {
  const { t } = useT();
  const id = useId();
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (focusOnRound && !locked) inputRef.current?.focus({ preventScroll: true }); }, [focusOnRound, locked]);
  const [wasLocked, setWasLocked] = useState(locked);
  if (locked !== wasLocked) {
    // New round: parent unlocked, start empty again.
    setWasLocked(locked);
    if (!locked) { setQuery(''); setPicked(''); }
  }
  const fuse = useMemo(() => new Fuse(options.map(o=>typeof o==='string'?{id:o,label:o}:o), { keys:['label','aliases'], threshold: 0.4, ignoreLocation: true }), [options]);
  const matches = query.trim() ? fuse.search(query, { limit: 8 }).map((r) => r.item) : [];

  const submit = ({label:value,id}: Choice) => {
    setPicked(value);
    setQuery(value);
    onSubmit(id);
  };

  return (
    <Command shouldFilter={false} label={label ?? t('guess.label')} className={cn('relative w-full', focusOnRound && 'min-h-20')}>
      <label htmlFor={id} className="sr-only">{label ?? t('guess.label')}</label>
      <div
        className={cn(
          'flex h-14 items-center gap-3 rounded-pill border border-line bg-surface-raised px-5 focus-within:border-accent',
          locked && 'opacity-70',
        )}
      >
        {locked ? <Check className="size-5 text-hit" aria-hidden /> : <Search className="size-5 text-ink-muted" aria-hidden />}
        <Command.Input
          id={id}
          value={locked ? picked : query}
          onValueChange={setQuery}
          onClick={() => { if (focusOnRound && query === picked) setQuery(''); }}
          disabled={locked}
          ref={inputRef}
          placeholder={t('guess.placeholder')}
          onKeyDown={(e) => e.key === 'Escape' && setQuery('')}
          className="h-full w-full bg-transparent text-ink placeholder:text-ink-muted focus-visible:shadow-none focus-visible:outline-none"
        />
      </div>
      {(locked || focusOnRound) && picked && <p className="mt-1 truncate text-small text-ink-muted">{t(locked ? 'guess.locked' : 'guess.current', { game: picked })}</p>}
      {!locked && query !== picked && query.trim() && (
        <Command.List className="absolute inset-x-0 top-full z-30 mt-2 max-h-80 overflow-y-auto rounded-md border border-line bg-surface-raised p-1">
          <Command.Empty className="px-4 py-3 text-ink-muted">{t('guess.empty')}</Command.Empty>
          {matches.map((game) => (
            <Command.Item
              key={game.id}
              value={game.id}
              onSelect={() => submit(game)}
              className="cursor-pointer rounded-sm px-4 py-3 data-[selected=true]:bg-accent/15 data-[selected=true]:text-ink"
            >
              {game.label}
            </Command.Item>
          ))}
        </Command.List>
      )}
    </Command>
  );
}
