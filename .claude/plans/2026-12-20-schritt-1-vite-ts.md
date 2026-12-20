# Phase 1, Schritt 1: Vite + React 18 + TypeScript

## Context
Der Vercel-Build scheitert, weil CRA mit `CI=true` Lint-Warnungen als Fehler behandelt. Das ist schon seit 4.10. so. Vercel-Settings kann nur der Repo-Hauptverantwortliche ändern. Deshalb fixen wir den alten Code nicht, sondern bauen das Fundament gleich richtig um und testen lokal. Ziel des nächsten Deploys: Man soll sofort sehen, dass sich etwas getan hat, und neue Feature-Wünsche aus dem Feedback sollen danach schnell umsetzbar sein. Grundlage ist die Grill-Session vom 20.12.2026.
Schritt 2: [2026-12-20-schritt-2-ui-audit.md](2026-12-20-schritt-2-ui-audit.md)


**Regel:** Nur Sprache und Build ändern sich, nicht das Verhalten. Klassen bleiben Klassen und bekommen State- und Props-Interfaces. `strict: true`. Wo eine Null-Prüfung die Logik ändern würde: `!`/`as` + `// shortcut: <grund>, in Schritt 2 auflösen`.

**Rollen:**
- Claude ist Orchestrator: baut die Vite-Basis selbst, verteilt danach die Dateikonvertierung an Subagents (direkt auf `dev`, jeder Agent bekommt disjunkte Dateien), reviewt jeden Diff und lässt nach jedem Block Playwright laufen.
- Ein Subagent prüft parallel die Dependencies (`npm outdated` und `npm audit` in allen drei package.json, die React-19-Tauglichkeit für Schritt 2) und liefert einen Bericht, ohne etwas zu ändern.

### 1.1 Test-DB
- `server/db/conn.js`: DB-Name aus `process.env.DB_NAME`, Default `"VMQ"`. Damit ändert sich nichts am Verhalten.
- Kopie mit `mongodump --db VMQ` und `mongorestore --nsFrom 'VMQ.*' --nsTo 'VMQ_test.*'` (der User führt das aus, weil Atlas-Zugang nötig ist; der Befehl kommt in `docs/deployment.md`). Lokal setzt `config.env` dann `DB_NAME=VMQ_test`.
- Klären, ob der Socket-Server die Songs über den Express-Server holt oder direkt. Falls direkt, gilt dort dasselbe.

### 1.2 Baseline: Playwright gegen die **alte** App
- `@playwright/test` als devDependency, Tests in `e2e/`. Abgedeckt werden:
  - Startseite lädt
  - Singleplayer: eine Runde mit Tipp
  - Multiplayer mit 2 Browser-Contexts: Lobby, Treffer, Punkte
  - Spiel und Song hinzufügen gegen `VMQ_test`
- Tests über Rollen und Texte finden, nicht über CSS-Klassen, damit sie den Redesign überstehen.
- Ergebnis als Abschnitt „Baseline“ in `docs/tests/2026-12-19-testphase-1.md` eintragen (Datum, grün/rot, Auffälligkeiten). Reports und Screenshots kommen nicht ins Repo (`.gitignore`).

### 1.3 Vite-Basis (Orchestrator)
- `react-scripts`, `web-vitals`, `reportWebVitals.js`, Electron (`public/electron.js`, devDeps, Scripts `vmq`/`electron-pack`) und das tote `src/Sites/AddSong.js` entfernen.
- `index.html` ins Root legen, dazu `vite.config.ts` und `tsconfig.json` (strict, `allowJs` nur übergangsweise).
- Jest durch Vitest ersetzen. CRA-Testrunner ist weg.
- Env-Variablen `REACT_APP_*` → `VITE_*`, falls verwendet (grep).
- `ReactDOM.render` bleibt (React 18 kann es noch). Auf `createRoot` wechseln wir erst in Schritt 2.
- ESLint als Flat Config mit typescript-eslint, react-hooks und jsx-a11y.
- `build/` aus dem Repo nehmen (`git rm -r --cached build`). In `.gitignore` kommen `/build` und `/dist`.

### 1.4 Konvertierung (Subagents parallel, je eigene Dateien)
- A: `src/Sites/Multiplayer.js` (754 Z.)
- B: `Game.js`, `Home.js`, `Navbar.js`, `index.js`
- C: `ApiForm.js`, `AddSong_updated.tsx` (nur aufräumen), `src/Service/*`
- D: `server/` → TS mit Node-Type-Stripping (Node >= 22.18), `erasableSyntaxOnly`, CommonJS/ESM wie es `game.ts` im Socket-Server löst
- E: `socketio-server/socketserver.js` → TS-Module nach dem Muster von `game.ts`. `game.test.ts` muss grün bleiben.

Server-Risiko: gering. Type-Stripping entfernt nur die Typen, die Laufzeitlogik bleibt dieselbe. Abgesichert durch `node --test` und Playwright.

### 1.5 CI (F33)
- `.github/workflows/ci.yml` bei Push und PR auf `dev`/`main`:
  - `npm ci`
  - `eslint --max-warnings 0`
  - `tsc --noEmit`
  - Vitest
  - `node --test` in beiden Servern
  - `vite build`
- Playwright läuft nur lokal, weil es die DB braucht.

### 1.6 `docs/deployment.md`
Ist- und Soll-Stand für den Repo-Verantwortlichen:
- Vercel: Framework Vite, Build `npm run build`, Output `dist`. `CI`-Variable nicht nötig.
- Render: Node >= 22.18, Start-Commands der beiden Server, `DB_NAME`.
- Server und Frontend gemeinsam deployen.
- Befehl für die Kopie der Test-DB.

### Fertig, wenn
- Playwright zeigt dasselbe Ergebnis wie die Baseline, im Testlog festgehalten.
- Lint, tsc, Vitest und beide `node --test` laufen ohne Fehler.
- `vite build` geht durch.
- Keine `.js`-Datei mehr in `src/` oder den Servern, `allowJs` ist aus.
- Commits auf `dev`, ein Commit pro Block.

---

## Verifikation (beide Schritte)
- `npx playwright test` gegen localhost mit `VMQ_test`
- `npm run lint`, `npx tsc --noEmit`, `npx vitest run`
- `node --test` in `server/` und `socketio-server/`
- `npm run build`
- Ergebnisse jeweils in `docs/tests/2026-12-19-testphase-1.md`
