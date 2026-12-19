# CLAUDE.md

Die verbindlichen Regeln stehen in [AGENTS.md](AGENTS.md). Lies sie zuerst.

Claude-Code-spezifisch:
- Skill **`vmq-context`**: beim Start Kontext laden, vor dem Beenden `PROGRESS.md` pflegen.
- **Pläne** aus dem Plan Mode landen automatisch in `.claude/plans/` (eingecheckt, damit alle sie sehen).
- **Memory** (`.claude/memory/`), beim Start lesen:
  - `session-context.md`: aktueller Stand und nächste Schritte. Wird **überschrieben**, nicht ergänzt, max. ~40 Zeilen.
  - `decisions.md`, `learnings.md`, `gotchas.md`: neue Einträge oben ergänzen, nur wenn es welche gibt.
- **Stop-Hook** (`.claude/hooks/memory-reminder.js`): Wurden Projektdateien nach dem letzten Memory-Update geändert, bittet er **einmal** um ein Memory-Update, sonst bleibt er still.
- Bei Unklarheit: **AskUserQuestion** (Pop-up) nutzen, bevor Dateien geändert werden.
