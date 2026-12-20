# Architektur

Wie VMQ heute gebaut ist und wohin 2.0 geht. Commands und Routen stehen in [../AGENTS.md](../AGENTS.md). Die Diagramme sind Mermaid und werden im selben PR mitgepflegt, in dem sich Events, Routen oder Felder ändern.

## Architektur (Ist)

```mermaid
flowchart LR
  subgraph Client
    FE["React-Frontend (src/)<br/>Vercel"]
    EL["Electron-Wrapper<br/>(public/electron.js)"]
  end
  API["REST API (server/)<br/>Express, Render"]
  GS["Game-Server (socketio-server/)<br/>Koa + Socket.io, Render"]
  DB[("MongoDB Atlas<br/>DB VMQ, Collection Music")]
  YT["YouTube<br/>Embed-Player + Data API"]

  EL --> FE
  FE -- "HTTP (axios)<br/>/getAll, /addMusic, ..." --> API
  FE -- "WebSocket<br/>Lobby, Tipps, Chat" --> GS
  GS -- "GET /getAll" --> API
  API --> DB
  GS -- "Videolänge (ytapi)" --> YT
  FE -- "Embed-Player" --> YT
```

Die URLs von API und Game-Server sind im Frontend hardcodiert.

## Datenmodell (Ist)

Eine Collection `Music`, ein Dokument pro Spiel. Die Songs stecken als Array im Spiel-Dokument. Freigegeben wird pro Spiel (`approved`) und pro Song (`songapproved`).

```mermaid
erDiagram
  MUSIC ||--o{ SONG : "songs[] (eingebettet)"
  MUSIC {
    ObjectId _id PK
    string game "Spielname, dient als Schlüssel in /update und /editSong"
    string series
    array platforms "string[]"
    array genres "string[]"
    string publisher
    string developer
    boolean approved "neue Spiele: false"
  }
  SONG {
    string name
    string link "YouTube-ID"
    array composers "string[] oder string"
    boolean songapproved
  }
```

Stolpersteine:
- Die Routen identifizieren ein Spiel über `game` (den Namen), nicht über `_id`. Eine Umbenennung über `/editGameInfo` ändert also den Schlüssel.
- `composers` ist mal ein Array, mal ein String. `AddSong_updated.tsx` fängt beides ab.
- `/approveGame` gibt **alle** ungeprüften Spiele frei, `/del` löscht **alle** ungeprüften. Keine dieser Routen braucht einen Login (Leitplanke d).

## Datenmodell (Ziel 2.0)

