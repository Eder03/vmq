import { CatsRoom } from '../themes/cats/CatsScene';
import {choices,type Title} from '../lib/titles';
import LootBoard from './multiplayer/LootBoard';
import type { LootView } from '../../socketio-server/loot';
import { useOutletContext } from 'react-router-dom';
import type { Accent } from '../lib/accent';
import { SignalRoster, SignalStatus, UnitBadge } from '../themes/signalis/SignalRoom';
import { useMemo, useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { io, type Socket } from 'socket.io-client';
import { MessageSquare } from 'lucide-react';
import { SOCKET_URL } from '../config';
import { useT } from '../i18n';
import Celebration from '../components/Celebration';
import Hud from '../components/Hud';
import PlayArea from '../components/PlayArea';
import PlayerCard from '../components/PlayerCard';
import type { Result } from '../components/RoundResult';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Dialog, DialogContent, DialogTrigger } from '../components/ui/dialog';
import Chat, { type ChatMessage } from './multiplayer/Chat';
import LobbyStep, { type Lobby, type LobbyOptions } from './multiplayer/LobbyStep';
import Podium from './multiplayer/Podium';
import ProfileStep, { type Skin } from './multiplayer/ProfileStep';
import { rankClients, type Client, type RankedClient } from './multiplayer/ranking';

type Guess = { guess: string | null; isCorrect: boolean | null };
type RoundResultPayload = Result & { titleId?:string; guesses: { username: string; guess: string; correct: boolean }[]; fastestId?: string | null };

const ROUND_S = 20;
const SKINS_URL = 'https://raw.githubusercontent.com/Eder03/vmq_skins/main/skins.json';

