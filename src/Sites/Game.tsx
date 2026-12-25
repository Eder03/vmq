import { THEMES } from '../themes';
import type { Accent } from '../lib/accent';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../config';
import { useT } from '../i18n';
import { guessingRate } from '../lib/scoring';
import Hud from '../components/Hud';
import PlayArea from '../components/PlayArea';
import PlayerCard from '../components/PlayerCard';
import type { Result } from '../components/RoundResult';

interface MusicEntry { game: string; series: string; songs: { name: string; link: string }[] }
interface Round { entry: MusicEntry; song: string; video: string }

const ROUND_S = 20;
const PAUSE_MS = 5000;

function pickRound(data: MusicEntry[]): Round {
  const entry = data[Math.floor(Math.random() * data.length)];
  const song = entry.songs[Math.floor(Math.random() * entry.songs.length)];
  return { entry, song: song.name, video: `https://www.youtube.com/embed/${song.link}?start=10&autoplay=1&showinfo=0&loop=1` };
}

export default function Game() {
  const { t } = useT();
  const accent = useOutletContext<Accent>();
  const [data, setData] = useState<MusicEntry[]>([]);
  const [options, setOptions] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);
  const [round, setRound] = useState<Round | null>(null);
  const [remaining, setRemaining] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [locked, setLocked] = useState(false);
  const [points, setPoints] = useState(0);
  const [played, setPlayed] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [volume, setVolume] = useState(10);
  const guess = useRef('');
  const skin = useState(() => `/skins/${Math.floor(Math.random() * 3) + 1}.png`)[0];

  const start = useCallback((d: MusicEntry[]) => {
    guess.current = '';
    setLocked(false);
    setRemaining(0); // ring shows "loading" until the song plays
    setPlaying(false);
    setRound(pickRound(d));
  }, []);

  useEffect(() => {
    let alive = true;
    axios.get<MusicEntry[]>(`${API_URL}/getAll`).then((res) => { if (alive && res.data.length) { setData(res.data); start(res.data); } else if (alive) setFailed(true); }).catch(() => alive && setFailed(true));
    axios.get<{ game: string }[]>(`${API_URL}/getGames`).then((res) => alive && setOptions(res.data.map((g) => g.game))).catch(() => alive && setFailed(true));
    return () => { alive = false; };
  }, [start]);

  // One round: starts when the song plays, ticks every second, scores after 20 s, next song after the 5 s pause.
  useEffect(() => {
    if (!round || !playing) return;
    const tick = setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000);
    let pause: ReturnType<typeof setTimeout>;
    const end = setTimeout(() => {
      clearInterval(tick);
      const correct = guess.current === round.entry.game;
      setRemaining(0);
      setLocked(true);
      setPoints((p) => p + (correct ? 1 : 0));
      setPlayed((n) => n + 1);
      setResult({ game: round.entry.game, series: round.entry.series, song: round.song, correct });
      pause = setTimeout(() => start(data), PAUSE_MS);
    }, ROUND_S * 1000);
    return () => { clearInterval(tick); clearTimeout(end); clearTimeout(pause); };
  }, [round, playing, data, start]);

  const onGuess = (game: string) => { guess.current = game; setLocked(true); };

  const portrait = THEMES[accent]?.soloPortrait ?? skin;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <div aria-live="polite"><Hud points={points} volume={volume} onVolume={setVolume} /></div>
      {failed && <p role="alert" className="text-miss">{t('solo.error')}</p>}
      <PlayArea
        remaining={remaining} total={ROUND_S} options={options} onGuess={onGuess} locked={locked} result={result}
        inlineReveal video={round?.video ?? ''} reveal={playing && remaining === 0} volume={volume}
        onPlaying={() => { setRemaining(ROUND_S); setPlaying(true); }}
      />
      <div className="mx-auto w-full max-w-xl">
        <PlayerCard skin={portrait} name={t('solo.you')}>
          <p className="text-small text-ink-muted">{t('solo.played', { n: played })}</p>
          <p className="text-small text-ink-muted">{t('solo.rate', { rate: guessingRate(points, played) })}</p>
        </PlayerCard>
      </div>
    </div>
  );
}
