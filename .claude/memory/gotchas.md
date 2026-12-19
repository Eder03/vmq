# Gotchas

Fallen, in die wir (oder Claude) schon getappt sind. Neueste oben, eine bis zwei Zeilen pro Punkt.

- **Ein `Stop`-Hook feuert nach jeder Claude-Antwort.** Ein Hook, der dabei blind etwas anhängt (git status), hat nach einem Abend ~50 Zeilen Rauschen erzeugt. Lösung: Der Hook prüft nur, ob die Memory veraltet ist, und bittet dann einmal um ein Update (`stop_hook_active` verhindert eine Schleife). (20.12.2026)
- **Ein Hook kann nicht zusammenfassen, was inhaltlich gemacht wurde.** Er sieht nur git. Den Inhalt schreibt Claude selbst in `session-context.md`. (20.12.2026)
- **`core.fileMode=false` unter Windows:** `chmod +x` wirkt nicht. Das Executable-Bit setzt man per `git update-index --chmod=+x`. `.sh`-Dateien brauchen `eol=lf` in `.gitattributes`, sonst bricht bash an `\r` ab. (20.12.2026)
