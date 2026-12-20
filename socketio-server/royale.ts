import axios from 'axios';
import type { Server } from 'socket.io';
import { randomInt } from 'node:crypto';
import { validateName, type Game } from './game.ts';
import { arena, advance, fighter, pool, score, shuffle, startRound, type Move, replenish } from './arena.ts';

function room(code: string) {
  return {
    state: arena(code),
    moves: new Map<string, Move>(),
    picks: new Map<string, string>(),
    ready: new Set<string>(),
    games: new Map<string, Game>(),
    deck: [] as string[],
    answer: '',
    song: '',
    until: 0,
    timer: undefined as ReturnType<typeof setInterval> | undefined,
  };
}
type Room = ReturnType<typeof room>;
const draw = <T>(values: T[]) => values[randomInt(values.length)];

function hunt(r: Room) {
  const count = Math.min(6, r.games.size);
  if (r.deck.length < count) r.deck = shuffle([...r.games.keys()]);
  startRound(r.state, r.deck.splice(0, count));
  r.moves.clear();
  r.picks.clear();
  r.ready.clear();
  r.until = Date.now() + 16000;
}

function tick(r: Room) {
  const s = r.state;
  const previousSeconds = s.seconds;
  const left = r.until - Date.now();
  s.seconds = Math.max(0, Math.ceil(left / 1000));
  if (s.phase === 'hunt') {
    s.radius = 100 + 380 * Math.max(0, left / 16000);
    if (s.seconds !== previousSeconds && [13, 10, 7, 4, 2].includes(s.seconds)) replenish(s);
    advance(s, r.moves);
    if (left > 0) return;
    r.answer = draw(pool(s));
    const song = draw(r.games.get(r.answer)!.songs);
    r.song = song.name;
    s.video = 'https://www.youtube.com/embed/' + song.link + '?autoplay=1&playsinline=1';
    s.phase = 'listen';
    s.seconds = 6;
    r.until = Date.now() + 6000;
  } else if (s.phase === 'listen' && (left <= 0 || s.players.every((p) => p.bot || r.ready.has(p.id)))) {
    s.phase = 'quiz';
    s.seconds = 14;
    r.until = Date.now() + 14000;
  } else if (s.phase === 'quiz' && left <= 0) {
    for (const p of s.players.filter((p) => p.bot)) {
      const knows = Math.random() < (p.bag.includes(r.answer) ? 0.62 : 0.24);
      r.picks.set(p.id, knows ? r.answer : draw(s.options.filter((n) => n !== r.answer)));
    }
    score(s, r.picks, r.answer, r.song);
    s.seconds = 5;
    r.until = Date.now() + 5000;
  } else if (s.phase === 'reveal' && left <= 0) {
    if (s.round < 5) hunt(r);
    else {
      clearInterval(r.timer);
      s.phase = 'end';
      s.video = '';
    }
  }
}

export function registerRoyale(io: Server, api: string) {
  const ns = io.of('/royale');
  const rooms = new Map<string, Room>();
  function broadcast(r: Room) {
    ns.to(r.state.code).emit('arena', r.state);
  }
  ns.on('connection', (socket) => {
    let current: Room | undefined;
    socket.on('enter', (data, reply) => {
      if (current || typeof reply !== 'function') return;
      const name = validateName(data?.name);
      if (!name || typeof data?.code !== 'string') return reply('invalid');
      let code = data.code.trim().toUpperCase();
      if (!code) {
        do {
          code = randomInt(100000, 1000000).toString();
        } while (rooms.has(code));
        rooms.set(code, room(code));
      }
      const r = rooms.get(code);
      if (!r || r.state.phase !== 'lobby' || r.state.players.length >= 8) return reply('closed');
      if (r.state.players.some((p) => p.name.toLowerCase() === name.toLowerCase())) return reply('taken');
      current = r;
      r.state.players.push(fighter(socket.id, name));
      socket.join(code);
      reply(null);
      broadcast(r);
    });
    socket.on('launch', async () => {
      const r = current;
      if (!r || r.state.players[0]?.id !== socket.id || !['lobby', 'end'].includes(r.state.phase)) return;
      const s = r.state;
      s.players = s.players.filter((p) => !p.bot).map((p) => fighter(p.id, p.name));
      s.round = 0;
      s.phase = 'loading';
      broadcast(r);
      try {
        if (!r.games.size) {
          const { data } = await axios.get<Game[]>(api + '/getAll', { timeout: 30000 });
          const games = new Map<string, Game>();
          for (const g of data) {
            if (typeof g.game !== 'string' || !g.game.trim() || !Array.isArray(g.songs)) continue;
            const songs = g.songs.filter((t) => typeof t?.link === 'string' && /^[\w-]{11}$/.test(t.link));
            if (songs.length) games.set(g.game, { ...g, songs });
          }
          if (games.size < 2) throw Error('Not enough games');
          r.games = games;
        }
        if (!s.players.length) return;
        for (const name of ['Nova', 'Echo', 'Orbit', 'Bass']) {
          if (s.players.length >= 4) break;
          if (!s.players.some((p) => p.name === name)) s.players.push(fighter('bot-' + name, name, true));
        }
        hunt(r);
        broadcast(r);
        r.timer = setInterval(() => {
          const previous = s.phase,
            seconds = s.seconds;
          tick(r);
          if (previous === 'hunt' || previous !== s.phase || seconds !== s.seconds) broadcast(r);
        }, 100);
      } catch {
        s.phase = 'lobby';
        ns.to(s.code).emit('unavailable');
        broadcast(r);
      }
    });
    socket.on('move', (m: Move) => {
      if (current?.state.phase !== 'hunt' || !Number.isFinite(m?.x) || !Number.isFinite(m?.y)) return;
      current.moves.set(socket.id, { x: m.x, y: m.y, target: m.target === true });
    });
    socket.on('ready', () => {
      if (current?.state.phase === 'listen') current.ready.add(socket.id);
    });
    socket.on('pick', (title, reply) => {
      if (
        current?.state.phase !== 'quiz' ||
        Date.now() >= current.until ||
        !current.state.options.includes(title)
      )
        return;
      current.picks.set(socket.id, title);
      if (typeof reply === 'function') reply(title);
    });
    socket.on('disconnect', () => {
      if (!current) return;
      const r = current;
      r.state.players = r.state.players.filter((p) => p.id !== socket.id);
      if (!r.state.players.some((p) => !p.bot)) {
        clearInterval(r.timer);
        rooms.delete(r.state.code);
      } else broadcast(r);
    });
  });
}
