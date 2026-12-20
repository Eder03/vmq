import { registerRoyale } from './royale.ts';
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
  playedGames: string[];
  musicData: Game[];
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
let musicData: Game[] = [];
let clients: Client[] = [];
const countdownDuration = 20;
const pauseDuration = 7;
// Max wait for slow players before the countdown starts anyway.
const readyMaxMs = 6000;

const API_URL = process.env.API_URL || 'https://vmq.onrender.com';
const port = process.env.PORT || 5002;
registerRoyale(io, API_URL);

httpServer.listen(port, () => {
  console.log('listening on ' + port);
});

async function sendSelectedSong(roomName: string) {
  try {
    const room = rooms[roomName];
    if (!room) return;

    // Wir nutzen die globalen musicData, aber die raumspezifischen playedGames
    const data = musicData; 
    
    if (data.length === 0) {
        console.log("Fehler: musicData ist leer. Lade Daten nach...");
        const res = await axios.get<Game[]>(`${API_URL}/getAll`);
        musicData = res.data;
    }

    if (room.playedGames.length === data.length) {
      console.log(`Lobby ${roomName}: Alle Spiele wurden gespielt. Reset.`);
      room.playedGames = [];
    }

    let selectedGame!: Game; // assigned by the loop below
    let isUniqueGame = false;

    // Suche ein Spiel, das in DIESER Lobby noch nicht dran war
    while (!isUniqueGame) {
      const randomGameIndex = Math.floor(Math.random() * data.length);
      selectedGame = data[randomGameIndex];

      if (!room.playedGames.includes(selectedGame.game)) {
        room.playedGames.push(selectedGame.game); 
        isUniqueGame = true;
      }
    }

    const randomSongIndex = Math.floor(Math.random() * selectedGame.songs.length);
    const selectedSongData = selectedGame.songs[randomSongIndex];

    const videoDuration = await getVideoDuration(selectedSongData.link);
    const maxStartTime = videoDuration > 30 ? videoDuration - 30 : 0;
    const startTime = Math.floor(Math.random() * maxStartTime);

    const selectedSong = {
    video: `https://www.youtube.com/embed/${selectedSongData.link}?start=${startTime}&autoplay=1&enablejsapi=1`,
    currentGame: selectedGame,
    currentSong: selectedSongData
};

room.currentSongData = selectedSong; // Lösung bleibt auf dem Server (F08)
room.round = newRound(selectedGame.game);
io.to(roomName).emit('gameStarted', publicSong(selectedSong), room.maxRounds);
   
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
                setTimeout(() => {
                    io.to(roomName).emit('nextSongLoading');
                    setTimeout(async () => {
                        await sendSelectedSong(roomName);
                        startWhenReady(roomName);
                    }, pauseDuration * 1000);
                }, 0);
            } else {
                setTimeout(() => {
                    announceWinner(roomName);
                }, 500);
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
        isStarted: r.isStarted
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
      isStarted: r.isStarted
    }));
    socket.emit('lobbyList', lobbyList);
  });

  // 2. Lobby erstellen
  // 2. Lobby erstellen
// Im Server: socket.on('createLobby', ...)
socket.on('createLobby', (data: unknown) => {
    // Ungültige Payload darf den Server nicht abstürzen lassen
    if (!data || typeof data !== 'object') return socket.emit('error_message', 'Ungültiger Lobby-Name');
    const fields = data as Record<string, unknown>;
    const { password, rounds, username, skin } = fields;
    const roomName = validateName(fields.roomName);
    if (!roomName) return socket.emit('error_message', 'Ungültiger Lobby-Name');
    const name = validateName(username);
    if (!name) return socket.emit('error_message', 'Ungültiger Benutzername');
    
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
        maxRounds: parseInt(rounds as string) || 20, // parseInt coerces non-strings
        clients: [], 
        isStarted: false,
        playedGames: [],
        currentRound: 0,
        musicData: []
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
    if (room.password && room.password !== password) return socket.emit('error_message', 'Falsches Passwort');

    socket.join(roomName);
    socket.roomName = roomName;

    const newPlayer = { 
        id: socket.id, 
        username: name,
        points: 0, 
        skin: skin || "https://raw.githubusercontent.com/Eder03/vmq_skins/main/skins/1.gif" 
    };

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
        room.clients = room.clients.filter(c => c.id !== socket.id);

        // 3. Falls der Raum nun leer ist -> Raum löschen
        if (room.clients.length === 0) {
            if (room.timer) clearInterval(room.timer); // Timer stoppen!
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

  socket.on('startGame', async () => {
    const room = roomOf(socket);
    if (!room || socket.id !== room.hostId) return;
    
    room.isStarted = true;
    room.currentRound = 0;
    room.playedGames = []; // Reset für diesen Raum

    try {
        // Global laden, falls noch nicht geschehen
        if (musicData.length === 0) {
            const res = await axios.get<Game[]>(`${API_URL}/getAll`);
            musicData = res.data;
        }

        await sendSelectedSong(room.roomName);
        startWhenReady(room.roomName);
    } catch (error) {
        console.error("Fehler beim Starten des Spiels:", error);
    }
});

  // Nur der Server prüft und punktet. An den Raum geht bis zur Auflösung nur der Status (F08, F38).
  socket.on('userGuess', (payload: unknown) => {
    try {
      const guess = payload && typeof payload === 'object' && 'guess' in payload ? payload.guess : undefined;
      const room = roomOf(socket);
      const client = room && room.clients.find(c => c.id === socket.id);
      if (!client || !room.round) return;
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