export default function Multiplayer() {
  const { t } = useT();
  const accent = useOutletContext<Accent>();
  const signal = accent === 'signalis';
  const cats = accent === 'cats';
  const [room, setRoom] = useState('');
  const socketRef = useRef<Socket | null>(null);
  const clientsRef = useRef<Client[]>([]);
  const usernameRef = useRef('');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const [myId, setMyId] = useState<string | undefined>();
  const [step, setStep] = useState<'profile' | 'lobby' | 'game'>('profile');
  const [error, setError] = useState('');
  const [username, setUsername] = useState('');
  const [skin, setSkin] = useState('');
  const [skins, setSkins] = useState<Skin[]>([]);
  const [catalog,setCatalog]=useState<Title[]>([]);
  const options=useMemo(()=>choices(catalog,t),[catalog,t]);
  const labels=useMemo(()=>new Map(options.map(o=>[o.id,o.label])),[options]);
  const [mixError,setMixError]=useState<{key:string;available:number}|null>(null);
  const [loot,setLoot] = useState<LootView | null>(null);
  const [lootNotice, setLootNotice] = useState<'loot.error' | 'loot.noPicks'>();
  const [lobbies, setLobbies] = useState<Lobby[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [gainIds, setGainIds] = useState<string[]>([]);
  const [video, setVideo] = useState('');
  const [round, setRound] = useState(0);
  const [maxRounds, setMaxRounds] = useState(0);
  const [remaining, setRemaining] = useState(ROUND_S);
  const [finished, setFinished] = useState(false);
  const [guesses, setGuesses] = useState<Record<string, Guess>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [fastestId, setFastestId] = useState<string | null>(null);
  const [showStart, setShowStart] = useState(true);
  const [podium, setPodium] = useState<RankedClient[] | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [volume, setVolume] = useState(10);

  const applyClients = useCallback((next: Client[]) => {
    const gained = next.filter((c) => { const old = clientsRef.current.find((o) => o.id === c.id); return old && c.points > old.points; }).map((c) => c.id);
    clientsRef.current = next;
    setClients(next);
    if (!gained.length) return;
    setGainIds((ids) => [...ids, ...gained]);
    timers.current.push(setTimeout(() => setGainIds((ids) => ids.filter((id) => !gained.includes(id))), 1500));
  }, []);

  // Themed backdrops (Neon City) switch scene when the player sits down at the table.
  useEffect(() => {
    document.documentElement.dataset.mpStep = step;
    return () => { delete document.documentElement.dataset.mpStep; };
  }, [step]);

  useEffect(() => {
    let alive = true;
    axios.get<Skin[]>(SKINS_URL).then((res) => alive && setSkins(res.data)).catch(() => undefined);

    const socket = io(SOCKET_URL);
    socketRef.current = socket;
    const resetRound = () => { setGuesses({}); };
    socket.on('titleOptions',setCatalog);
    socket.on('mixError', info=>{setMixError(info??{key:'',available:0});setStep('lobby')});
    socket.on('lootState', setLoot);
    socket.on('lootEnd', () => setLoot(null));
    socket.on('catalogError', () => setLootNotice('loot.error'));
    socket.on('connect', () => setMyId(socket.id));
    socket.on('updatePoints', applyClients);
    socket.on('updateClients', applyClients);
    socket.on('gameStarted', (song: { video?: string }, max: number) => {
      setVideo(song.video ?? ''); setRemaining(0); setFinished(false); setMaxRounds(max); setRound((r) => r + 1); resetRound();
    });
    socket.on('nextSongLoaded', (song: { video?: string }) => { setVideo(song.video ?? ''); setRemaining(0); setFinished(false); setRound((r) => r + 1); resetRound(); });
    socket.on('winnerAnnounced', () => { setPodium(rankClients(clientsRef.current)); setRemaining(0); });
    socket.on('startTimer', ({ remainingTime }: { remainingTime: number }) => { setRemaining(remainingTime); setFinished(false); resetRound(); });
    socket.on('updateTimer', ({ remainingTime }: { remainingTime: number }) => setRemaining(remainingTime));
    socket.on('timerFinished', (res?: RoundResultPayload) => {
      setRemaining(0); setFinished(true); setFastestId(res?.fastestId ?? null);
      if (!res) return;
      setGuesses(Object.fromEntries(res.guesses.map((g) => [g.username, { guess: g.guess, isCorrect: g.correct }])));
      setResult({ game: res.titleId??res.game, series: res.series, song: res.song, collectors: res.collectors, correct: res.guesses.find((g) => g.username === usernameRef.current)?.correct });
    });
    // Only status during the round, no guess text (F38).
    socket.on('guessStatus', ({ username: name }: { username: string }) => setGuesses((g) => ({ ...g, [name]: { guess: null, isCorrect: null } })));
    socket.on('resetGameState', (reason?: string) => {
      setLootNotice(reason === 'emptyLoot' ? 'loot.noPicks' : undefined);
      setMaxRounds(0);
      setLoot(null); setPodium(null); setRound(0); setGuesses({}); setFinished(false); setShowStart(true); setRemaining(ROUND_S); setVideo(''); setResult(null);
    });
    socket.on('hideStartButton', () => setShowStart(false));
    socket.on('receiveMessage', (m: ChatMessage) => setMessages((ms) => [...ms, m]));
    socket.on('lobbyCreated', () => setStep('game'));
    socket.on('lobbyList', setLobbies);
    socket.on('error_message', (msg: string) => { setError(msg); setStep('lobby'); });

    const pending = timers.current;
    return () => { alive = false; socket.disconnect(); socketRef.current = null; pending.forEach(clearTimeout); };
  }, [applyClients]);

  const emit = (event: string, payload?: unknown) => socketRef.current?.emit(event, payload);
  const isHost = clients.length > 0 && clients[0].id === myId;
  const me = clients.find((c) => c.id === myId);

  const confirmProfile = () => { usernameRef.current = username; setStep('lobby'); emit('getLobbies'); };
  const join = (roomName: string, password: string) => { setError(''); setRoom(roomName); setStep('game'); emit('joinLobby', { roomName, password, username, skin }); };
  const create = (v: LobbyOptions) => { setMixError(null);setError(''); setRoom(v.roomName); emit('createLobby', { ...v, username, skin }); };
  const guess = (game: string) => { if (finished || !video) return; emit('userGuess', { guess: game }); };
  const start = () => { emit('resetGameAndPoints'); emit('startGameAndHideButton'); emit('startGame'); setShowStart(false); };
  const send = (message: string) => emit('sendMessage', { username, message });

  if (podium) return (
    <>
      {podium.some((p) => p.id === myId && p.rank === 1) && <Celebration />}
      <Podium players={podium} isHost={isHost} onBack={() => emit('resetGameAndPoints')} />
    </>
  );
  const errorLine = mixError ? <p role="alert" className="text-center text-miss">{mixError.key?t("media.short",{type:t("media."+mixError.key),n:mixError.available}):t("loot.error")}</p> : error && <p role="alert" className="mb-4 text-center text-miss">{error}</p>;
  if (step === 'profile') return <ProfileStep skins={skins} skin={skin} onSkin={setSkin} username={username} onUsername={setUsername} onConfirm={confirmProfile} />;
  if (step === 'lobby') return <>{errorLine}<LobbyStep lobbies={lobbies} onCreate={create} onJoin={join} /></>;

  if (loot) return <LootBoard labels={labels} state={loot} clients={clients} myId={myId} send={action=>emit('lootAction',action)} />;

  const hud = <Hud round={round > 0 || signal || cats ? round : undefined} maxRounds={maxRounds} points={me?.points ?? 0} volume={volume} onVolume={setVolume} />;
  const players = clients.map((c, i) => {
    const g = guesses[c.username];
    return (
      <li key={c.id} aria-current={(signal || cats) && c.id === myId ? true : undefined}>
        <PlayerCard
          skin={signal && !c.skin ? '/themes/signalis/portrait.webp' : c.skin} name={c.username} points={c.points} host={i === 0} gain={gainIds.includes(c.id)}
          badge={g && { text: g.guess ? labels.get(g.guess)??g.guess : t('mp.guessed'), tone: g.isCorrect === null ? 'neutral' : g.isCorrect ? 'hit' : 'miss' }}
        />
      </li>
    );
  });

  const stage = (
    <>
      <PlayArea
        remaining={remaining} total={ROUND_S} options={options} onGuess={guess} locked={finished || !video} result={result && {...result,game:labels.get(result.game)??result.game}}
        inlineReveal video={video} reveal={finished} volume={volume} onPlaying={() => emit('songReady')}
      />
      {showStart && isHost && <div className="mp-start flex justify-center"><Button size="lg" onClick={start}>{t('mp.start')}</Button></div>}
    </>
  );
  const mobileChat = (
    <Dialog>
      <DialogTrigger asChild><Button variant="secondary" className={signal ? 'lg:hidden' : 'ml-auto flex lg:hidden'}><MessageSquare aria-hidden />{t('mp.chat')}</Button></DialogTrigger>
      <DialogContent title={t('mp.chat')} side="bottom"><Chat messages={messages} onSend={send} /></DialogContent>
    </Dialog>
  );

  if (cats) return (
    <CatsRoom showRadio={!!video && !result} room={room} players={players} hud={hud} chat={
      <>
        {mobileChat}
        <section className="cats-chat hidden lg:flex">
          <h2><MessageSquare aria-hidden />{t('mp.chat')}</h2>
          <Chat messages={messages} onSend={send} />
        </section>
      </>
    }>
      {finished && fastestId === myId && <Celebration key={round} />}
      {lootNotice && <p role="status">{t(lootNotice)}</p>}
      {stage}
      {!round && !isHost && <p className="cats-wait">{t('mp.wait')}</p>}
    </CatsRoom>
  );

  // Reserve equal space for the result and chat so play stays centered in the viewport.
  return (
    <div className={signal ? 'signal-room' : 'mp-standard w-full lg:[--panel-width:clamp(15rem,20vw,22rem)] lg:px-[calc(var(--panel-width)+1.5rem)]'}>
      {signal && <div className="signal-unit"><UnitBadge /><span title={room}>{room}</span></div>}
      {finished && fastestId !== null && fastestId === myId && <Celebration key={round} />}
      <div className={signal ? 'signal-grid' : 'mx-auto w-full min-w-0 max-w-4xl space-y-4'}>
        {lootNotice && <p role="status">{t(lootNotice)}</p>}
        {signal ? <SignalStatus>{hud}</SignalStatus> : hud}
        {stage}
        {signal && !round && !isHost && <p className="signal-wait">{t('mp.wait')}</p>}
        {signal ? <SignalRoster>{players}</SignalRoster> : (
          <section aria-label={t('mp.players')}>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{players}</ul>
          </section>
        )}
        {mobileChat}
      </div>
      <Card className={signal ? 'hidden lg:block' : 'fixed! right-8 bottom-6 hidden h-[55dvh] max-h-[36rem] w-(--panel-width) lg:block lg:max-xl:p-4'}>
        {signal && <><h2>{t('mp.chat')}</h2><UnitBadge /></>}
        <Chat messages={messages} onSend={send} />
      </Card>
    </div>
  );
}
