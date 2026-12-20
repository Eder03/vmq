import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import { Crown, Disc3, Swords, Trophy, Shield, Zap, Copy, Heart } from 'lucide-react';
import type { Arena, Move } from '../../socketio-server/arena';
import { SOCKET_URL } from '../config';
import { useT } from '../i18n';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import SongPlayer from '../components/SongPlayer';
import Board, { Legend, colors } from './royale/Board';

function Rules() {
  const { t } = useT();
  return (
    <div className="space-y-4 text-small text-ink-muted">
      <p>{t('br.rules')}</p>
      <p>{t('br.how')}</p>
      <Legend />
      <p>{t('br.effects')}</p>
      <p>{t('br.points')}</p>
    </div>
  );
}

export default function Royale() {
  const { t } = useT();
  const socket = useRef<Socket | null>(null);
  const [s, setState] = useState<Arena | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [id, setId] = useState('');
  const [pick, setPick] = useState('');
  const [volume, setVolume] = useState(20);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [copied, setCopied] = useState(false);
  const leave = useCallback(() => {
    socket.current?.disconnect();
    socket.current = null;
    setState(null);
    setPending(false);
    setPick('');
    setCopied(false);
    setError('');
  }, []);
  useEffect(
    () => () => {
      socket.current?.disconnect();
      socket.current = null;
    },
    [],
  );
  const move = useCallback((m: Move) => socket.current?.emit('move', m), []);
  function enter() {
    if (!name.trim()) {
      setError('invalid');
      return;
    }
    leave();
    setPending(true);
    const c = io(SOCKET_URL + '/royale', { reconnection: false, timeout: 15000 });
    socket.current = c;
    const fail = (reason: string) => {
      if (socket.current === c) {
        socket.current = null;
        c.disconnect();
        setPending(false);
        setState(null);
        setError(reason);
      }
    };
    c.on('connect_error', () => fail('offline'));
    c.on('disconnect', (reason) => {
      if (reason !== 'io client disconnect') fail('offline');
    });
    c.on('unavailable', () => setError('unavailable'));
    c.on('connect', () => {
      setId(c.id!);
      c.timeout(6000).emit('enter', { name, code }, (err: Error | null, problem?: string) => {
        if (err || problem) fail(problem || 'offline');
      });
    });
    c.on('arena', (next: Arena) => {
      setPending(false);
      if (next.phase !== 'quiz') setPick('');
      if (next.phase === 'hunt') setError('');
      setState(next);
    });
  }
  const title = (
    <h1 className="flex items-center gap-3 font-display text-title">
      <Swords className="text-accent" aria-hidden />
      Battle Royale
    </h1>
  );
  const problem = error && (
    <p role="alert" className="text-miss">
      {t('br.' + error)}
    </p>
  );
  if (!s)
    return (
      <div className="mx-auto grid max-w-4xl items-center gap-6 py-6 md:grid-cols-2 md:py-16">
        <div className="space-y-5">
          {title}
          <p className="text-xl font-semibold text-accent">{t('br.intro')}</p>
          <Rules />
        </div>
        <Card className="overflow-hidden">
          <div
            aria-hidden
            className="relative mb-6 grid h-36 place-items-center overflow-hidden rounded-md border border-line bg-[radial-gradient(circle,#244768,#10182d)] text-[#ffdf99]"
          >
            {[72, 106, 134, 196].map((d) => (
              <span
                key={d}
                style={{ width: d, height: d }}
                className="absolute rounded-full border border-dashed border-[#88d8ff66]"
              />
            ))}
            <Disc3 size={66} />
            <Shield className="absolute left-[17%] top-6 text-[#78caff]" />
            <Zap className="absolute right-[15%] bottom-7" />
            <Heart className="absolute bottom-5 left-[22%] text-[#ff8698]" />
          </div>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              enter();
            }}
          >
            <label className="grid gap-1">
              {t('br.name')}
              <Input required maxLength={24} value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="grid gap-1">
              {t('br.code')}
              <Input
                inputMode="numeric"
                pattern="[0-9]{6}"
                placeholder="– – – – – –"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.trim())}
              />
            </label>
            {problem}
            <Button type="submit" className="w-full" disabled={pending}>
              {t(pending ? 'br.connecting' : code ? 'br.join' : 'br.create')}
            </Button>
          </form>
        </Card>
      </div>
    );
  const me = s.players.find((p) => p.id === id);
  const host = s.players[0]?.id === id;
  const ranked = [...s.players].sort((a, b) => b.points - a.points);
  const podium = s.phase === 'end';
  const lobby = s.phase === 'lobby';
  const hunting = s.phase === 'hunt';
  const reveal = s.phase === 'reveal';
  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {title}
        <Button variant="secondary" size="sm" onClick={leave}>
          {t('br.leave')}
        </Button>
      </div>
      {problem}
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-line bg-surface px-4 py-2">
            <h2 className="font-display text-lg">{t('br.' + s.phase)}</h2>
            {s.round > 0 && (
              <span className="font-hud">
                {t('hud.round')} {s.round}/5
              </span>
            )}
            {s.seconds > 0 && (
              <strong className="font-hud text-2xl tabular-nums text-accent">{s.seconds}s</strong>
            )}
          </div>
          {(lobby || podium) && (
            <Card className="space-y-5">
              {lobby ? (
                <div className="flex flex-wrap items-center gap-3">
                  <span>{t('br.room')}</span>
                  <strong className="font-hud text-3xl tracking-widest">{s.code}</strong>
                  {navigator.clipboard && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(s.code);
                          setCopied(true);
                        } catch {
                          setCopied(false);
                        }
                      }}
                    >
                      <Copy aria-hidden />
                      {t(copied ? 'br.copied' : 'br.copy')}
                    </Button>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-3 text-2xl text-accent">
                  <Trophy aria-hidden />
                  {t('br.winner')} ·{' '}
                  {ranked
                    .filter((p) => p.points === ranked[0].points)
                    .map((p) => p.name)
                    .join(' & ')}
                </div>
              )}
              {host ? (
                <Button onClick={() => socket.current?.emit('launch')}>
                  {t(podium ? 'br.again' : 'br.start')}
                </Button>
              ) : (
                <p>{t('br.guest')}</p>
              )}
              {lobby && <Rules />}
            </Card>
          )}
          {hunting && me && (
            <>
              <div className="flex flex-wrap items-center gap-3 font-hud">
                <span className="text-hit">♥ {me.hp} HP</span>
                <span>
                  {t('hud.points')} {me.points}
                </span>
                <span>
                  {t('br.bag')} ×{me.bag.length}
                </span>
                {!!me.shield && (
                  <span>
                    ◈ {t('br.shield')} {Math.ceil(me.shield / 10)}s
                  </span>
                )}
                {!!me.boost && (
                  <span>
                    ϟ {t('br.boost')} {Math.ceil(me.boost / 10)}s
                  </span>
                )}
              </div>
              <Board state={s} id={id} move={move} />
              <div aria-label={t('br.pool')} className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {s.options.map((n, i) => (
                  <div
                    key={n}
                    className={
                      'rounded-md border bg-surface p-2 text-small ' +
                      (me.bag.includes(n) ? 'border-hit text-hit' : 'border-line')
                    }
                  >
                    <b className="mr-2 text-accent">{i + 1}</b>
                    {n}
                    {me.bag.includes(n) && ' ✓'}
                  </div>
                ))}
              </div>
              <Legend />
            </>
          )}
          {s.video && (
            <Card className="space-y-4">
              <div
                className={reveal ? 'mx-auto flex aspect-video w-full max-w-sm justify-center' : undefined}
              >
                <SongPlayer
                  key={s.round}
                  src={s.video}
                  visible={reveal}
                  volume={volume}
                  onPlaying={() => socket.current?.emit('ready')}
                />
              </div>
              {reveal ? (
                <div className="space-y-2 text-center">
                  <h2 className="font-display text-title">{s.answer}</h2>
                  <p>{s.song}</p>
                  <p>
                    {me?.pick || t('br.no')} · +{me?.gain}
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex justify-center text-accent">
                    <Disc3 size={88} className="motion-safe:animate-[spin_5s_linear_infinite]" />
                  </div>
                  <p className="text-center text-small text-ink-muted">{t('br.choose')}</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {s.options.map((n, i) => (
                      <Button
                        key={n}
                        disabled={s.phase !== 'quiz'}
                        aria-pressed={pick === n}
                        variant={pick === n ? 'primary' : 'secondary'}
                        className="h-auto min-h-14 whitespace-normal px-3 py-2"
                        onClick={() =>
                          socket.current?.emit('pick', n, (accepted: string) => setPick(accepted))
                        }
                      >
                        {i + 1} · {n}
                        {me?.bag.includes(n) && <Disc3 aria-label={t('br.bag')} />}
                      </Button>
                    ))}
                  </div>
                </>
              )}
              <label className="flex items-center justify-center gap-3">
                {t('hud.volume')}
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={volume}
                  onChange={(e) => setVolume(+e.target.value)}
                />
                {volume}%
              </label>
            </Card>
          )}
        </div>
        <Card className="min-w-0 space-y-3 p-4">
          <h2 className="font-display">{t('br.scores')}</h2>
          <ol className="space-y-3">
            {ranked.map((p) => (
              <li key={p.id} className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className="size-3 shrink-0 rounded-full"
                    style={{ background: colors[s.players.indexOf(p)] }}
                  />
                  <span className="truncate font-semibold">{p.name}</span>
                  {p.id === id && <small>{t('br.you')}</small>}
                  {p.bot && <small>BOT</small>}
                  {p === s.players[0] && lobby && <Crown size={16} />}
                  <b className="ml-auto font-hud tabular-nums">{p.points}</b>
                </div>
                {!lobby && !podium && (
                  <div className="h-1.5 overflow-hidden rounded-full bg-surface-raised">
                    <div className="h-full bg-hit" style={{ width: p.hp + '%' }} />
                  </div>
                )}
                {reveal && (
                  <p className="text-small">
                    {p.pick || t('br.no')} · +{p.gain}
                  </p>
                )}
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </div>
  );
}
