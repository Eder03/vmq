import { videoAnswers } from './videoAnswers.ts';
import {defaults,validMix,eligible,plan,shortage,type Mix} from './media.ts';
import { act, createLoot, pool, tick, validSettings, view, type LootSettings } from './loot.ts';
import axios from 'axios';

import Koa from 'koa';
import { createServer } from 'http';
import { Server } from 'socket.io';
import type { Socket } from 'socket.io';
import { validateName, publicSong, newRound, applyGuess, settleRound, roundResult, winners, allReady } from './game.ts';
import type { Game, Player, Round, SelectedSong } from './game.ts';
import { getVideoDuration } from './youtube.ts';

declare module 'socket.io' {
  interface Socket {
    roomName?: string; // unset until the socket creates or joins a lobby
  }
}

// skin comes unchecked from the client
type Client = Player & { skin: unknown };
type Room = {
  roomName: string;
  hostId: string;
  password: unknown;
  maxRounds: number;
  clients: Client[];
  isStarted: boolean;
  mix: Mix;
  catalog: Game[];
  answers: ReturnType<typeof videoAnswers<Game>>;
  playlist?: ReturnType<typeof pool>;
  loot?: LootSettings;
  hunt?: ReturnType<typeof createLoot>;
  generation: number;
  pause?: ReturnType<typeof setTimeout>;
  timer?: ReturnType<typeof setInterval>;
  currentRound?: number;
  round?: Round | null;
  currentSongData?: SelectedSong;
  /** Players whose player reported the song playing; set while waiting to start the timer. */
  ready?: Set<string>;
  readyTimeout?: ReturnType<typeof setTimeout>;
};

const server = new Koa();
const httpServer = createServer(server.callback());

const io = new Server(httpServer, {
  cors: {
    origin: '*',
  },
});

const rooms: Record<string, Room> = {};
// Each lobby owns its snapshot. Later additions must be visible to the next lobby.
async function loadCatalog() {
  const { data } = await axios.get<Game[]>(API_URL + '/getAll', {
    timeout: 30000,
    headers: { 'Cache-Control': 'no-cache' },
  });
  const games = data.filter(g => g._id && g.game && g.songs?.length);
  if (!games.length) throw Error('Empty catalog');
  return games;
}

function options(room:Room){
  return room.answers.titles.map(({_id,game,mediaType,aliases,releaseYear})=>({_id,game,mediaType,aliases,releaseYear}));
}
let clients: Client[] = [];
const countdownDuration = 20;
const pauseDuration = 7;
// Max wait for slow players before the countdown starts anyway.
const readyMaxMs = 6000;

const API_URL = process.env.API_URL || 'https://vmq.onrender.com';
const port = process.env.PORT || 5002;

httpServer.listen(port, () => {
  console.log('listening on ' + port);
});

async function sendSelectedSong(roomName: string) {
  try {
    const room = rooms[roomName];
    if (!room) return;

    const generation = room.generation;
    const selection = room.playlist?.[room.currentRound ?? 0];
    if (!selection) return;
    const videoDuration = await getVideoDuration(selection.currentSong.link);
    if (rooms[roomName] !== room || generation !== room.generation) return;
    const maxStartTime = videoDuration > 30 ? videoDuration - 30 : 0;
    const startTime = Math.floor(Math.random() * maxStartTime);
    room.currentSongData = {
      ...selection,
      video: `https://www.youtube.com/embed/${selection.currentSong.link}?start=${startTime}&autoplay=1&enablejsapi=1`,
    };
    room.round = newRound(selection.currentGame._id!, room.answers.byVideo.get(selection.currentSong.link));
    io.to(roomName).emit('gameStarted', publicSong(room.currentSongData), room.maxRounds);
    startWhenReady(roomName);
  } catch (error) {
    console.log('Error in sendSelectedSong:', error);
  }
}

function roomOf(socket: Socket): Room | undefined {
  const name = socket.roomName;
  return name !== undefined && Object.prototype.hasOwnProperty.call(rooms, name) ? rooms[name] : undefined;
}

function updateConnectedClients(socket: Socket) {
  try {
    const room = roomOf(socket);
    if (room) io.to(room.roomName).emit('updateClients', room.clients);
  } catch (error) {
    console.log('Error in updateConnectedClients:', error);
  }
}

// Countdown starts once every player hears the song (or after readyMaxMs), not when the song is sent.
function startWhenReady(roomName: string) {
    const room = rooms[roomName];
    if (!room) return;
    if (room.readyTimeout) clearTimeout(room.readyTimeout);
    room.ready = new Set();
    room.readyTimeout = setTimeout(() => beginRound(roomName), readyMaxMs);
}

