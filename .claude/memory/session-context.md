# Session Context

Aktueller Stand. **Überschreiben (nicht ergänzen)**, wenn sich der Stand ändert. Max. ~40 Zeilen.

## Status (20.12.2026)

- Gearbeitet wird auf `dev`, PRs gehen nach `dev` (nicht `main`!). PR #3 landete versehentlich in `main`, `dev` wurde per Fast-Forward nachgezogen.
- Design-Grundlage fertig: `docs/PRODUCT.md`, `docs/DESIGN.md` (Neon Arcade), `docs/design-guide/` (PO-Briefing, Audit 5/20).
- Plugins: security-guidance, claude-security, pr-review-toolkit, frontend-design, Impeccable (nur lokal). Impeccable als Skill erst nach Neustart; der Detector läuft auch direkt (`sh <plugin>/skills/impeccable/scripts/impeccable detect`).
- Branch `docs/backlog-phases`: Backlog in Phasen 0–6, Stories F27–F39, Roadmap und Technik in `anforderungen.md` neu, Stack entschieden (Vite + React 18). Plan: `.claude/plans/2026-12-20-backlog-phasen-und-f08.md`.

## Next

1. PR `docs/backlog-phases` → `dev`.
2. PR 2 `fix/f08-server-authority` per TDD (Details im Plan): `socketio-server/game.ts` + `game.test.ts` (`node --test`), Server prüft Tipps und rechnet Punkte, Lösung erst mit `timerFinished` (`roundResult`), nur `guessStatus` während der Runde, Host-Checks, Identität aus der Session, `sendPoints`/`sendWinner`/`loadNextSong` weg. Client `Multiplayer.js` nachziehen, Debug-Button weg, Diagramm in `architektur.md`.
3. Danach Phase 1 (F37 Vite + React 18 + Tailwind v4 + shadcn, F33 CI, F26 Einstellungen).

## Offene Fragen an den User

- PO bestätigt Prios F27–F39.
- Login-Anbieter, öffentlich/privat, Budget Game-Server, Datenmodell (siehe `docs/anforderungen.md`).
