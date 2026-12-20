# Session Context

Aktueller Stand. **Überschreiben (nicht ergänzen)**, wenn sich der Stand ändert. Max. ~40 Zeilen.

## Status (20.12.2026)

- Gearbeitet wird auf `dev`, PRs gehen nach `dev` (nicht `main`). Die gh-CLI ist nicht eingeloggt, PRs öffnet der User.
- Design-Grundlage fertig: `docs/PRODUCT.md`, `docs/DESIGN.md` (Neon Arcade), `docs/design-guide/` (PO-Briefing, Audit 5/20).
- Alles auf `dev` (Backlog-Phasen, F08 + F38 mit `socketio-server/game.ts` + 8 Tests, Payload-Guards). Feature-Branches gelöscht; ab jetzt direkt auf `dev`.
- Plan: `.claude/plans/2026-12-20-backlog-phasen-und-f08.md`.

## Deploy-Hinweise für F08 (dem User erklärt)

- Server und Frontend gemeinsam ausrollen (Event-Format neu); Render braucht Node >= 22.18.
- Prüfen, ob Vercel selbst baut oder `build/` ausliefert; alte Electron-Clients brechen im Multiplayer.
- Nach dem Deploy eine Runde zu zweit mit Treffer testen.

## Next

1. User merged `dev` → `main` und deployt (Checkliste oben).
2. Phase 1: F37 (Vite + React 18 + Tailwind v4 + shadcn + Tokens/Fonts aus DESIGN.md, i18n-Gerüst), F33 CI, F26 Einstellungen. Vorher Plan + kurze Grill-Runde.

## Offene Fragen an den User

- PO bestätigt Prios F27–F39.
- Login-Anbieter, öffentlich/privat, Budget Game-Server, Datenmodell (siehe `docs/anforderungen.md`).
