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

Migration für den reinen Spielebestand vor Einführung weiterer Medientypen in `server/` mit `node migrateGames.ts` prüfen. Nach dem Backend-Update mit `node migrateGames.ts --apply` ausführen. Die BSON-Sicherung der betroffenen Dokumente im Arbeitsverzeichnis geschützt aufbewahren. Anschließend den Prüflauf wiederholen.

Eine Collection `Music`, ein Dokument pro Spiel. Die Songs stecken als Array im Spiel-Dokument. Freigegeben wird pro Spiel (`approved`) und pro Song (`songapproved`).

```mermaid
erDiagram
  MUSIC ||--o{ SONG : "songs[] (eingebettet)"
  MUSIC {
    ObjectId _id PK
    string mediaType "game für bestehende und neu angelegte Spiele"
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

  H->>GS: createLobby (optional loot mit seconds und capacity)
  GS-->>P: lobbyList mit loot und isStarted
  GS-->>H: lobbyCreated, updateClients
  P->>GS: joinLobby {roomName, password, username, skin}
  GS-->>P: updateClients (an den Raum)
  H->>GS: resetGameAndPoints, startGameAndHideButton, startGame (nur Host)
  GS->>API: GET /getAll (einmal, dann im Speicher)
  opt Looting
    GS->>GS: 16 Sektoren mit je 2–7 Noten und 0–3 Kisten erzeugen
    loop bis zum Zeitlimit oder alle bereit
      GS-->>P: lootState (Sektor, Positionen, eigenes Inventar, Restzeit)
      P->>GS: lootAction (spawn, walk, stop, take, drop, ready)
      GS->>GS: Bewegung, Distanz, Inventar und Zeit prüfen
    end
    GS->>GS: Pro Spiel je Fund ein anderes Video ziehen und alle Sammler speichern
    alt Mindestens ein spielbarer Fund
      GS->>GS: Runden mischen und maxRounds auf deren Anzahl setzen
      GS-->>P: lootEnd
    else Keine Runden
      GS-->>P: resetGameState(emptyLoot) zurück in den Raum
    end
  end
  loop pro Runde (maxRounds)
    GS-->>P: gameStarted({video}, maxRounds) Video-URL und Rundenzahl
    GS-->>P: startTimer, updateTimer jede Sekunde
    P->>GS: userGuess {guess} (bis Timer-Ende änderbar)
    GS->>GS: applyGuess: letzten Tipp speichern, bei Timer-Ende werten
    GS-->>P: guessStatus {username} (kein Tipp-Text)
    GS-->>P: timerFinished(roundResult) Lösung, alle Tipps, richtig/falsch, bei Looting auch collectors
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
