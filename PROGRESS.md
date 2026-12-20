# PROGRESS.md

Was gerade läuft. **Neueste Einträge oben.** Vor dem Beenden ergänzen:

```
## JJJJ-MM-TT – <Agent/Dev> – <Branch>
- Gemacht: …
- Warum: …
- Offene TODOs: …
```

---

## 2026-12-20 – Claude Code – fix/f08-server-authority
- Gemacht: F08 + F38 per TDD. Spielregeln in `socketio-server/game.ts` (8 Tests, `npm test`). Server sendet nur `{video}`, prüft Tipps normalisiert, bucht Punkte erst bei Timer-Ende (`settleRound`), schickt die Lösung mit `timerFinished` (`roundResult`), während der Runde nur `guessStatus`. `sendPoints`, `sendWinner`, `loadNextSong` entfernt; Reset/Start nur Host; Chat-Absender aus der Session. Client: Tipp geht bei Auswahl sofort raus, Dropdown danach gesperrt; Debug-Button weg. Diagramm in `architektur.md`.
- Warum: Phase 0 (Fair Play), Leitplanken a und b. Live-Test 1: 17/18 Treffer ohne Ton.
- Offene TODOs: Render braucht Node >= 22.18 (engines gesetzt, im Dashboard prüfen). Game-Server und Frontend zusammen deployen (Event-Format geändert). In der nächsten Testrunde den Fix live prüfen. UI-Texte bleiben bis i18n gemischt.

## 2026-12-20 – Claude Code – docs/backlog-phases
- Gemacht: Backlog in Phasen 0–6 sortiert, Stories F27–F39 ergänzt (Live-Test 1, Audit, Fundament). Roadmap und Technik in `anforderungen.md` auf bestehenden Stack + Vite/React 18 umgeschrieben. Stack in DESIGN.md als entschieden markiert. Plan in `.claude/plans/2026-12-20-backlog-phasen-und-f08.md`.
- Warum: Grill-Session mit dem User; klare Reihenfolge für mehrere Devs und Agents.
- Offene TODOs: PO bestätigt die Prios F27–F39. Nächster PR: `fix/f08-server-authority` (Phase 0).

## 2026-12-20 – Claude Code – chore/agent-setup (Design)
- Gemacht: Design-Grundlage aus dem PO-Termin eingepflegt: `docs/PRODUCT.md` und `docs/DESIGN.md` ("Neon Arcade", Impeccable-Format mit Token-Frontmatter), `docs/design-guide/` mit PO-Briefing, Stories F22–F25, Verweis in AGENTS.md.
- Warum: Vor Audit und TS-Rework braucht es ein verbindliches Design System.
- PO-Entscheidungen: Sounds opt-in, UI zuerst Englisch, Einstellungs-Button im Header (Sprache, Bewegung reduzieren, Sounds; Story F26).
- Audit gelaufen: `docs/design-guide/audit-2026-12-20.md`, 5/20, 6x P1.
- Offene TODOs: Stack-Entscheidung, Rand-Kontrast, IP-Check Maskottchen/Items. Dann F08, dann TS-Rework mit Theme (Phase 0).

## 2026-12-20 – Claude Code – chore/agent-setup
- Gemacht: Agent- und Doku-Setup angelegt:
  - AGENTS.md (Regeln), CLAUDE.md und GEMINI.md (verweisen darauf)
  - `.claude/` mit Memory-Reminder-Hook, Skill `vmq-context`, `plans/` und `memory/` (session-context, decisions, learnings, gotchas)
  - `docs/` mit User Stories samt Ist-Status, Architektur mit Mermaid-Diagrammen und `tests/`
  - `config.env` in der `.gitignore`
- Warum: Mehrere Devs und Agents arbeiten parallel an VMQ 2.0.
- Offene TODOs:
  - F08 per TDD: Tipp-Prüfung und Punkte auf den Server, Lösung erst nach Timer-Ende.
  - Offene Fragen aus `docs/anforderungen.md` klären.
  - Die Roadmap dort an "bestehender Stack + TS" anpassen.
