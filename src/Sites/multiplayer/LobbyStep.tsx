import { useId, useState } from 'react';
import { Lock } from 'lucide-react';
import { useT } from '../../i18n';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';

export interface Lobby { name: string; playerCount: number; hasPassword: boolean }

interface Props {
  lobbies: Lobby[];
  onCreate: (v: { roomName: string; password: string; rounds: string }) => void;
  onJoin: (roomName: string, password: string) => void;
}

// Step 2: create a lobby or join one of the open lobbies.
export default function LobbyStep({ lobbies, onCreate, onJoin }: Props) {
  const { t } = useT();
  const id = useId();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [rounds, setRounds] = useState('20');
  const [joinPw, setJoinPw] = useState('');
  const [missing, setMissing] = useState(false);

  return (
    <div className="mx-auto grid w-full max-w-4xl gap-6 md:grid-cols-2">
      <Card>
        <form
          className="space-y-4"
          onSubmit={(e) => { e.preventDefault(); if (!name) return setMissing(true); setMissing(false); onCreate({ roomName: name, password, rounds }); }}
        >
          <h2 className="font-display text-title">{t('mp.lobby.create')}</h2>
          <div className="space-y-1">
            <Label htmlFor={`${id}n`}>{t('mp.lobby.name')}</Label>
            <Input id={`${id}n`} placeholder={t('mp.lobby.namePlaceholder')} value={name} onChange={(e) => setName(e.target.value)} />
            {missing && <p role="alert" className="text-small text-miss">{t('mp.lobby.needName')}</p>}
          </div>
          <div className="space-y-1">
            <Label htmlFor={`${id}p`}>{t('mp.lobby.password')}</Label>
            <Input id={`${id}p`} type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label htmlFor={`${id}r`}>{t('mp.lobby.rounds')}</Label>
            <Input id={`${id}r`} type="number" min={1} value={rounds} onChange={(e) => setRounds(e.target.value)} />
          </div>
          <Button type="submit" className="w-full">{t('mp.lobby.createJoin')}</Button>
        </form>
      </Card>
      <Card className="space-y-4">
        <h2 className="font-display text-title">{t('mp.lobby.available')}</h2>
        {lobbies.length === 0 ? <p className="text-ink-muted">{t('mp.lobby.none')}</p> : (
          <ul className="space-y-3">
            {lobbies.map((l) => (
              <li key={l.name} className="flex flex-wrap items-center gap-3 rounded-md border border-line bg-surface-raised p-3">
                <div className="min-w-0 flex-1">
                  <strong className="break-words">{l.name}</strong>
                  <span className="ml-2 text-small text-ink-muted">{t('mp.lobby.players', { n: l.playerCount })}</span>
                </div>
                {l.hasPassword && (
                  <>
                    <Lock className="size-4 text-ink-muted" aria-hidden />
                    <Input className="w-28" type="password" aria-label={t('mp.lobby.joinPassword', { name: l.name })} onChange={(e) => setJoinPw(e.target.value)} />
                  </>
                )}
                <Button size="sm" onClick={() => onJoin(l.name, joinPw)}>{t('mp.lobby.join')}</Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
