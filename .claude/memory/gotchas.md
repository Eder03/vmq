# Gotchas

Fallen, in die wir (oder Claude) schon getappt sind. Neueste oben, eine bis zwei Zeilen pro Punkt.

- **Socket-Payload `null` crasht den Game-Server.** Default-Parameter (`({ guess } = {})`) greifen nur bei `undefined`; Destrukturierung außerhalb von `try` wirft und beendet den Prozess. Payload immer erst prüfen. (Security-Review F08, 20.12.2026)
- **Der alte Client schickte den Tipp erst bei `timerFinished`.** Sobald der Server ab Timer-Ende sperrt, zählt so kein Tipp mehr. Deshalb geht der Tipp jetzt bei Auswahl raus. (F08, 20.12.2026)
- **GitHub-PRs zielen standardmäßig auf `main`.** PR #3 landete dort statt in `dev`. Beim Anlegen den Ziel-Branch `dev` wählen. (20.12.2026)
- **`build/` ist eingecheckt.** Ein lokales `npm run build` überschreibt ihn; zum Prüfen mit `BUILD_PATH=<temp>` bauen. (20.12.2026)
- **Ein `Stop`-Hook feuert nach jeder Claude-Antwort.** Ein Hook, der dabei blind etwas anhängt (git status), hat nach einem Abend ~50 Zeilen Rauschen erzeugt. Lösung: Der Hook prüft nur, ob die Memory veraltet ist, und bittet dann einmal um ein Update (`stop_hook_active` verhindert eine Schleife). (20.12.2026)
- **Ein Hook kann nicht zusammenfassen, was inhaltlich gemacht wurde.** Er sieht nur git. Den Inhalt schreibt Claude selbst in `session-context.md`. (20.12.2026)
- **`core.fileMode=false` unter Windows:** `chmod +x` wirkt nicht. Das Executable-Bit setzt man per `git update-index --chmod=+x`. `.sh`-Dateien brauchen `eol=lf` in `.gitattributes`, sonst bricht bash an `\r` ab. (20.12.2026)
