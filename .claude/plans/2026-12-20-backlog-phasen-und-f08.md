# Plan: VMQ 2.0, Backlog in Phasen ordnen und mit F08 starten

## Context

Die Design-Grundlage steht (`docs/PRODUCT.md`, `docs/DESIGN.md`, Audit 5/20). Der Backlog (`docs/user-stories.md`, F01–F26) ist aber nicht geordnet. Die Roadmap und das Technik-Kapitel in `docs/anforderungen.md` beschreiben noch den verworfenen Next.js/Supabase-Neuaufbau. Live-Test 1 hat Punkte ergeben, die als Stories fehlen. Ziel:
1. Eine verbindliche Reihenfolge in Phasen und ein ergänzter Backlog (PR 1).
2. Danach die erste Code-Änderung: Der Socket-Server wird zur einzigen Wahrheit (F08 + Socket-Lücken), per TDD (PR 2).

Beide PRs gehen mit Ziel-Branch **`dev`**.

## Entscheidungen aus der Grill-Session (20.12.2026)

- **Reihenfolge:** Security zuerst, dann Design. Phasen 0–6 wie unten.
- **Erster PR:** F08 plus alle Socket-Lücken in einem PR.
- **Live-Tipps:** Während der Runde nur der Status (tippt / gesperrt). Tipp-Text und richtig/falsch erst mit der Auflösung.
- **Neue Stories:** Lobby-Komfort, Moderation im Spiel, Qualität & Betrieb. Chat-Reaktionen und der KI-Mitspieler kommen **nicht** in den Backlog.
- **Server-Code:** neue Logik in TypeScript ohne Build (Node führt `.ts` direkt aus), `engines.node >= 22.18`.
- **Tipp-Prüfung:** normalisiert (Groß-/Kleinschreibung, Leerzeichen, Satzzeichen egal). Aliasnamen und Fuzzy-Suche kommen mit F02.
- **REST-Schutz:** wartet auf Login (F18/F19, Phase 4). **Bewusstes Restrisiko:** Bis dahin bleiben `/approveGame` und `/del` ohne Schutz.
- **Nur freigegebene Songs (F15):** erst mit der Moderations-Queue (Phase 4).
- **YouTube-ID sichtbar:** bekanntes Restrisiko, eigene Story in Phase 5.
- **Stack:** entschieden wie in `docs/DESIGN.md`. Technische Folge: Tailwind v4 läuft nicht unter Create React App 5, und Semantic UI React bricht unter React 19, solange alte Screens parallel laufen. Phase 1 stellt deshalb auf **Vite + React 18** um.

## Phasen

| Phase | Inhalt | Stories |
|---|---|---|
| 0 Fair Play | Server ist die einzige Wahrheit | F08, F38 |
| 1 Fundament | Vite, React 18, Tailwind v4, shadcn, Tokens, Fonts, i18n, Einstellungen, CI | F37, F33, F26 |
| 2 Wow-Update | Start + Solo neu: Guess Box, Auflösung, Feedback | F01, F02, F04, F05, F32, F39 |
| 3 Lobby | Lobby, Chat, Podest, Reconnect, Komfort | F07, F09, F10, F27, F28, F29, F30 |
| 4 Content & Accounts | Login, Rollen, Formular, Moderation, Recht | F11–F15, F18, F19, F35 |
| 5 Extras | Einstellungen pro Runde, Bonus, Profile, Playlists usw. | F03, F06, F16, F17, F20, F21, F22, F25, F31, F34, F36 |
| 6 Battle Royale | Karte, Items | F23, F24 |

Neue Stories (Prio ist mein Vorschlag, der PO bestätigt):

| ID | Bereich | Story | Prio | Phase |
|---|---|---|---|---|
| F27 | Multiplayer | Bereit-Button pro Spieler, Autostart wenn alle bereit oder nach Countdown | Should | 3 |
| F28 | Multiplayer | Lobby-Liste aktualisiert sich live (Spielerzahl stimmt) | Should | 3 |
| F29 | Multiplayer | AFK-Erkennung nach 3 Runden ohne Tipp | Could | 3 |
| F30 | Multiplayer | Host kann Spieler kicken und stummschalten | Should | 3 |
| F31 | Moderation | Chat-Nachrichten melden, Slow-Mode | Could | 5 |
| F32 | Qualität | Fehler abfangen: Retry bei Timeout/Kaltstart, tote Videos überspringen und als `broken` markieren, definierte Leerzustände | Must | 2 |
| F33 | Qualität | CI pro PR: Lint, Typen, Tests | Must | 1 |
| F34 | Qualität | Zentrales Fehler-Logging auf dem Server | Could | 5 |
| F35 | Recht | Impressum und Datenschutzerklärung vor öffentlichem Betrieb | Must | 4 |
| F36 | Fairness | Prüfen, ob die YouTube-ID das Spiel verraten kann, ohne die Nutzungsbedingungen zu verletzen | Could | 5 |
| F37 | Fundament | Umstieg auf Vite + React 18, Tailwind v4, shadcn, Tokens und Fonts aus DESIGN.md, i18n-Gerüst | Must | 1 |
| F38 | Multiplayer | Socket-Server als einzige Wahrheit: Host-Rechte, Name aus der Session, Tipps erst bei Auflösung sichtbar, kein Client-Sieger | Must | 0 |
| F39 | Spielen | Keine ganze Datenbank im Client: Endpunkt nur mit Spielnamen für die Suche, Song pro Runde | Must | 2 |

