# Session Context

Aktueller Stand. **Überschreiben (nicht ergänzen)**, wenn sich der Stand ändert. Max. ~40 Zeilen.

## Status (20.12.2026)

- Gearbeitet wird auf `dev`, PRs gehen nach `dev` (nicht `main`!). PR #3 landete versehentlich in `main`, `dev` wurde per Fast-Forward nachgezogen.
- Design-Grundlage fertig: `docs/PRODUCT.md`, `docs/DESIGN.md` (Neon Arcade), `docs/design-guide/` (PO-Briefing, Audit 5/20).
- Plugins: security-guidance, claude-security, pr-review-toolkit, frontend-design, Impeccable (nur lokal). Impeccable als Skill erst nach Neustart; der Detector läuft auch direkt (`sh <plugin>/skills/impeccable/scripts/impeccable detect`).
- Branch `fix/f08-server-authority`: F08 + F38 umgesetzt, Tests grün, Smoke-Test grün.
- Branch `docs/backlog-phases`: Backlog in Phasen 0–6, Stories F27–F39, Roadmap und Technik in `anforderungen.md` neu, Stack entschieden (Vite + React 18). Plan: `.claude/plans/2026-12-20-backlog-phasen-und-f08.md`.

## Next

1. PRs nach `dev` öffnen (gh-CLI nicht eingeloggt, User macht das): `docs/backlog-phases`, dann `fix/f08-server-authority` (zweigt von docs/backlog-phases ab).
2. F08/F38 fertig (siehe PROGRESS.md). Deploy: Game-Server und Frontend **zusammen** ausrollen (Event-Format geändert); Render-Node >= 22.18; `build/` ist eingecheckt, ggf. neu bauen.
3. Danach Phase 1: F37 (Vite + React 18 + Tailwind v4 + shadcn), F33 CI, F26 Einstellungen.

## Offene Fragen an den User

- PO bestätigt Prios F27–F39.
- Login-Anbieter, öffentlich/privat, Budget Game-Server, Datenmodell (siehe `docs/anforderungen.md`).