Aus [anforderungen.md](anforderungen.md#datenmodell). Ob das als getrennte MongoDB-Collections umgesetzt wird, ist noch offen. `Lobby` lebt nur im Speicher des Game-Servers und fehlt deshalb im Diagramm.

```mermaid
erDiagram
  SERIES ||--o{ GAME : enthaelt
  GAME ||--o{ SONG : hat
  USER ||--o{ SONG : "schlaegt vor / prueft"
  SONG ||--o{ GUESS : "wird geraten in"
  USER ||--o{ GUESS : tippt
  SONG ||--o{ REPORT : "wird gemeldet"
  USER ||--o{ REPORT : meldet

  SERIES {
    id id PK
    string name
  }
  GAME {
    id id PK
    string title
    string slug
    id seriesId FK
    int releaseYear
    string publisher
    string developer
    array aliases "z. B. BotW"
    array platforms
    array genres
    string status
  }
  SONG {
    id id PK
    id gameId FK
    string title
    string youtubeId
    int durationSec
    array composers
    string status "pending | approved | rejected | broken"
    id submittedBy FK
    id reviewedBy FK
    date createdAt
  }
  USER {
    id id PK
    string displayName
    string provider "discord | google"
    string role "user | moderator | admin"
    string skinId
    date createdAt
  }
  GUESS {
    id roundId
    id songId FK
    id userId FK
    string guess
    boolean isCorrect
    int answeredMs
    int points
  }
  REPORT {
    id id PK
    id songId FK
    id userId FK
    string reason
    string status
  }
```

## Multiplayer-Ablauf (Ist, seit F08)

Server-Konstanten in `socketserver.ts`: 20 s pro Runde, 7 s Pause, Standard 20 Runden. Die Spielregeln (Tipp prüfen, Punkte, Auflösung, Sieger) liegen als reine Funktionen in `socketio-server/game.ts` und sind mit `npm test` (`node --test`) abgedeckt. Der Server ist die einzige Wahrheit (Leitplanken a und b).

```mermaid
sequenceDiagram
  participant H as Host (Browser)
  participant P as Spieler (Browser)
  participant GS as Game-Server
  participant API as REST API

  H->>GS: createLobby
  GS-->>H: lobbyCreated, updateClients
  P->>GS: joinLobby {roomName, password, username, skin}
  GS-->>P: updateClients (an den Raum)
  H->>GS: resetGameAndPoints, startGameAndHideButton, startGame (nur Host)
  GS->>API: GET /getAll (einmal, dann im Speicher)
  loop pro Runde (maxRounds)
    GS-->>P: startTimer, updateTimer jede Sekunde
    GS-->>P: gameStarted({video}) nur die Video-URL
    P->>GS: userGuess {guess} (bis Timer-Ende änderbar)
    GS->>GS: applyGuess: letzten Tipp speichern, bei Timer-Ende werten
    GS-->>P: guessStatus {username} (kein Tipp-Text)
    GS-->>P: timerFinished(roundResult) Lösung, alle Tipps, richtig/falsch
    GS-->>P: updatePoints(room.clients)
    GS-->>P: nach 7 s nextSongLoading
  end
  GS-->>P: winnerAnnounced(winners) alle mit Höchstpunktzahl
```

Entfernt mit F08/F38: `sendPoints`, `sendWinner`, `loadNextSong`, `updateGuesses`. Namen und Chat-Absender kommen aus der Server-Session, nicht aus der Payload. Bekanntes Restrisiko: Die YouTube-ID in der Video-URL ist sichtbar (F36).

## Ordnerstruktur

| Pfad | Inhalt |
| --- | --- |
| `src/index.tsx` | Router und Routen, Semantic-UI-CSS |
| `src/config.ts` | Backend-URLs (`VITE_API_URL`, `VITE_SOCKET_URL`) |
| `src/Sites/` | Seiten: `Home`, `Game` (Singleplayer), `Multiplayer`, `ApiForm` (/addgame), `AddSong_updated` (/addsong) |
| `server/routes/record.ts` | Alle REST-Routen |
| `server/music.ts` | Dokument für `/addMusic` (`approved: false`) |
| `server/db/conn.ts` | MongoDB-Verbindung (`ATLAS_URI` aus Env oder `server/config.env`) |
| `socketio-server/socketserver.ts` | Lobbys, Songauswahl, Timer, Punkte, Chat |
| `socketio-server/game.ts`, `youtube.ts` | Spielregeln, Videolänge (reine Funktionen, getestet) |
| `e2e/` | Playwright-Tests mit In-Memory-MongoDB |

## Historie

Das UML-Klassendiagramm aus dem ursprünglichen Schulprojekt (POS). **Nicht mehr aktuell:** Die Socket-Seite (`gameService`, `socketService`, `gameController`, `RoomController`, `MainController`) gibt es so nicht. Heute liegt die Spiellogik in `socketio-server/socketserver.ts` und `game.ts`. Die Frontend-Seiten passen grob, `addGame` heißt heute `ApiForm`.

![Altes UML-Klassendiagramm](img/uml-klassendiagramm-alt.png)

## Battle Royale

Die Seite `/royale` nutzt den separaten Socket.IO-Namespace `/royale` auf dem vorhandenen Spielserver. `royale.ts` hält Räume, Songkatalog, Lösungen und Tipps im Speicher. Nur der öffentliche Zustand aus `arena.ts` wird übertragen. Der erste verbundene Mensch ist Host. Beim Verlassen übernimmt der nächste Mensch. Ohne menschliche Spieler wird der Raum gelöscht.

```mermaid
sequenceDiagram
  participant P as Browser
  participant S as Spielserver /royale
  P->>S: enter {name,code} (leer erzeugt Raum)
  S-->>P: arena (lobby, sechsstelliger Code)
  P->>S: launch (Host)
  S->>S: Katalog aus /getAll laden, Bots ergänzen
  loop 5 Runden
    P->>S: move {x,y,target} (Richtung oder Ziel)
    S-->>P: arena (hunt, 10 Hz, 16 s)
    S-->>P: arena (listen, Video und Optionen)
    P->>S: ready (max. 6 s warten)
    S-->>P: arena (quiz, 14 s)
    P->>S: pick (Titel, bis zum Ablauf änderbar)
    S-->>P: Bestätigung nur an den Absender
    S-->>P: arena (reveal, Lösung und Punkte, 5 s)
  end
  S-->>P: arena (end, Rangliste)
  P->>S: launch (Revanche mit denselben Spielern)
```

Jede eingesammelte Platte zählt als Los für die Songauswahl. Ohne Fund zieht der Server aus allen angebotenen Titeln. Eine Platte bringt 10 Punkte, ein richtiger Tipp 100 und ein selbst gesammelter Treffer weitere 50. Ein Fehlversuch kostet 35 HP. Schilde blocken Schaden. Der Sturm kostet 3 HP pro Tick. Bei 0 HP verliert der Spieler bis zu 30 Punkte und kehrt nach zwei Sekunden zurück. Zu Rundenbeginn gibt es 25 HP zurück, bei K. o. volle HP. Gleichstände bleiben geteilt.
