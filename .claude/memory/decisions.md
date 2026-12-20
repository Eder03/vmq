# Entscheidungen

Kurzes Entscheidungslog, neueste oben. Getroffene Entscheidungen hier festhalten, damit kein Agent sie neu aufrollt. Offene Fragen stehen in [docs/anforderungen.md](../../docs/anforderungen.md#roadmap-und-offene-fragen).

| Datum | Entscheidung | Grund |
| --- | --- | --- |
| 20.12.2026 | Gearbeitet wird direkt auf `dev`, ohne Feature-Branches. Branches/Worktrees nur auf ausdrückliche Ansage, nach dem Merge löschen | User-Vorgabe; weniger Branch-Verwaltung |
| 20.12.2026 | Agents pushen und mergen **nur nach `dev`**. Nach `main` merged ausschließlich der User | User-Vorgabe; `main` ist der Release-Stand |
| 20.12.2026 | Backlog in Phasen 0–6: Fair Play → Fundament → Wow-Update → Lobby → Content & Accounts → Extras → Battle Royale (siehe `docs/user-stories.md`) | Security zuerst, dann sichtbarer Design-Fortschritt; Login später |
| 20.12.2026 | Stack entschieden wie in `docs/DESIGN.md`, Build-Basis Vite + React 18 | Tailwind v4 läuft nicht unter CRA 5; Semantic UI React bricht unter React 19 |
| 20.12.2026 | Bewusste Restrisiken bis Phase 4: REST-Schreibrouten ohne Login, YouTube-ID sichtbar (F36) | Login kommt mit F18/F19; Audio-Proxy wäre rechtlich heikel |
| 20.12.2026 | Multiplayer: Tipp-Text erst bei Auflösung sichtbar, vorher nur Status; Tipp-Prüfung normalisiert | Kein Abschreiben; Aliasnamen kommen mit F02 |
| 20.12.2026 | Game-Server-Logik als `.ts` ohne Build (Node >= 22.18), getestet mit `node --test` | TS ohne neue Dependency |
| 20.12.2026 | Ungeprüfte Songs laufen mit, bis die Moderations-Queue steht | Sonst nur ~166 Songs im Pool |
| 20.12.2026 | `inbox/` bleibt als Context-Dump. Inhalte werden eingeordnet, verschoben und aus der inbox entfernt | Devs können Kontext abwerfen, ohne sich um die Ablage zu kümmern |
| 20.12.2026 | Arbeit nach **Test-Driven Development** (erst ein roter Test, dann der Code) | Punkte- und Spiellogik ist der neuralgische Teil, Tests sichern ihn gegen Regressionen ab |
| 20.12.2026 | Testrunden liegen als eine Datei pro Phase in `docs/tests/`, Rohdaten und PDFs kommen nicht ins Repo | Übersichtlich halten, keine Lösungslisten im Repo |
| 20.12.2026 | Memory wie im Projekt schuss: `session-context.md` (überschreiben) und ein Stop-Hook, der nur bei veralteter Memory einmal um ein Update bittet. Kein automatisches git-Log | Claude schreibt Inhalt statt Dateilisten, kein Rauschen (siehe gotchas.md) |
| 20.12.2026 | 2.0 bleibt auf dem bestehenden Stack (React/Express/MongoDB/Socket.io), mit schrittweiser TypeScript-Migration. Kein Next.js/Supabase | Lauffähige App behalten, inkrementell verbessern |
| 20.12.2026 | AGENTS.md ist die einzige Regelquelle, CLAUDE.md und GEMINI.md verweisen nur darauf | Mehrere Agents, eine Wahrheit |
