# Session Context

Aktueller Stand. **Überschreiben (nicht ergänzen)**, wenn sich der Stand ändert. Max. ~40 Zeilen.

## Status (20.12.2026)

- Branch `chore/agent-setup` (von `dev`), committet, nicht gepusht: Das Agent- und Doku-Setup ist fertig:
  - AGENTS.md, CLAUDE.md, GEMINI.md, PROGRESS.md
  - `.claude/` mit Skill, Memory, Hook und `plans/`
  - `docs/` mit user-stories, architektur, anforderungen und `tests/`
  - `inbox/` als Context-Dump (README beschreibt das Einordnen)
- Code ist noch nicht angefasst. Die F08-Lücke (Lösung und Punkte beim Client) besteht weiter.
- User-Feedback zum Setup: **einfach halten**. Keine Datei pro Feedback, kein Hook-Rauschen, Memory nur für Claude.

## Next

1. Pushen bzw. PR nach `dev`, wenn der User das will.
2. F08 per TDD: Tipp-Prüfung und Punkte als reine Funktion in `socketio-server/`, `gameStarted` ohne `currentGame`, Lösung erst mit `timerFinished`. Socket-Events in `Multiplayer.js` mitziehen, dazu das Sequenzdiagramm in `docs/architektur.md`.

## Offene Fragen an den User

- Ziel-Datenmodell als getrennte MongoDB-Collections oder weiter eingebettet?
- Offene Fragen aus `docs/anforderungen.md` (Login-Anbieter, ungeprüfte Songs, öffentlich/privat, Budget).
