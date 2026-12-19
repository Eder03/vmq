# Entscheidungen

Kurzes Entscheidungslog, neueste oben. Getroffene Entscheidungen hier festhalten, damit kein Agent sie neu aufrollt. Offene Fragen stehen in [docs/anforderungen.md](../../docs/anforderungen.md#roadmap-und-offene-fragen).

| Datum | Entscheidung | Grund |
| --- | --- | --- |
| 20.12.2026 | `inbox/` bleibt als Context-Dump. Inhalte werden eingeordnet, verschoben und aus der inbox entfernt | Devs können Kontext abwerfen, ohne sich um die Ablage zu kümmern |
| 20.12.2026 | Arbeit nach **Test-Driven Development** (erst ein roter Test, dann der Code) | Punkte- und Spiellogik ist der neuralgische Teil, Tests sichern ihn gegen Regressionen ab |
| 20.12.2026 | Testrunden liegen als eine Datei pro Phase in `docs/tests/`, Rohdaten und PDFs kommen nicht ins Repo | Übersichtlich halten, keine Lösungslisten im Repo |
| 20.12.2026 | Memory wie im Projekt schuss: `session-context.md` (überschreiben) und ein Stop-Hook, der nur bei veralteter Memory einmal um ein Update bittet. Kein automatisches git-Log | Claude schreibt Inhalt statt Dateilisten, kein Rauschen (siehe gotchas.md) |
| 20.12.2026 | 2.0 bleibt auf dem bestehenden Stack (React/Express/MongoDB/Socket.io), mit schrittweiser TypeScript-Migration. Kein Next.js/Supabase | Lauffähige App behalten, inkrementell verbessern |
| 20.12.2026 | AGENTS.md ist die einzige Regelquelle, CLAUDE.md und GEMINI.md verweisen nur darauf | Mehrere Agents, eine Wahrheit |
