# Deployment

Für den Repo-Verantwortlichen. Stand: Phase 1, Schritt 1 (Vite + React 18 + TypeScript).

**Wichtig:** Frontend, REST-API und Game-Server zusammen deployen. Die Socket-Events haben sich mit F08 geändert, die Start-Commands mit Schritt 1.

## Frontend (Vercel)

**Kein Dashboard-Eingriff nötig.** `vercel.json` überschreibt das alte CRA-Preset: Framework Vite, `npm ci`, `npm run build`, Output `dist`, dazu ein SPA-Rewrite, damit ein Reload auf `/multiplayer` kein 404 liefert. Die Node-Version kommt aus `engines` (>= 22.18). Der Preview-Build von `dev` ist damit grün (20.12.2026).

- Production-Branch bleibt `main`. Jeder Push auf `dev` erzeugt nur eine Preview-URL. Live geht es erst mit dem Merge `dev` → `main`.
- Die `CI`-Variable ist nicht mehr nötig, Lint läuft in GitHub Actions.
- Die Preview-Builds nutzen die Live-Server auf Render. Solange Render den alten Code fährt, kann der Multiplayer in der Preview hängen (Socket-Events seit F08 geändert).

## REST-API `server/` (Render, https://vmq.onrender.com)

| | Ist | Soll |
| --- | --- | --- |
| Node | ? | **>= 22.18** (führt `.ts` per Type-Stripping direkt aus) |
| Build Command | `npm install` | `npm install` |
| Start Command | `node server.js` | **`npm start`** (= `node server.ts`) |
| Env | `ATLAS_URI`, `PORT` | unverändert |

## Game-Server `socketio-server/` (Render, https://vmq-server.onrender.com)

Für änderbare Tipps muss auch der Game-Server den Stand ab `49251ff` enthalten. Bei einer Vercel-Preview den aktiven Render-Commit prüfen. Der Server auf `127d6b7` nimmt nur den ersten Tipp an. Render startet aktuell `node socketserver.js`. Auf Linux verweist dieser Pfad auf `socketserver.ts`.

| | Ist | Soll |
| --- | --- | --- |
| Node | >= 22.18 (seit F08) | >= 22.18 |
| Start Command | `npm start` / `node socketserver.js` | **`npm start`** (= `node socketserver.ts`) |
| Env | `PORT`, `ytapi` | dazu optional `API_URL` |

## Env-Variablen

Alle neuen Variablen haben die Live-URLs als Default. Für Live muss man also nichts setzen.

| Variable | Wo | Default | Zweck |
| --- | --- | --- | --- |
| `VITE_API_URL` | Frontend (Build-Zeit) | `https://vmq.onrender.com` | REST-API |
| `VITE_SOCKET_URL` | Frontend (Build-Zeit) | `https://vmq-server.onrender.com` | Game-Server |
| `API_URL` | Game-Server | `https://vmq.onrender.com` | Quelle für `/getAll` |

## Checks

- GitHub Actions (`.github/workflows/ci.yml`) bei Push und PR auf `dev`/`main`: Lint, `tsc`, Vitest, `node --test` in beiden Servern, `vite build`.
- Playwright (`npm run e2e`) läuft nur lokal, gegen eine In-Memory-MongoDB, die aus `/getAll` geseedet wird. Die Live-DB wird nie beschrieben.

## Beachten beim Deploy nach Schritt 2 (Stand 20.12.2026)

- **Alle drei Dienste zusammen deployen.** Neu ist das Socket-Event `songReady`: Der Server startet den Countdown erst, wenn alle Spieler den Song hören. Mit einem alten Frontend wartet er pro Runde die vollen 6 s Fallback, das Spiel läuft aber trotzdem.
- **Render, REST-API:** Ohne `ATLAS_URI` bricht der Server jetzt beim Start mit einer Fehlermeldung ab. Die Variable im Dashboard prüfen.
- **Render, Game-Server:** Benutzernamen und Lobbynamen müssen 1–24 Zeichen lang sein, sonst schickt der Server `error_message`.
- **Vercel:** Keine neuen Env-Variablen. Der Build braucht die nativen Tailwind-Binaries (lightningcss, oxide), Linux-Builds holen sie automatisch über npm.
- **Nach dem Deploy testen**, mit zwei Geräten und Ton:
  - Startet der Countdown erst mit der Musik?
  - Öffnet das Video nach der Runde an der Stelle des Timers?
  - Funktioniert der Light/Dark-Umschalter?
  - Sind die Schriften sichtbar?

## Battle Royale

Für `/royale` müssen Frontend und Spielserver den neuen Modus enthalten. Die REST-API bleibt unverändert. Eine Frontend-Preview mit dem alten Spielserver erreicht den neuen Socket.IO-Namespace nicht. Für lokale Tests `VITE_SOCKET_URL=http://localhost:5002` setzen und in `socketio-server/` mit `npm start` starten. Ein laufendes Match liegt im Speicher einer Instanz und endet beim Neustart.
