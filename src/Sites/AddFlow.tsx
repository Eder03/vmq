import { types } from '../../socketio-server/media';
import { choices, type Title } from '../lib/titles';
import { Gamepad2, Sparkles, Film, Tv } from 'lucide-react';
import SongDetails from './add/SongDetails';
import { initialDetails, songInfo, titleInfo } from './add/types';
import { THEMES } from '../themes';
import type { Accent } from '../lib/accent';
import { useOutletContext } from 'react-router-dom';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import axios from 'axios';
import Field from '../components/Field';
import { SongArt } from '../components/MusicBackdrop';
import GuessBox from '../components/GuessBox';
import SongPlayer from '../components/SongPlayer';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { API_URL } from '../config';
import { useT } from '../i18n';
import { EditGameDialog, EditSongDialog } from './add/EditDialogs';
import GameFields from './add/GameFields';
import { emptyGame, toGameInfo, toSongRow, type GameInfo, type MusicGame, type SongRow } from './add/types';
import { extractYoutubeId, splitList } from './add/youtube';

type Message = { kind: 'success' | 'error'; text: string } | null;

const titleKey = (v: string) => v.trim().toLowerCase().replace(/\s+/g, ' ');
// One flow for /addgame and /addsong: 1) pick or create the game, 2) add a song.
export default function AddFlow({ mode }: { mode: 'game' | 'song' }) {
  const accent = useOutletContext<Accent>();
  const { t } = useT();
  const [games, setGames] = useState<Title[]>([]);
  const [selected, setSelected] = useState('');
  const [details, setDetails] = useState(initialDetails);
  const [gameType, setGameType] = useState('');
  const anime = gameType === 'anime';
  const [step, setStep] = useState<1 | 2>(1);
  const [isNew, setIsNew] = useState(mode === 'game');
  const [game, setGame] = useState<GameInfo>(emptyGame);
  const [songs, setSongs] = useState<SongRow[]>([]);
  const [songname, setSongname] = useState('');
  const [url, setUrl] = useState('');

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message>(null);
  const [playing, setPlaying] = useState<string | null>(null);

  useEffect(() => {
    axios
      .get<Title[]>(`${API_URL}/getGames`)
      .then((res) => setGames(res.data))
      .catch(console.log);
  }, []);
  const names = useMemo(
    () => choices(games, t).filter((_, i) => (games[i].mediaType ?? 'game') === gameType),
    [games, t, gameType],
  );
  const query = titleKey(game.game);
  const existing = games.filter((g) => (g.mediaType ?? 'game') === gameType);
  const duplicate = existing.find(
    (g) => titleKey(g.game) === query && (g.releaseYear ?? null) === (Number(game.releaseYear) || null),
  );
  const matches = existing.filter((g) => [g.game, ...(g.aliases ?? [])].some((n) => titleKey(n).includes(query)));
  const youtubeId = extractYoutubeId(url);

  const pick = async (id: string) => {
    setBusy(true);
    try {
      const { data } = await axios.get<MusicGame>(API_URL + '/titles/' + id);
      setMessage(null);
      setSelected(id);
      setGame(toGameInfo(data));
      setSongs(data.songs.map(toSongRow));
      setIsNew(false);
      setStep(2);
    } catch {
      setMessage({ kind: 'error', text: t('add.error') });
    } finally {
      setBusy(false);
    }
  };
  const startNew = () => {
    setIsNew(true);
    setGame({ ...emptyGame, mediaType: gameType });
    setSongs([]);
  };
  const resetSong = () => {
    setSongname('');
    setUrl('');

    setDetails({ ...initialDetails, songType: anime ? 'opening' : '' });
    setPlaying(null);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!songname.trim() || !youtubeId) return setMessage({ kind: 'error', text: t('add.required') });
    const song = {
      ...songInfo(details, gameType),
      name: songname,
      link: youtubeId,

      songapproved: false,
    };
    setBusy(true);
    const request = isNew
      ? axios.post(`${API_URL}/addMusic`, {
          ...titleInfo(game),
          director: !anime && details.songType === 'ost' ? '' : game.director,
          songs: [song],
        })
      : axios.post(`${API_URL}/update`, { id: selected, songs: song });
    request
      .then(({ data }) => {
        setMessage({ kind: 'success', text: t('add.success') });
        resetSong();
        if (isNew) {
          setGames((g) => [
            ...g,
            {
              _id: data.insertedId,
              game: game.game,
              mediaType: gameType,
              aliases: splitList(game.aliases),
              releaseYear: Number(game.releaseYear) || undefined,
            },
          ]);
          setStep(1);
          setIsNew(false);
          setGame(emptyGame);
        } else {
          setSongs((s) => [...s, toSongRow(song)]);
        }
      })
      .catch((error) => {
        if (isNew && error.response?.status === 409) {
          setStep(1);
          axios
            .get<Title[]>(API_URL + '/getGames')
            .then((r) => setGames(r.data))
            .catch(console.error);
          setMessage({ kind: 'error', text: t('media.exists') });
          return;
        }
        console.log(error);
        setMessage({ kind: 'error', text: t(error.response?.status === 409 ? 'media.duplicate' : 'add.error') });
      })
      .finally(() => setBusy(false));
  };

  const saveGame = async (next: GameInfo) => {
    try {
      await axios.post(`${API_URL}/editGameInfo`, { id: selected, newGameData: titleInfo(next) });
      setGames((g) =>
        g.map((x) =>
          x._id === selected
            ? {
                ...x,
                game: next.game,
                aliases: splitList(next.aliases),
                releaseYear: Number(next.releaseYear) || undefined,
              }
            : x,
        ),
      );
      setGame(next);
      setMessage({ kind: 'success', text: t('add.gameSaved') });
      return true;
    } catch (error) {
      console.log(error);
      setMessage({ kind: 'error', text: t('add.gameSaveError') });
      return false;
    }
  };

  const saveSong = (old: SongRow) => async (next: SongRow) => {
    try {
      await axios.post(`${API_URL}/editSong`, {
        id: selected,
        oldLink: old.link,
        songs: {
          ...songInfo(next, gameType),
          name: next.name,
          link: next.link,

          songapproved: next.approved,
        },
      });
      setSongs((s) =>
        s.map((x) =>
          x === old
            ? toSongRow({
                name: next.name,
                link: next.link,
                ...songInfo(next, gameType),
                songapproved: next.approved,
              })
            : x,
        ),
      );
      setMessage({ kind: 'success', text: t('add.songSaved') });
      return true;
    } catch (error) {
      console.log(error);
      setMessage({
        kind: 'error',
        text: t(
          axios.isAxiosError(error) && error.response?.status === 409 ? 'media.duplicate' : 'add.songSaveError',
        ),
      });
      return false;
    }
  };

  return (
    <section className="relative mx-auto flex max-w-2xl flex-col gap-6 py-6 sm:px-4 md:pt-14">
      {mode === 'song' && !THEMES[accent]?.hideSongArt && <SongArt />}
      <h1 className="text-center font-display text-title sm:text-display">
        {t(mode === 'song' ? 'add.songTitle' : 'add.title')}
      </h1>
      {message && (
        <p
          role={message.kind === 'error' ? 'alert' : 'status'}
          className={message.kind === 'error' ? 'text-miss' : 'text-hit'}
        >
          {message.text}
        </p>
      )}

      {step === 1 && (
        <Card className="flex flex-col gap-4">
          <fieldset disabled={busy}>
            <legend className="mb-3 font-display text-title">{t('media.title')}</legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {types.map((kind, index) => {
                const Icon = [Gamepad2, Sparkles, Film, Tv][index];
                return (
                  <Button
                    key={kind}
                    type="button"
                    className="h-auto flex-col gap-2 py-4"
                    aria-pressed={kind === gameType}
                    variant={kind === gameType ? 'primary' : 'secondary'}
                    onClick={() => {
                      if (kind === gameType) return;
                      setGameType(kind);
                      setGame({ ...emptyGame, mediaType: kind });
                      setMessage(null);
                      resetSong();
                      setDetails({ ...initialDetails, songType: kind === 'anime' ? 'opening' : '' });
                      setSongs([]);
                      setIsNew(mode === 'game');
                    }}
                  >
                    <Icon />
                    {t('media.' + kind)}
                  </Button>
                );
              })}
            </div>
          </fieldset>
          {gameType && (
            <>
              {!isNew && (
                <>
                  <GuessBox key={gameType} locked={busy} options={names} label={t('add.pick')} onSubmit={pick} />
                  <Button disabled={busy} variant="secondary" onClick={startNew}>
                    {t('add.new')}
                  </Button>
                </>
              )}
              {isNew && (
                <form
                  className="flex flex-col gap-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!duplicate) setStep(2);
                  }}
                >
                  <GameFields value={game} onChange={setGame}>
                    {duplicate && (
                      <p role="alert" className="text-miss">
                        {t('media.exists')}
                      </p>
                    )}
                    <details
                      key={query ? 'search' : 'all'}
                      open={!!query}
                      className="rounded-md border border-line bg-surface-raised p-3"
                    >
                      <summary className="cursor-pointer text-small">
                        {t('media.existing', { n: matches.length })}
                      </summary>
                      <div className="mt-1 max-h-40 overflow-auto">
                        {matches.map((g) => (
                          <button
                            type="button"
                            disabled={busy}
                            key={g._id}
                            onClick={() => pick(g._id)}
                            className="flex w-full items-center justify-between gap-2 rounded-md p-2 text-left text-small hover:bg-accent/10"
                          >
                            <span>
                              {g.game}
                              {g.releaseYear ? ' (' + g.releaseYear + ')' : ''}
                            </span>
                            <span className="shrink-0 text-accent">{t('nav.addSong')}</span>
                          </button>
                        ))}
                      </div>
                    </details>
                  </GameFields>
                  <div className="flex gap-3">
                    <Button type="button" variant="ghost" onClick={() => setIsNew(false)}>
                      {t('add.back')}
                    </Button>
                    <Button type="submit" disabled={busy || !!duplicate || !query}>
                      {t('add.next')}
                    </Button>
                  </div>
                </form>
              )}
            </>
          )}
        </Card>
      )}

      {step === 2 && (
        <Card className="flex flex-col gap-4">
          <h2 className="font-display text-title">
            {t('add.step2')}: {game.game}
          </h2>
          <form className="flex flex-col gap-4" onSubmit={submit}>
            <Field
              label={t('add.songname')}
              placeholder={t('add.songnamePh')}
              value={songname}
              onChange={(e) => setSongname(e.target.value)}
              required
            />
            <SongDetails
              mediaType={gameType}
              value={details}
              change={(patch) => setDetails({ ...details, ...patch })}
            />
            <Field
              label={t('add.url')}
              placeholder={t('add.urlPh')}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
            <Field label={t('add.id')} value={youtubeId} readOnly required />
            {isNew && details.songType === 'song' && (
              <Field
                label={t('media.director')}
                value={game.director}
                onChange={(e) => setGame({ ...game, director: e.target.value })}
              />
            )}
            <div className="flex gap-3">
              <Button
                type="button"
                variant="ghost"
                disabled={busy}
                onClick={() => {
                  resetSong();
                  setStep(1);
                }}
              >
                {t('add.back')}
              </Button>
              <Button type="submit" disabled={busy}>
                {t('add.submit')}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {step === 2 && !isNew && (
        <Card className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-title">{t('add.songs')}</h2>
            <EditGameDialog game={game} onSave={saveGame} />
          </div>
          {songs.length === 0 && <p className="text-ink-muted">{t('add.empty')}</p>}
          <ul className="flex flex-col gap-2">
            {songs.map((s) => (
              <li
                key={s.link}
                className="flex items-center justify-between gap-3 rounded-md bg-surface-raised px-4 py-2"
              >
                <span className="min-w-0 truncate">
                  {s.name}{' '}
                  {gameType !== 'game' && (
                    <span className="text-small text-accent">
                      {' '}
                      ·{' '}
                      {s.songType === 'ost'
                        ? 'OST'
                        : s.songType === 'insert'
                          ? 'Insert'
                          : s.songType
                            ? t('media.' + s.songType)
                            : t('media.unassigned')}
                      {s.season ? ' · ' + t('media.season') + ' ' + s.season : ''}
                      {s.number ? ' #' + s.number : ''}
                    </span>
                  )}{' '}
                  <span className="text-ink-muted">{s.approved ? `(${t('add.approved')})` : ''}</span>
                </span>
                <span className="flex shrink-0">
                  <Button variant="ghost" size="sm" onClick={() => setPlaying(playing === s.link ? null : s.link)}>
                    {playing === s.link ? t('add.stop') : t('add.play')}
                  </Button>
                  <EditSongDialog mediaType={gameType} song={s} onSave={saveSong(s)} />
                </span>
              </li>
            ))}
          </ul>
          {playing && <SongPlayer src={`https://www.youtube.com/embed/${playing}?autoplay=1`} />}
        </Card>
      )}
    </section>
  );
}
