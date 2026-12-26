import SongDetails from './SongDetails';
import { useState, type ReactNode } from 'react';
import Field from '../../components/Field';
import { Button } from '../../components/ui/button';
import { Check, X } from 'lucide-react';
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '../../components/ui/dialog';
import { useT } from '../../i18n';
import GameFields from './GameFields';
import type { GameInfo, SongRow } from './types';

interface Props<T> {
  title: string;
  trigger: ReactNode;
  initial: T;
  onSave: (value: T) => Promise<boolean>;
  children: (value: T, set: (v: T) => void) => ReactNode;
}

// One dialog for both edit features (game info, song); closes only after a successful save.
function EditDialog<T>({ title, trigger, initial, onSave, children }: Props<T>) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(initial);
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) setValue(initial);
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent title={title} side="bottom">
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            void onSave(value).then((ok) => ok && setOpen(false));
          }}
        >
          {children(value, setValue)}
          <div className="flex flex-wrap justify-end gap-3">
            <DialogClose asChild>
              <Button type="button" variant="cancel">
                <X aria-hidden />
                {t('add.cancel')}
              </Button>
            </DialogClose>
            <Button type="submit" variant="confirm">
              <Check aria-hidden />
              {t('add.save')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function EditGameDialog({ game, onSave }: { game: GameInfo; onSave: (g: GameInfo) => Promise<boolean> }) {
  const { t } = useT();
  return (
    <EditDialog
      title={t('add.editGame')}
      trigger={
        <Button variant="secondary" size="sm">
          {t('add.editGame')}
        </Button>
      }
      initial={game}
      onSave={onSave}
    >
      {(v, set) => <GameFields editing value={v} onChange={set} />}
    </EditDialog>
  );
}

export function EditSongDialog({
  mediaType,
  song,
  onSave,
}: {
  mediaType: string;
  song: SongRow;
  onSave: (s: SongRow) => Promise<boolean>;
}) {
  const { t } = useT();
  return (
    <EditDialog
      title={t('add.editSong')}
      trigger={
        <Button variant="ghost" size="sm">
          {t('add.edit')}
        </Button>
      }
      initial={song}
      onSave={onSave}
    >
      {(v, set) => (
        <>
          <Field label={t('add.songname')} value={v.name} onChange={(e) => set({ ...v, name: e.target.value })} />
          <Field label={t('add.id')} value={v.link} onChange={(e) => set({ ...v, link: e.target.value })} />
          <SongDetails mediaType={mediaType} value={v} change={(patch) => set({ ...v, ...patch })} />
          <label className="flex items-center gap-3 text-ink">
            <input
              type="checkbox"
              className="size-5 accent-accent"
              checked={v.approved}
              onChange={(e) => set({ ...v, approved: e.target.checked })}
            />
            {t('add.approved')}
          </label>
        </>
      )}
    </EditDialog>
  );
}
