# Session Context

Aktueller Stand. **Überschreiben (nicht ergänzen)**, wenn sich der Stand ändert. Max. ~40 Zeilen.

## Status (20.12.2026)

- Branch `chore/agent-setup`: Agent- und Doku-Setup fertig (committet, nicht gepusht).
- Plugins installiert: security-guidance, claude-security, pr-review-toolkit (User-Scope), frontend-design (war schon da), Impeccable (nur lokal für VMQ, `.claude/settings.local.json`, geprüft auf Commit 46fe6de).
- Design-Planung läuft (Grill-Session). Entschieden:
  - Neues Design (Redesign, nicht Refinement), modern mit Gamification-Gefühl. Die Richtung kommt vom PO.
  - Nur Dark Mode, alle Screens, Mobile-first, Tastatur, WCAG AA.
  - Animationen ja mit `prefers-reduced-motion`. UI-Sounds opt-in (PO bestätigt). UI zuerst Englisch, Deutsch per Einstellungen; Einstellungs-Button im Header (F26).
  - Gamification im Guide nur visuell, Funktionen (XP, Level, Achievements) als Backlog-Stories.
  - Name VMQ bleibt, das Logo entscheidet der PO.
  - Ablage so, wie Impeccable sie findet: `docs/PRODUCT.md` und `docs/DESIGN.md` (Impeccable sucht in Root, `.agents/context`, `docs`). Rest in `docs/design-guide/`.
  - Theme-Technik: Tailwind und shadcn gewünscht. Framework bzw. Build-Basis noch offen (CRA5 kann nur Tailwind v3, aktuelles shadcn will Tailwind v4 und React 19, Semantic UI React bricht unter React 19).
- `docs/design-guide/po-briefing.md` geschrieben, PO-Termin war. Ergebnis eingepflegt: `docs/PRODUCT.md` und `docs/DESIGN.md` (Neon Arcade, Impeccable-Format), Stories F22–F25.
- Offene Punkte stehen jeweils unter "Open Decisions" in beiden Dateien.

## Next

- Weitergearbeitet wird künftig auf `dev` (User, 20.12.2026).

1. Audit erledigt: `docs/design-guide/audit-2026-12-20.md` (5/20). Offen: Stack, Rand-Kontrast, IP.
2. Impeccable-Plugin ist erst nach Neustart als Skill verfügbar (Audit lief über Playbook + `impeccable detect`).
3. Backlog: F08 kommt vor den TS-Rework von Game und Multiplayer. Dann TS-Rework mit Theme.

## Offene Fragen an den User

- Framework bzw. Build-Basis für Tailwind und shadcn (TBD).
- Datenmodell und offene Punkte aus `docs/anforderungen.md`.
