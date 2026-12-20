# Session Context

Aktueller Stand. **Überschreiben (nicht ergänzen)**, wenn sich der Stand ändert. Max. ~40 Zeilen.

## Status (20.12.2026)

- Gearbeitet wird direkt auf `dev`. Nach `main` merged nur der User. Die gh-CLI ist nicht eingeloggt.
- Vercel-Build scheitert (CRA + `CI=true`), wird bewusst nicht im alten Code gefixt (siehe decisions.md). Kein Deploy bis Phase 1 fertig.
- Grill-Session erledigt, Phase 1 geplant:
  - Schritt 1: `.claude/plans/2026-12-20-schritt-1-vite-ts.md` (Vite + React 18 + TS, Logik 1:1, Playwright-Baseline, CI, Test-DB, docs/deployment.md)
  - Schritt 2: `.claude/plans/2026-12-20-schritt-2-ui-audit.md` (ganzes UI-Audit, i18n EN/DE, React 19)
- Test-DB: `mongodb-memory-server`, einmal lesend von `https://vmq.onrender.com/getAll` geseedet (Cache gitignored). Kein Atlas-Zugang, kein Drizzle.
- Risiko: Live-Multiplayer evtl. kaputt (Render-Server neu, Vercel-Frontend alt). 120 Dependabot-Warnungen offen.
- Claude ist Orchestrator, Subagents konvertieren disjunkte Dateien (Schritt 1) bzw. je einen Screen im Worktree (Schritt 2).

## Next

1. Schritt 1 starten, beginnend mit 1.1 Test-DB und 1.2 Playwright-Baseline gegen die alte App.

## Offene Fragen an den User

- PO bestätigt Prios F27–F39.
- Login-Anbieter, öffentlich/privat, Budget Game-Server, Datenmodell (siehe `docs/anforderungen.md`).
