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
- Commit-Messages nach [Conventional Commits](https://www.conventionalcommits.org): `<typ>(<scope>): <was passiert>`. Das Präfix zeigt sofort, um welche Art von Änderung es geht. Der Scope ist optional (`client`, `server`, `game-server`, `e2e`).
  - `feat` neues Feature, `fix` Bugfix, `refactor` Umbau ohne Verhaltensänderung
  - `test` Tests, `docs` Doku, `ci` Workflows
  - `build` Build-Tooling und Dependencies, `chore` Sonstiges (Memory, Config)
  - Beispiel: `feat(game-server): settle points only when the timer ends`.
- Neue Dateien in TypeScript (`.ts`/`.tsx`). Bestehende JS-Dateien nur migrieren, wenn man sie ohnehin anfasst.
- Scope klein halten: nur ändern, was die Aufgabe braucht.
- UI und Design folgen [docs/PRODUCT.md](docs/PRODUCT.md) und [docs/DESIGN.md](docs/DESIGN.md). Der Stack dort ist entschieden (Vite + React 18 ab Phase 1). Eine Library kommt mit dem ersten Screen, der sie braucht; Libraries außerhalb dieser Liste nur nach Rückfrage.

## Test-Driven Development

Neue Logik und Bugfixes: **erst ein roter Test, dann der Code, dann aufräumen.**
- Frontend: `npm test` (Vitest). Server und Game-Server: `npm test` (`node --test`). End-to-End: `npm run e2e` (Playwright, lokal).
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

Root (React-Frontend, Vite + React 18 + TypeScript strict):
- `npm i`, dann `npm start`: Vite-Dev-Server auf http://localhost:3000.
- `npm run build`: Production-Build nach `dist/` (nicht eingecheckt).
- `npm test` (Vitest), `npm run lint` (ESLint, 0 Warnungen), `npm run typecheck` (tsc).
- `npm run e2e`: Playwright gegen localhost. Startet In-Memory-MongoDB 7.0.14 (einmal lesend aus `/getAll` geseedet, Cache in `e2e/.cache/`), beide Server und Vite. Debug-Ausgabe: `E2E_DEBUG=1`.

Backends (je eigenes `package.json` und `node_modules`, TypeScript per Node-Type-Stripping, Node >= 22.18, kein Build):
- `server/`: `npm start` (`node server.ts`). Braucht `ATLAS_URI` (Env oder `server/config.env`). `PORT` ist standardmäßig 5000. `npm test`, `npm run typecheck`.
- `socketio-server/`: `npm start` (`node socketserver.ts`), Port `PORT` oder 5002. Env: `ytapi` (YouTube Data API Key), optional `API_URL`. `npm test`, `npm run typecheck`.
- Nur löschbare TS-Syntax (`erasableSyntaxOnly`), relative Imports mit `.ts`-Endung.

CI (`.github/workflows/ci.yml`): Lint, tsc, Vitest, `node --test` in beiden Servern, `vite build`. Deployment-Settings: [docs/deployment.md](docs/deployment.md).

## Architektur

Drei getrennte Deployables:

1. **Frontend** (`src/`): Vite + React 18 + TypeScript, react-router v6, Semantic UI React (CSS per CDN in `src/index.tsx`), `react-youtube`. Die Routen stehen in `src/index.tsx`: `/` Home, `/singleplayer` Game, `/multiplayer` Multiplayer, `/addgame` ApiForm, `/addsong` AddSong_updated. Backend-URLs aus `src/config.ts` (`VITE_API_URL`, `VITE_SOCKET_URL`, Defaults sind die Live-URLs). Deploy auf Vercel (`dist/`, `vercel.json`).
2. **REST API** (`server/`): Express + MongoDB native driver, DB `VMQ`, Collection `Music`. Alle Routen liegen in `server/routes/record.ts`: `/getAll`, `/getGames`, `/addMusic`, `/update`, `/editSong`, `/editGameInfo`, `/approveGame`, `/del`. Ein Dokument pro Spiel: `{game, series, songs[], platforms[], genres[], publisher, developer, approved}`. Neue Spiele starten mit `approved: false`. Gehostet auf https://vmq.onrender.com.
3. **Socket.IO-Game-Server** (`socketio-server/socketserver.ts`, Regeln in `game.ts`): Koa + socket.io. Die Lobbys liegen im Speicher (`rooms`). Songauswahl, Timer (20 s Runde, 7 s Pause, 20 Runden), Punkte, Tipps und Chat laufen auf dem Server. Gehostet auf https://vmq-server.onrender.com.

Wichtig:
- Socket-Events: Die `socket.on`/`io.to(room).emit`-Namen in `socketserver.ts` müssen zu denen in `Multiplayer.tsx` passen. Beide Seiten immer gemeinsam ändern.
- `// shortcut:`-Kommentare markieren `!`/`as`-Stellen aus der TS-Migration, die in Phase 1, Schritt 2 aufgelöst werden.

## Empfohlene Claude-Skills/Plugins

Jeder installiert sie selbst. Sie sind optional, aber so arbeiten wir:
- **superpowers**: `brainstorming` vor neuen Features, `systematic-debugging` bei Bugs, `writing-plans` und `executing-plans` für größere Aufgaben.
- **grilling**: Plan oder Idee vor dem Bauen hart hinterfragen lassen.
- **ponytail**: kleinster vollständiger Diff, kein Over-Engineering.
- **mattpocock-skills**: `tdd` für Punktelogik und Server-Code, `code-review` vor dem Merge.
- **frontend-design**: bei neuen oder umgebauten UI-Teilen.
