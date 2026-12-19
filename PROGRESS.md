# PROGRESS.md

Was gerade läuft. **Neueste Einträge oben.** Vor dem Beenden ergänzen:

```
## JJJJ-MM-TT – <Agent/Dev> – <Branch>
- Gemacht: …
- Warum: …
- Offene TODOs: …
```

---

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
