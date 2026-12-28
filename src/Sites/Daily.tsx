import { useEffect, useRef, useState } from 'react';
import YouTube, { type YouTubePlayer, type YouTubeEvent } from 'react-youtube';
import { Play, SkipForward, RefreshCw } from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../config';
import { useT } from '../i18n';
import { choices, type Title } from '../lib/titles';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import GuessBox from '../components/GuessBox';
import ProfileStep, { type Skin } from './multiplayer/ProfileStep';

type Row = { name: string; skin: string; results: number[]; points: number };
type Run = Row & {
  step: number;
  revision: number;
  stages: number[];
  link?: string;
  answers: { name: string; title: string }[];
  board: Row[];
};
type State = { day: string; run?: Run };
function identity() {
  const read = () => document.cookie.match(/(?:^|; )vmqdle=([a-f0-9-]{36})(?:;|$)/)?.[1];
  if (!read()) document.cookie = 'vmqdle=' + crypto.randomUUID() + '; Max-Age=31536000; Path=/; SameSite=Lax';
  return read();
}
function Clip({ link, seconds, de }: { link: string; seconds: number; de: boolean }) {
  const player = useRef<YouTubePlayer | null>(null);
  const timer = useRef(0);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [volume, setVolume] = useState(() => Number(localStorage.getItem('dailyVolume') ?? 25));
  useEffect(() => () => clearTimeout(timer.current), []);
  function play() {
    setFailed(false);
    setPlaying(true);
    player.current?.setVolume(volume);
    player.current?.loadVideoById({ videoId: link, startSeconds: 10, endSeconds: 10 + seconds });
    timer.current = window.setTimeout(() => {
      player.current?.pauseVideo();
      setPlaying(false);
      setFailed(true);
    }, 12000);
  }
  return (
    <>
      <div className="pointer-events-none absolute size-px overflow-hidden opacity-0" aria-hidden>
        <YouTube
          opts={{ width: 320, height: 200, playerVars: { playsinline: 1, controls: 0, disablekb: 1 } }}
          onReady={(e: YouTubeEvent) => {
            player.current = e.target;
            setReady(true);
          }}
          onPlay={(e: YouTubeEvent<number>) => {
            clearTimeout(timer.current);
            timer.current = window.setTimeout(() => {
              e.target.pauseVideo();
              setPlaying(false);
            }, seconds * 1000);
          }}
          onEnd={() => {
            clearTimeout(timer.current);
            setPlaying(false);
          }}
          onError={() => {
            clearTimeout(timer.current);
            setFailed(true);
            setPlaying(false);
          }}
        />
      </div>
      <Button size="lg" className="mx-auto flex" disabled={!ready || playing} onClick={play}>
        <Play />
        {playing ? '…' : de ? 'Anhören' : 'Listen'}
      </Button>
      <input
        type="range"
        className="mx-auto block accent-accent"
        aria-label={de ? 'Lautstärke' : 'Volume'}
        value={volume}
        onChange={(e) => {
          setVolume(+e.target.value);
          localStorage.setItem('dailyVolume', e.target.value);
          player.current?.setVolume(+e.target.value);
        }}
      />
      {failed && <p role="alert">{de ? 'Wiedergabe fehlgeschlagen' : 'Playback failed'}</p>}
    </>
  );
}

