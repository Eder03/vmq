# AGENTS.md

Einzige Quelle der Wahrheit für alle Coding-Agents (Claude Code, Codex, Gemini, …) und Devs in diesem Repo. `CLAUDE.md` und `GEMINI.md` verweisen nur hierher.

## Projekt

VMQ = Videospielmusik-Quiz (https://vmq.vercel.app): Ein Songausschnitt läuft, Spieler erraten das Spiel. Single- und Multiplayer. Wir bauen **Version 2.0** auf dem bestehenden Stack, mit **schrittweiser TypeScript-Migration** (kein Neuaufbau auf einem anderen Framework).

- Was gerade läuft: [PROGRESS.md](PROGRESS.md)
- Backlog nach Phasen mit Status: [docs/user-stories.md](docs/user-stories.md). Gearbeitet wird in Phasen-Reihenfolge. Agents pushen und mergen nur nach `dev`; nach `main` merged nur der User.
- Architektur und Diagramme: [docs/architektur.md](docs/architektur.md)
- Alles weitere (Anforderungen, Tests): [docs/README.md](docs/README.md)

## Vor Arbeitsbeginn

1. `PROGRESS.md` lesen (neueste Einträge oben).
2. Offene Branches und PRs checken: `git branch -a`, `gh pr list`. Nicht an etwas arbeiten, das schon jemand anderes macht.
3. **Unklar? Nachfragen statt raten (Grill-me).** Ist die Aufgabe mehrdeutig oder fehlt eine Entscheidung, stellt der Agent gezielte Fragen, *bevor* er Dateien ändert. Claude Code nutzt dafür Pop-ups (AskUserQuestion), andere Agents fragen im Chat. Eine Frage pro unklarem Punkt, mit Empfehlung.

## inbox/ (Context-Dump)

In `inbox/` werfen Devs rohen Kontext ab (Screenshots, Notizen, Dokumente). Liegt dort etwas, wird es eingeordnet, an die richtige Stelle verschoben und aus `inbox/` entfernt. Ist unklar, wohin es gehört: nachfragen. Ablauf: [inbox/README.md](inbox/README.md).

## Harte Security-Leitplanken (nicht aufweichen)

- **(a)** Die Lösung (`currentGame`) wird **nie vor Timer-Ende** an den Client gesendet. Aktuell die Hauptlücke: der Server schickt `selectedsong.currentGame` mit jedem Song an alle Browser (Testphase 1: 17/18 Treffer ohne Ton).
- **(b)** Punkte werden **nur serverseitig** berechnet. Der Client schickt nur den Tipp (heute manipulierbar über `sendPoints`).
- **(c)** **Keine Secrets committen** (`.env`, `config.env`, API-Keys).
- **(d)** Schreibende Endpunkte brauchen **Auth + Rolle** (Gast / Nutzer / Moderator / Admin).

## Code-Konventionen

- Code, Bezeichner, Commit-Messages: Englisch. UI-Texte zuerst Englisch, Deutsch per Spracheinstellung (i18n); keine Sprachmischung auf einem Screen.
- Neue Dateien in TypeScript (`.ts`/`.tsx`). Bestehende JS-Dateien nur migrieren, wenn man sie ohnehin anfasst.
- Scope klein halten: nur ändern, was die Aufgabe braucht.
- UI und Design folgen [docs/PRODUCT.md](docs/PRODUCT.md) und [docs/DESIGN.md](docs/DESIGN.md). Der Stack dort ist entschieden (Vite + React 18 ab Phase 1). Eine Library kommt mit dem ersten Screen, der sie braucht; Libraries außerhalb dieser Liste nur nach Rückfrage.

## Test-Driven Development

Neue Logik und Bugfixes: **erst ein roter Test, dann der Code, dann aufräumen.**
- Frontend: `npm test` (Jest). Server und Game-Server: `node --test` (eingebaut, keine neue Dependency).
- Testbare Logik (Tipp prüfen, Punkte rechnen) als reine Funktion herausziehen, Handler bleiben dünn.
- Live-Testrunden: eine Datei pro Runde in `docs/tests/`.

## Doku pflegen

Story-Status in `docs/user-stories.md` nachziehen. Wer ein Socket-Event, eine Route oder ein Datenfeld ändert, aktualisiert das Diagramm in `docs/architektur.md`.

## Zusammenarbeit (mehrere Agents und Devs)

- Direkt auf `dev` arbeiten, nie auf `main`. Eigene Branches oder Worktrees nur, wenn der User das ausdrücklich sagt; nach dem Merge in `dev` lokal und remote löschen.
- Kleine, fokussierte Commits und PRs mit klarer Message.
- Keine großflächigen Auto-Refactors (Formatierung, Umbenennungen, Ordner-Umbau) ohne Absprache.
- Generierten Code vor dem Mergen reviewen.
- **Vor dem Beenden** oben in `PROGRESS.md` einen Kurz-Eintrag ergänzen: Agent-Name, Gemacht, Warum, Offene TODOs.

## Commands

Root (React-Frontend, Create React App):
- `npm i`, dann `npm run vmq`: CRA-Dev-Server auf :3000 plus Electron-Fenster (Windows-Syntax: `SET BROWSER=none`).
- `npm start`: nur Browser, http://localhost:3000.
- `npm run build`: Production-Build nach `build/`.
- `npm test`: Jest über react-scripts. Einzelne Datei: `npm test -- src/Foo.test.js`.

Backends (je eigenes `package.json` und `node_modules`):
- `server/`: `node server.js`. Braucht `server/config.env` mit `ATLAS_URI` (MongoDB Atlas). `PORT` ist standardmäßig 5000.
- `socketio-server/`: `npm start`, Port `PORT` oder 5002. Braucht die Env-Variable `ytapi` (YouTube Data API Key). `npm test` führt `node --test` aus; neue Logik als `.ts`, Node führt sie ohne Build aus (Node >= 22.18).

## Architektur

Drei getrennte Deployables:

1. **Frontend** (`src/`): React 17 + react-router v6, Semantic UI React (CSS per CDN in `src/index.js`), `react-youtube`. Die Routen stehen in `src/index.js`: `/` Home, `/singleplayer` Game, `/multiplayer` Multiplayer, `/addgame` ApiForm, `/addsong` AddSong_updated.tsx. `src/Sites/AddSong.js` ist alt und nicht mehr geroutet. Deploy auf Vercel. `build/` ist absichtlich committet, also bei Frontend-Änderungen neu bauen.
2. **REST API** (`server/`): Express + MongoDB native driver, DB `VMQ`, Collection `Music`. Alle Routen liegen in `server/routes/record.js`: `/getAll`, `/getGames`, `/addMusic`, `/update`, `/editSong`, `/editGameInfo`, `/approveGame`, `/del`. Ein Dokument pro Spiel: `{game, series, songs[], platforms[], genres[], publisher, developer, approved}`. Neue Spiele starten mit `approved: false`. Gehostet auf https://vmq.onrender.com.
3. **Socket.IO-Game-Server** (`socketio-server/socketserver.js`): Koa + socket.io. Die Lobbys liegen im Speicher (`rooms`). Songauswahl, Timer (20 s Runde, 7 s Pause, 20 Runden), Punkte, Tipps und Chat laufen auf dem Server. Gehostet auf https://vmq-server.onrender.com.

Wichtig:
- Die Backend-URLs sind im Frontend **hardcodiert** (`axios.get('https://vmq.onrender.com/...')`, `io('https://vmq-server.onrender.com')` in `Multiplayer.js`). Lokale Entwicklung trifft also Produktion. Eine auskommentierte `localhost:5002`-Zeile steht in `Multiplayer.js`.
- Socket-Events: Die `socket.on`/`io.to(room).emit`-Namen in `socketserver.js` müssen zu denen in `Multiplayer.js` passen. Beide Seiten immer gemeinsam ändern.
- `src/Service/socketService` und `src/Service/gameService` sind ungenutzte Reste.
- `axios` ist keine direkte Dependency im Root-`package.json`, es wird nur transitiv aufgelöst.
- Electron-Einstieg: `public/electron.js`.

## Empfohlene Claude-Skills/Plugins

Jeder installiert sie selbst. Sie sind optional, aber so arbeiten wir:
- **superpowers**: `brainstorming` vor neuen Features, `systematic-debugging` bei Bugs, `writing-plans` und `executing-plans` für größere Aufgaben.
- **grilling**: Plan oder Idee vor dem Bauen hart hinterfragen lassen.
- **ponytail**: kleinster vollständiger Diff, kein Over-Engineering.
- **mattpocock-skills**: `tdd` für Punktelogik und Server-Code, `code-review` vor dem Merge.
- **frontend-design**: bei neuen oder umgebauten UI-Teilen.
