# Session Context

Aktueller Stand. **Überschreiben (nicht ergänzen)**, wenn sich der Stand ändert. Max. ~40 Zeilen.

## Status (20.12.2026)

- Gearbeitet wird direkt auf `dev`. Nach `main` merged nur der User. Die gh-CLI ist nicht eingeloggt.
- **Phase 1, Schritt 1 ist fertig und committet:**
  - Vite 8 + React 18 + TS strict in `src/`, `server/` und `socketio-server/`, keine `.js` mehr.
  - Playwright 10/10 wie die Baseline.
  - Lint, tsc, Vitest, `node --test` und Build sind grün.
- `npm run e2e` braucht mongod 7.0.14 (vom User freigegeben). Vor jeder neuen Installation mit nativen Binaries den User fragen (Smart App Control).
- Deploy steht aus: Vercel- und Render-Settings ändert der Repo-Verantwortliche (`docs/deployment.md`). Bis dahin ist live noch die alte CRA-Version.
- CI (`.github/workflows/ci.yml`) ist auf GitHub ungeprüft.

## Next

1. Push nach `origin/dev` (der User entscheidet), dann den ersten CI-Lauf prüfen.
2. Schritt 2: `.claude/plans/2026-12-20-schritt-2-ui-audit.md`. Dazu gehören die `shortcut:`-Stellen (`grep -rn "shortcut:"`), `createRoot` und die Bugliste in `PROGRESS.md`.

## Offene Fragen an den User

- Deploy-Termin bzw. wann der Repo-Verantwortliche Vercel und Render umstellt.
- PO bestätigt Prios F27–F39. Login-Anbieter, Budget, Datenmodell (`docs/anforderungen.md`).