export default function Daily() {
  const { t, lang } = useT();
  const de = lang === 'de';
  const [state, setState] = useState<State>();
  const [name, setName] = useState('');
  const [skin, setSkin] = useState('');
  const [skins, setSkins] = useState<Skin[]>([]);
  const [titles, setTitles] = useState<Title[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const sequence = useRef(0);
  const run = state?.run;
  const fail = de ? 'Laden fehlgeschlagen. Bitte erneut versuchen.' : 'Could not load. Please retry.';
  async function sync(action: Record<string, unknown> = {}) {
    const ticket = ++sequence.current;
    setBusy(true);
    setError('');
    try {
      const token = identity();
      if (!token) throw Error('cookies');
      const { data } = await axios.post<State>(API_URL + '/daily', { token, day: state?.day, ...action });
      if (ticket !== sequence.current) return;
      setState(data);
      if (data.run && !data.run.link)
        document.cookie = 'vmqdleDone=' + data.day + '; Path=/; Max-Age=86400; SameSite=Lax';
    } catch {
      if (ticket === sequence.current) setError(fail);
    } finally {
      if (ticket === sequence.current) setBusy(false);
    }
  }
  useEffect(() => {
    const initial = window.setTimeout(() => void sync(), 0);
    axios
      .get<Skin[]>('https://raw.githubusercontent.com/Eder03/vmq_skins/main/skins.json')
      .then((r) => setSkins(r.data))
      .catch(() => setSkins([1, 2, 3].map((i) => ({ url: '/skins/' + i + '.png', name: 'VMQ ' + i }))));
    axios
      .get<Title[]>(API_URL + '/getGames')
      .then((r) => setTitles(r.data))
      .catch(() => setError(fail));
    return () => clearTimeout(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const clock = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Vienna', dateStyle: 'short' });
    let last = clock.format();
    const tick = () => {
      const today = clock.format();
      if (today !== last) {
        last = today;
        window.location.reload();
      }
    };
    const interval = setInterval(tick, 1000);
    window.addEventListener('focus', tick);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', tick);
    };
  }, []);
  const time = (s: number) => s.toLocaleString(lang) + ' s';
  const miss = de ? 'Nicht geschafft' : 'Missed';
  const score = (n: number) => (n && run ? time(run.stages[run.stages.length - n]) : miss);
  const send = (guess: string) => sync({ guess, revision: run?.revision });
  return (
    <section className="mx-auto w-full max-w-4xl space-y-5 py-4 text-center">
      <header>
        <h1 className="font-display text-4xl font-bold">VMQdle</h1>
        <p className="text-small text-ink-muted">
          {state?.day} · {de ? '3 Runden · Täglich um 00:00 Uhr (Wien)' : '3 rounds · Daily at midnight (Vienna)'}
        </p>
      </header>
      {error && (
        <p role="alert">
          {error}{' '}
          <Button onClick={() => window.location.reload()}>
            <RefreshCw />
            {de ? 'Neu laden' : 'Reload'}
          </Button>
        </p>
      )}
      {state && !run && (
        <div className="text-left">
          <ProfileStep
            {...{ skins, skin, username: name }}
            onUsername={setName}
            onSkin={setSkin}
            onConfirm={() => {
              if (!skin || !name.trim() || name.trim().length > 32) {
                setError(
                  de
                    ? 'Bitte Skin und Namen (max. 32 Zeichen) wählen.'
                    : 'Choose a skin and name (max. 32 characters).',
                );
                return;
              }
              if (!busy) void sync({ name, skin });
            }}
          />
        </div>
      )}
      {run && (
        <>
          {run.link ? (
            <Card className="mx-auto max-w-xl space-y-5">
              <div className="flex items-center justify-between font-semibold">
                <span>
                  {de ? 'Runde' : 'Round'} {run.results.length + 1}/3
                </span>
                <span>{run.points} / 15</span>
              </div>
              <p>
                {de
                  ? 'Aus welchem Spiel, Anime, Film oder welcher Serie stammt der Song?'
                  : 'Which game, anime, movie or series is this from?'}
              </p>
              <div className="grid grid-cols-5 gap-1">
                {run.stages.map((s, i) => (
                  <span
                    key={s}
                    aria-current={i === run.step ? 'step' : undefined}
                    className={
                      'rounded-md border py-3 text-small ' +
                      (i === run.step
                        ? 'border-accent bg-accent/10 text-accent font-bold'
                        : i < run.step
                          ? 'border-line text-miss line-through'
                          : 'border-line text-ink-muted')
                    }
                  >
                    {time(s)}
                  </span>
                ))}
              </div>
              <Clip key={run.revision} link={run.link} seconds={run.stages[run.step]} de={de} />
              <div className="text-left">
                <GuessBox
                  key={run.revision}
                  options={choices(titles, t)}
                  label={de ? 'Titel auswählen' : 'Select title'}
                  locked={busy}
                  onSubmit={send}
                />
              </div>
              <Button variant="ghost" disabled={busy} onClick={() => send('')}>
                <SkipForward />
                {run.step === 4
                  ? de
                    ? 'Auflösen'
                    : 'Reveal'
                  : (de ? 'Überspringen' : 'Skip') + ' · ' + time(run.stages[run.step + 1])}
              </Button>
            </Card>
          ) : (
            <Card className="space-y-4">
              <h2 className="font-display text-title">
                {run.name} · {run.points} / 15
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-small">
                  <caption className="mb-3">
                    {de
                      ? 'Tagesrangliste · Hörstufe beim Treffer'
                      : 'Daily leaderboard · Clip length at correct guess'}
                  </caption>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>{de ? 'Name' : 'Player'}</th>
                      {run.answers.map((a, i) => (
                        <th key={i} className="min-w-28 p-2">
                          {a.name}
                          <span className="block font-normal text-ink-muted">{a.title}</span>
                        </th>
                      ))}
                      <th>{de ? 'Punkte' : 'Points'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {run.board.map((row, i) => (
                      <tr key={i} className="border-t border-line">
                        <td>{i + 1}</td>
                        <th className="flex items-center gap-2 p-2">
                          <img className="size-10 rounded-full object-cover" alt="" src={row.skin} />
                          {row.name}
                        </th>
                        {row.results.map((n, j) => (
                          <td key={j} className={n ? 'text-hit' : 'text-miss'}>
                            {score(n)}
                          </td>
                        ))}
                        <td>{row.points}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Button disabled={busy} onClick={() => sync()}>
                <RefreshCw />
                {de ? 'Aktualisieren' : 'Refresh'}
              </Button>
            </Card>
          )}
          {run.link &&
            run.answers.map((a, i) => (
              <p key={i}>
                {a.title} · {a.name} · {score(run.results[i])}
              </p>
            ))}
        </>
      )}
    </section>
  );
}