## PR 1: `docs/backlog-phases` (von `dev`)

- `docs/user-stories.md`: Spalte **Phase** ergänzen, nach Phase sortieren, F27–F39 aufnehmen. Bei F19 vermerken: schützt auch die REST-Schreibrouten.
- `docs/anforderungen.md`: Roadmap und Kapitel "Technik und Architektur" auf bestehenden Stack + Vite/React 18 + Phasen 0–6 umschreiben. Offene Fragen abhaken, die geklärt sind (ungeprüfte Songs: erst mit Queue).
- `docs/DESIGN.md`: "Stack Proposal (not decided)" wird zu "Stack". Der Eintrag zum Stack unter Open Decisions entfällt, dazu ein Satz zu Vite + React 18.
- `AGENTS.md`: Satz "Libraries erst nach Entscheidung" anpassen. Testbefehl für den Socket-Server ergänzen (`node --test`).
- `PROGRESS.md`, `.claude/memory/session-context.md` (Stack entschieden, Phasen) und `decisions.md` (Phasen, Restrisiken REST und YouTube-ID).

## PR 2: `fix/f08-server-authority` (von `dev`, nach PR 1)

Befunde, die der PR schließt (`socketio-server/socketserver.js`):
- **Lösung im Client:** `gameStarted` enthält `currentGame` und `currentSong` (`sendSelectedSong`, auch beim Beitritt in `joinLobby`).
- **Ungeprüfte Punkte:** `sendPoints` und `userGuess` übernehmen `points` bzw. `isCorrect` vom Client.
- **Globaler Sieger:** `sendWinner` sendet per `io.emit` an alle Lobbys.
- **Keine Host-Prüfung:** `resetGameAndPoints` und `startGameAndHideButton` darf jeder auslösen.
- **Fälschbare Identität:** Namen und Chat-Absender kommen vom Client.
- **Toter Code:** `loadNextSong` ruft `sendSelectedSong()` ohne Raum auf.

Schritte (TDD):
1. **Rote Tests zuerst:** `socketio-server/game.test.ts` mit `node --test` (eingebaut, keine Dependency):
   - `publicSong()` enthält weder Spielname noch Songname, nur die Video-URL.
   - `normalize()` behandelt "The Legend of Zelda: BotW" und "the legend of zelda botw" gleich.
   - `applyGuess()`: richtig +1, falsch 0, ein zweiter Tipp derselben Runde wird ignoriert, nach Timer-Ende wird ignoriert.
   - `roundResult()` liefert Lösung, Tipps und Punkte für die Auflösung.
   - `winners()` liefert alle mit Höchstpunktzahl (geteilte Plätze bleiben).
2. **Logik auslagern:** reine Funktionen in `socketio-server/game.ts`. Der Rundenzustand pro Raum (`room.guesses`, `room.currentSongData`) bleibt in `rooms`, keine neue Abstraktion.
3. **`socketserver.js` umbauen** (bleibt JS, nimmt die Funktionen aus `game.ts`):
   - `gameStarted` sendet nur `publicSong(...)`.
   - `userGuess {guess}` prüft der Server. An den Raum geht nur `guessStatus {username, locked: true}`.
   - `timerFinished` sendet `roundResult` (Lösung, Tipps, richtig/falsch, Punkte), danach `updatePoints`.
   - `sendPoints`, `sendWinner` und `loadNextSong` werden entfernt. `announceWinner` bleibt die einzige Quelle für Sieger und nutzt `winners()`.
   - `resetGameAndPoints` und `startGameAndHideButton` nur mit `socket.id === room.hostId`. Den Reset setzt der Server selbst (`points = 0` aller Raum-Clients).
   - `username` und der Chat-Absender kommen aus dem Raum-Client des Sockets, nicht aus der Payload.
   - `package.json`: `"test": "node --test"`, `"engines": { "node": ">=22.18" }`.
4. **Client `src/Sites/Multiplayer.js`:**
   - Eigene Prüfung und Punkte entfernen (`isCorrect`, `sendPoints`).
   - Tipp nur senden und Status anzeigen.
   - Lösung, Tipps und "Last game info" aus `roundResult` lesen.
   - Debug-Button entfernen.
   - Bleibt JS, weil der TS-Rework dieser Datei in Phase 2/3 kommt.
5. **Docs:** Sequenzdiagramm "Multiplayer-Ablauf" in `docs/architektur.md` auf den Zielablauf setzen. F08 und F38 auf "erledigt", Testphase-Hinweis, PROGRESS.md, Memory.

## Verification

- `cd socketio-server && npm test`: Die Tests aus Schritt 1 sind vor dem Umbau rot und danach grün.
- `npm test` (Root, Jest) bleibt grün. Den Build prüft `npm run build`.
- **Manuell:**
  - Game-Server lokal starten (`node socketserver.js`, Port 5002, URL im Client temporär auf localhost) und `npm start` ausführen.
  - Zwei Browserfenster in eine Lobby setzen.
  - In DevTools → Network → WS prüfen: `gameStarted` ohne Spielnamen, während der Runde nur `guessStatus`.
  - Erwartung: Die Lösung kommt erst mit `timerFinished`. Ein richtiger Tipp gibt in beiden Fenstern +1, ein Nicht-Host kann nicht resetten.
- Danach `/code-review` bzw. pr-review-toolkit auf den Diff, dann PR nach `dev`.
