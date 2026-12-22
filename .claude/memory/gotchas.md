# Gotchas

Fallen, in die wir (oder Claude) schon getappt sind. Neueste oben, eine bis zwei Zeilen pro Punkt.

- **Per-Instanz-Werte in GLSL `flat` übergeben.** Interpolierte Instanz-Attribute schwanken in den letzten Bits; ein Hash darauf erzeugt Pixelrauschen (Neon-City-Fenster). (21.12.2026)
- **Subagent-Worktrees starten auf `main`, nicht auf dem aktuellen Branch.** Im Brief den Basis-Commit nennen und `git reset --hard <commit>` verlangen, sonst landen `main`-Merges in der History. (20.12.2026)
- **React-Bits-Komponenten füllen ihr Elternelement (`h-full w-full`).** Ohne Box mit fester Größe sind sie 0 px hoch und unsichtbar. (20.12.2026)
- **Windows Smart App Control blockiert unsignierte `mongod`-Binaries** (z. B. 8.3.16 von `mongodb-memory-server`, Fehler `spawn UNKNOWN`). Vor jeder Installation oder jedem Download den User fragen, er gibt sie frei. Ob 7.0.14 läuft, ist ungeprüft. (20.12.2026)
- **Ohne `"type": "module"` lädt Playwright `.ts` als CommonJS, dann wirft `import.meta`.** Seit Vite ist der Root ESM, in `e2e/` deshalb `import.meta.dirname`. (20.12.2026)
- **Vercel baut mit `CI=true`, dann macht `react-scripts build` jede ESLint-Warnung zum Fehler.** Darum scheitert das Deployment seit 4.10. Lokal nachstellen: `CI=true npm run build`. (20.12.2026)
- **Semantic UI React läuft nicht unter React 19.** `@fluentui/react-component-ref` ruft `ReactDOM.findDOMNode` auf, das React 19 entfernt hat. (20.12.2026)
- **Die API-URL `https://vmq.onrender.com` ist fest eingetragen**, im Frontend und in `socketserver.js` (13 Stellen). Für lokale Tests muss sie in Env-Variablen (Schritt 1.1). (20.12.2026)
- **Socket-Payload `null` crasht den Game-Server.** Default-Parameter (`({ guess } = {})`) greifen nur bei `undefined`; Destrukturierung außerhalb von `try` wirft und beendet den Prozess. Payload immer erst prüfen. (Security-Review F08, 20.12.2026)
- **Der alte Client schickte den Tipp erst bei `timerFinished`.** Sobald der Server ab Timer-Ende sperrt, zählt so kein Tipp mehr. Deshalb geht der Tipp jetzt bei Auswahl raus. (F08, 20.12.2026)
- **GitHub-PRs zielen standardmäßig auf `main`.** PR #3 landete dort statt in `dev`. Beim Anlegen den Ziel-Branch `dev` wählen. (20.12.2026)
- **`build/` ist eingecheckt.** Ein lokales `npm run build` überschreibt ihn; zum Prüfen mit `BUILD_PATH=<temp>` bauen. (20.12.2026)
- **Ein `Stop`-Hook feuert nach jeder Claude-Antwort.** Ein Hook, der dabei blind etwas anhängt (git status), hat nach einem Abend ~50 Zeilen Rauschen erzeugt. Lösung: Der Hook prüft nur, ob die Memory veraltet ist, und bittet dann einmal um ein Update (`stop_hook_active` verhindert eine Schleife). (20.12.2026)
- **Ein Hook kann nicht zusammenfassen, was inhaltlich gemacht wurde.** Er sieht nur git. Den Inhalt schreibt Claude selbst in `session-context.md`. (20.12.2026)
- **`core.fileMode=false` unter Windows:** `chmod +x` wirkt nicht. Das Executable-Bit setzt man per `git update-index --chmod=+x`. `.sh`-Dateien brauchen `eol=lf` in `.gitattributes`, sonst bricht bash an `\r` ab. (20.12.2026)
