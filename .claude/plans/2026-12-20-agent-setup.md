# Plan: Agent- und Doku-Setup für VMQ 2.0

## Context
VMQ wird als 2.0 neu aufgebaut, mit mehreren Devs und Agents (Claude Code, Codex, Gemini). Damit die Agents nicht kollidieren und den aktuellen Stand kennen, brauchen sie eine einzige Regelquelle (AGENTS.md), eine geteilte Fortschrittsdatei (PROGRESS.md) und Doku (Anforderungen, User Stories, Testphasen). Ist-Zustand: `.claude/*`-Ordner und `docs/` sind leer. Die Unterlagen liegen in `inbox/VMQ/`. Die jetzige `CLAUDE.md` enthält wertvolle Infos zu Commands und Architektur. `config.env` ist **nicht** gitignored.

Entscheidungen (aus der Rückfrage):
- Stop-Hook schreibt in die **gitignored** `.claude/session-log.md`, nicht in PROGRESS.md (vermeidet Merge-Konflikte).
- Richtung: **bestehender Stack, schrittweise TypeScript-Migration** (nicht Next.js/Supabase aus der Doc-Roadmap).
- `inbox/VMQ/*` wird nach `docs/` verschoben, `inbox/` danach entfernt.
- Skills: nur eine **Liste in AGENTS.md**, nichts wird automatisch aktiviert.

## Schritte
0. Branch `chore/agent-setup` von `dev` anlegen (nicht auf main/dev direkt).

1. **AGENTS.md** (neu, die einzige Quelle der Wahrheit):
   - Projektkontext VMQ 2.0 und die Richtung (TS-Migration bestehend). Verweise auf `docs/anforderungen.md`, `docs/user-stories.md`, `docs/testphasen.md`.
   - **Commands und Architektur**: übernommen aus der jetzigen CLAUDE.md (Inhalt bleibt erhalten, nur der Ort ändert sich).
   - Vor Arbeitsbeginn: PROGRESS.md lesen, `git branch -a` und offene PRs (`gh pr list`) prüfen.
   - **Unklarheit → nachfragen (Grill-me)**: Ist die Aufgabe mehrdeutig, fragt der Agent vor jeder Änderung nach. Claude über AskUserQuestion-Pop-ups, andere Agents mit gezielten Fragen im Chat. Er rät nicht.
   - Harte Security-Leitplanken (a)–(d) wörtlich wie vorgegeben. Bei (a) steht der Hinweis, dass das die aktuelle Hauptlücke ist (`selectedsong.currentGame`, `sendPoints`).
   - Code-Konventionen: Code und Namen auf Englisch, UI-Texte auf Deutsch ok, neue Dateien in TS, Scope klein halten.
   - Zusammenarbeit: Branch statt main, kleine PRs, keine Auto-Refactors ohne Absprache, Review vor dem Merge, PROGRESS.md-Eintrag vor dem Beenden (Agent, Gemacht, Warum, Offene TODOs).
   - Empfohlene Claude-Skills/Plugins (Liste, jeder installiert sie selbst): superpowers (brainstorming, debugging, plans), grilling, ponytail, mattpocock-skills (tdd, code-review), frontend-design. Je eine Zeile, wofür man sie nimmt.

2. **CLAUDE.md** (ersetzen): "Die verbindlichen Regeln stehen in AGENTS.md. Lies sie zuerst." Dazu Claude-spezifisch: Skill `vmq-context`, Stop-Hook → `.claude/session-log.md`, bei Unklarheit AskUserQuestion verwenden.

3. **GEMINI.md** (neu): derselbe kurze Verweis.

4. **PROGRESS.md** (neu): Erklärung im Kopf (neueste oben, Format), erster Eintrag "Setup aufgesetzt" mit offenen TODOs (offene Fragen aus der Doc, die F08-Lücke). Statt des Abschnitts "Automatisches git-Log" steht dort ein Hinweis auf das lokale `.claude/session-log.md`.

5. **.claude/settings.json**: Stop-Hook `bash "$CLAUDE_PROJECT_DIR/.claude/hooks/update-context.sh"`.

6. **.claude/hooks/update-context.sh**: `git status --porcelain` ohne PROGRESS.md. Ist das leer, gibt es `exit 0`, sonst wird ein Block mit Zeitstempel und Branch an `.claude/session-log.md` angehängt. Das Skript endet immer mit `exit 0`. Ausführbar machen per `git update-index --chmod=+x` (core.fileMode=false unter Windows).

7. **.claude/skills/vmq-context/SKILL.md**: Frontmatter wie vorgegeben. Workflow: Start (AGENTS.md, PROGRESS.md, Branches/PRs), bei Unklarheit grillen, Ende (PROGRESS.md-Eintrag), dazu die 4 Leitplanken knapp.

8. **docs/**:
   - `git mv`/`mv` `inbox/VMQ/VMQ-Anforderungsdokument.md` → `docs/anforderungen.md`. Oben kommt ein Hinweis dazu: "Entscheidung 20.12.2026: bestehender Stack, schrittweise TS. Die Roadmap-Phase 1 (Next.js/Supabase) ist überholt." Sonst unverändert.
   - PDF → `docs/VMQ-Anforderungsdokument.pdf`, CSV → `docs/live-test-log.csv`. `inbox/` entfernen (ist untracked, die README-Infos landen im Index).
   - `docs/README.md`: Index plus Link zum Live-Claude-Doc aus dem inbox-README.
   - `docs/user-stories.md`: Tabelle F01–F21 wie vorgegeben, Status jeweils "offen".
   - `docs/testphasen.md`: Vorlage plus "Testphase 1" (19.12.2026) wie vorgegeben, mit Verweis auf `live-test-log.csv`.

9. **.gitignore** ergänzen: `config.env`, `.claude/session-log.md`, `.claude/settings.local.json`, `.claude/worktrees/` (Leitplanke c).

Nicht gemacht: Plugins in settings.json aktivieren, CI/Lint/Tests, eigene Subagents in `.claude/agents/`, Inhalte für `.claude/memory/` (Claude-Memory ist pro User. Geteiltes Gedächtnis sind PROGRESS.md und docs/). Kein Commit ohne dein OK.

## Verifikation
- `bash .claude/hooks/update-context.sh` mit gesetztem `CLAUDE_PROJECT_DIR` ausführen: Bei Änderungen kommt ein Eintrag in `session-log.md`, im sauberen Zustand keiner. Exit-Code ist immer 0.
- `node -e "JSON.parse(require('fs').readFileSync('.claude/settings.json'))"`: JSON ist gültig.
- `git check-ignore -v server/config.env .claude/session-log.md`: beide werden ignoriert.
- `git ls-files -s .claude/hooks/update-context.sh` zeigt Mode 100755.
- `git status`/`git diff --stat` durchsehen. Danach zeige ich dir AGENTS.md, CLAUDE.md, PROGRESS.md und SKILL.md.