function beginRound(roomName: string) {
    const room = rooms[roomName];
    if (!room || !room.ready) return;
    clearTimeout(room.readyTimeout);
    room.ready = undefined;
    startTimer(roomName);
}

function startTimer(roomName: string) {
    const room = rooms[roomName];
    if (!room) return;

    // Stoppe den alten Timer dieses spezifischen Raums
    if (room.timer) clearInterval(room.timer);

    let remainingTime = countdownDuration;
    io.to(roomName).emit('startTimer', { remainingTime });

    room.timer = setInterval(() => {
        remainingTime--;
        
        // Wir prüfen bei jedem Tick, ob der Raum noch existiert
        if (!rooms[roomName]) {
            clearInterval(room.timer);
            return;
        }

        io.to(roomName).emit('updateTimer', { remainingTime });

        if (remainingTime <= 0) {
            clearInterval(room.timer);
            // Auflösung erst jetzt: Lösung, alle Tipps, neue Punkte (F08)
            if (room.round && room.currentSongData) {
                settleRound(room.round, room.clients);
                io.to(roomName).emit('timerFinished', roundResult(room.currentSongData, room.round, room.clients));
                io.to(roomName).emit('updatePoints', room.clients);
            } else {
                io.to(roomName).emit('timerFinished', null);
            }
            
            room.currentRound = (room.currentRound ?? 0) + 1; // Raumspezifische Runde erhöhen

            if (room.currentRound < room.maxRounds) {
                io.to(roomName).emit('nextSongLoading');
                room.pause = setTimeout(() => void sendSelectedSong(roomName), pauseDuration * 1000);
            } else {
                room.pause = setTimeout(() => {
                    announceWinner(roomName);
                }, room.loot ? pauseDuration * 1000 : 500);
            }
        }
    }, 1000);
}

function announceWinner(roomName: string) {
    try {
    const room = rooms[roomName];
    if (!room || !room.clients) return;

    // FIX: Nutze room.clients für die Berechnung
    io.to(roomName).emit('winnerAnnounced', winners(room.clients));
    
    room.isStarted = false;
    broadcastLobbyList();
    room.currentRound = 0;
  } catch (error) {
    console.log('Error in announceWinner:', error);
  }
}

/*
*
*
Lobby Logik
*
*
*/
function broadcastLobbyList() {
    const lobbyList = Object.values(rooms).map(r => ({
        name: r.roomName,
        playerCount: r.clients.length,
        hasPassword: !!r.password,
        mix: r.mix, loot: r.loot, isStarted: r.isStarted
    }));
    io.emit('lobbyList', lobbyList);
}


