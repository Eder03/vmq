---
name: vmq-context
description: Context laden beim Start, PROGRESS.md pflegen vor dem Beenden. Nutzen zu Beginn jeder Aufgabe im VMQ-Repo und bevor die Arbeit beendet wird.
---

# vmq-context

**Start:** `AGENTS.md` und `.claude/memory/` lesen (vor allem `session-context.md`). Dann `PROGRESS.md` lesen und `git branch -a` sowie `gh pr list` prüfen. Liegt etwas in `inbox/` (außer der README), das einordnen (siehe `inbox/README.md`). Danach die Story in `docs/user-stories.md` lesen. Bei Unklarheit AskUserQuestion. Dann direkt auf `dev` per TDD arbeiten (eigene Branches/Worktrees nur auf ausdrückliche Ansage des Users, nach dem Merge löschen).

**Ende:** Oben in `PROGRESS.md` einen Eintrag schreiben: Agent, Gemacht, Warum, Offene TODOs. Den Story-Status nachziehen. `.claude/memory/session-context.md` mit dem aktuellen Stand überschreiben.

**Leitplanken:**
- (a) Lösung nie vor Timer-Ende an den Client.
- (b) Punkte nur serverseitig.
- (c) Keine Secrets committen.
- (d) Schreibende Endpunkte nur mit Auth und Rolle.
