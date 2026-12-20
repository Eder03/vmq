# Session Context

Aktueller Stand. **Überschreiben (nicht ergänzen)**, wenn sich der Stand ändert. Max. ~40 Zeilen.

## Status (20.12.2026)

- Gearbeitet wird direkt auf `dev`. Nach `main` merged nur der User.
- **Phase 1, Schritt 1 ist fertig und committet:**
  - Vite 8 + React 18 + TS strict in `src/`, `server/` und `socketio-server/`, keine `.js` mehr.
  - Playwright 10/10 wie die Baseline.
  - Lint, tsc, Vitest, `node --test` und Build sind grün.
- `npm run e2e` braucht mongod 7.0.14 (vom User freigegeben). Vor jeder neuen Installation mit nativen Binaries den User fragen (Smart App Control).
- Deploy steht aus: Vercel- und Render-Settings ändert der Repo-Verantwortliche (`docs/deployment.md`). Bis dahin ist live noch die alte CRA-Version.
- CI (`.github/workflows/ci.yml`) läuft auf GitHub grün (erster Lauf 20.12.2026). Die gh-CLI ist eingeloggt.

## Next

1. Schritt 2 läuft nach `.claude/plans/lass-uns-mit-dem-refactored-beaver-of-e063f017-69b7-45ff-b6f2-a38867d32815.md` (gekürzt, Komponenten einmal in `src/components/`). Bewusst offene Punkte stehen in PROGRESS.md.
2. Danach React 19 (`.claude/plans/2026-12-20-react-19.md`).

## Offene Fragen an den User

- Auth für `/approveGame` und `/del` braucht Login (Anbieter offen).
- Deploy-Termin bzw. wann der Repo-Verantwortliche Vercel und Render umstellt.
- PO bestätigt Prios F27–F39. Login-Anbieter, Budget, Datenmodell (`docs/anforderungen.md`).