io.on('connection', (socket) => {
  console.log('Client connected');

  socket.on('setUsername', (username: unknown, selectedSkin: unknown) => {
    try {
      const skin = selectedSkin || "https://raw.githubusercontent.com/Eder03/vmq_skins/main/skins/1.gif";
      const name = validateName(username);
      if (!name) return socket.emit('error_message', 'Ungültiger Benutzername');
      clients.push({ id: socket.id, username: name, points: 0, skin: skin });
      updateConnectedClients(socket);
    } catch (error) {
      console.log('Error in setUsername:', error);
    }
  });







socket.on('getLobbies', () => {
    const lobbyList = Object.values(rooms).map(r => ({
      name: r.roomName,
      playerCount: r.clients.length,
      hasPassword: !!r.password,
      mix: r.mix, loot: r.loot, isStarted: r.isStarted
    }));
    socket.emit('lobbyList', lobbyList);
  });

  // 2. Lobby erstellen
  // 2. Lobby erstellen
// Im Server: socket.on('createLobby', ...)
socket.on('createLobby', async (data: unknown) => {
    // Ungültige Payload darf den Server nicht abstürzen lassen
    if (!data || typeof data !== 'object') return socket.emit('error_message', 'Ungültiger Lobby-Name');
    const fields = data as Record<string, unknown>;
    const { password, rounds, username, skin } = fields;
    if (fields.loot !== undefined && !validSettings(fields.loot)) return socket.emit('error_message','Invalid Looting settings');
    const roomName = validateName(fields.roomName);
    if (!roomName) return socket.emit('error_message', 'Ungültiger Lobby-Name');
    const name = validateName(username);
    if (!name) return socket.emit('error_message', 'Ungültiger Benutzername');
    
    const mix=fields.mix===undefined?defaults:fields.mix;
    const total=fields.loot?1:Number(rounds??20);
    if(!validMix(mix,total,!!fields.loot))return socket.emit('mixError');
    let catalog: Game[], allTitles: Game[];
    try {
      allTitles = await loadCatalog();
      catalog = eligible(allTitles, mix);
    } catch {return socket.emit('mixError');}
    if(!socket.connected || socket.roomName)return;
    const missing=shortage(catalog,mix,total,!!fields.loot);
    if(missing)return socket.emit('mixError',missing);
    // 1. Check ob Name existiert (Case-Insensitive)
    const roomExists = Object.keys(rooms).some(name => name.toLowerCase() === roomName.toLowerCase());
    
    if (roomExists) {
        return socket.emit('error_message', 'Dieser Lobby-Name ist bereits vergeben!');
    }

    // 2. Raum-Daten initialisieren
    rooms[roomName] = {
        roomName: roomName,
        hostId: socket.id,
        password: password || null,
        maxRounds: total, mix, catalog, answers: videoAnswers(allTitles, catalog),
        clients: [], 
        isStarted: false,

        currentRound: 0,
        generation: 0, loot: fields.loot
    };

    // 3. Spieler-Objekt erstellen
    const newPlayer = { 
        id: socket.id, 
        username: name,
        skin: skin, 
        points: 0 
    };

    // 4. WICHTIG: Socket in den Raum bringen
    socket.join(roomName);
    socket.roomName = roomName;

    // 5. Spieler in die Raum-Liste UND die globale Liste (für die Anzeige) pushen
    rooms[roomName].clients.push(newPlayer);
    
    // Falls du die globale 'clients' Liste noch für die Anzeige nutzt:
    if (!clients.find(c => c.id === socket.id)) {
        clients.push(newPlayer);
    }

    // 6. Sofortiges Update an den Raum (Ersteller sieht sich selbst)
    io.to(roomName).emit('updateClients', rooms[roomName].clients);
    
    // 7. Bestätigung an den Client zum Umschalten
    socket.emit('titleOptions',options(rooms[roomName]));
    socket.emit('lobbyCreated', { roomName });
    
    // 8. Globale Liste für alle anderen aktualisieren
    broadcastLobbyList();
});

  // 3. Lobby beitreten
 socket.on('joinLobby', (data: unknown) => {
    if (!data || typeof data !== 'object') return socket.emit('error_message', 'Lobby nicht gefunden');
    const { password, username, skin, roomName: rawName } = data as Record<string, unknown>;
    const roomName = validateName(rawName);
    if (!roomName) return socket.emit('error_message', 'Lobby nicht gefunden');
    const name = validateName(username);
    if (!name) return socket.emit('error_message', 'Ungültiger Benutzername');
    const room = Object.prototype.hasOwnProperty.call(rooms, roomName) ? rooms[roomName] : undefined;
    if (!room) return socket.emit('error_message', 'Lobby nicht gefunden');
    if (room.loot && room.isStarted) return socket.emit('error_message', 'Lobby already playing');
    if (room.password && room.password !== password) return socket.emit('error_message', 'Falsches Passwort');

    socket.join(roomName);
    socket.roomName = roomName;

    const newPlayer = { 
        id: socket.id, 
        username: name,
        points: 0, 
        skin: skin || "https://raw.githubusercontent.com/Eder03/vmq_skins/main/skins/1.gif" 
    };

    socket.emit('titleOptions',options(room));
    room.clients.push(newPlayer);
    if (!clients.find(c => c.id === socket.id)) clients.push(newPlayer);

    // Alle im Raum über den neuen Spieler informieren
    io.to(roomName).emit('updateClients', room.clients);
    broadcastLobbyList();

    // --- LOGIK FÜR LATE JOIN ---
    if (room.isStarted) {
        // 1. Dem neuen Spieler sagen, dass das Spiel läuft
        // Wir senden den 'currentSong', den der Raum gerade spielt
        // Dafür müssen wir den aktuellen Song in room.currentSongData zwischenspeichern (siehe unten)
        if (room.currentSongData) {
            socket.emit('gameStarted', publicSong(room.currentSongData), room.maxRounds);
            socket.emit('hideStartButton'); // Damit er den Button nicht sieht
        }

        // 2. Den aktuellen Timer-Stand schicken (falls vorhanden)
        // Wir berechnen die verbleibende Zeit oder triggern einfach das Timer-Update
        // (Optional: Du könntest eine Variable room.lastRemainingTime mitführen)
    }
});










  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
    const roomName = socket.roomName;

    // 1. Aus der globalen Liste löschen
    clients = clients.filter(c => c.id !== socket.id);

    if (roomName && rooms[roomName]) {
        const room = rooms[roomName];

        // 2. Aus der Raum-Liste löschen
        room.hunt?.players.delete(socket.id);
        room.clients = room.clients.filter(c => c.id !== socket.id);

        // 3. Falls der Raum nun leer ist -> Raum löschen
        if (room.clients.length === 0) {
            if (room.timer) clearInterval(room.timer); // Timer stoppen!
            clearTimeout(room.pause); clearTimeout(room.readyTimeout);
            delete rooms[roomName];
            console.log(`Lobby ${roomName} gelöscht, da leer.`);
        } else {
            // 4. Falls der Host gegangen ist -> Neuen Host ernennen
            if (room.hostId === socket.id) {
                room.hostId = room.clients[0].id;
            }
            // 5. Andere im Raum informieren
            io.to(roomName).emit('updateClients', room.clients);
        }
    }
    broadcastLobbyList();
});

  socket.on('songReady', () => {
    const room = roomOf(socket);
    if (!room || !room.ready) return;
    room.ready.add(socket.id);
    if (allReady(room.ready, room.clients)) beginRound(room.roomName);
  });

  socket.on('lootAction', (payload: unknown) => {
    const room = roomOf(socket);
    if (room?.hunt) act(room.hunt, socket.id, payload);
  });

  socket.on('startGame', async () => {
    const room = roomOf(socket);
    if (!room || socket.id !== room.hostId || room.isStarted) return;
    const generation = ++room.generation;
    room.isStarted = true;
    room.currentRound = 0;

    room.currentSongData = undefined;
    broadcastLobbyList();
    try {
      if (!room.loot) {
        room.playlist=plan(room.catalog,room.mix,room.maxRounds);
        return void sendSelectedSong(room.roomName);
      }

      const hunt = createLoot(room.clients.map(c=>c.id), room.catalog, room.loot);
      room.hunt = hunt;
      room.timer = setInterval(() => {
        if (Date.now() >= hunt.ends || [...hunt.players.values()].every(p=>p.ready)) {
          clearInterval(room.timer);
          room.playlist = pool(hunt, room.catalog, room.clients);
          room.maxRounds = room.playlist.length;
          room.hunt = undefined;
          if (!room.maxRounds) {
            room.isStarted = false;
            io.to(room.roomName).emit('resetGameState', 'emptyLoot');
            broadcastLobbyList();
            return;
          }
          io.to(room.roomName).emit('lootEnd');
          void sendSelectedSong(room.roomName);
          return;
        }
        tick(hunt);
        for (const id of hunt.players.keys()) io.sockets.sockets.get(id)?.emit('lootState', view(hunt,id));
      }, 100);
    } catch (error) {
      if (rooms[room.roomName] !== room || room.generation !== generation) return;
      room.isStarted = false;
      io.to(room.roomName).emit('resetGameState');
      io.to(room.roomName).emit('catalogError');
      broadcastLobbyList();
      console.error('Error starting game:', error);
    }
  });

  // Nur der Server prüft und punktet. An den Raum geht bis zur Auflösung nur der Status (F08, F38).
  socket.on('userGuess', (payload: unknown) => {
    try {
      const guess = payload && typeof payload === 'object' && 'guess' in payload ? payload.guess : undefined;
      const room = roomOf(socket);
      const client = room && room.clients.find(c => c.id === socket.id);
      if (!client || !room.round || !room.answers.titles.some(g=>g._id===guess)) return;
      // Punkte bucht erst settleRound bei Timer-Ende
      if (!applyGuess(room.round, socket.id, guess as string).accepted) return; // applyGuess coerces with String()
      io.to(room.roomName).emit('guessStatus', { username: client.username });
    } catch (error) {
      console.log('Error in userGuess:', error);
    }
  });

  socket.on('resetGameAndPoints', () => {
    try {
      const room = roomOf(socket);
      if (!room || socket.id !== room.hostId) return;
      room.generation++;
      clearInterval(room.timer);
      clearTimeout(room.pause);
      room.hunt = undefined;
      room.currentSongData = undefined;
      room.isStarted = false;
      broadcastLobbyList();
      room.clients.forEach(c => { c.points = 0; });
      room.round = null;
      clearTimeout(room.readyTimeout); // a pending round start must not fire after a reset
      room.ready = undefined;
      io.to(room.roomName).emit('updatePoints', room.clients);
      io.to(room.roomName).emit('resetGameState');
      io.to(room.roomName).emit('resetPoints');
    } catch (error) {
      console.log('Error in resetGameAndPoints:', error);
    }
  });

  socket.on('startGameAndHideButton', () => {
    try {
      const room = roomOf(socket);
      if (!room || socket.id !== room.hostId) return;
      io.to(room.roomName).emit('hideStartButton');
    } catch (error) {
      console.log('Error in startGameAndHideButton:', error);
    }
  });

  socket.on('sendMessage', (message: unknown) => {
    try {
      const room = roomOf(socket);
      const client = room && room.clients.find(c => c.id === socket.id);
      if (!client) return;
      // Absender kommt aus der Session, nicht aus der Payload (F38)
      io.to(room.roomName).emit('receiveMessage', { username: client.username, message: String((message && (message as { message?: unknown }).message) || '').slice(0, 500) });
    } catch (error) {
      console.log('Error in sendMessage:', error);
    }
  });
});