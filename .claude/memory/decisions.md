# Entscheidungen

Kurzes Entscheidungslog, neueste oben. Getroffene Entscheidungen hier festhalten, damit kein Agent sie neu aufrollt. Offene Fragen stehen in [docs/anforderungen.md](../../docs/anforderungen.md#roadmap-und-offene-fragen).

| Datum | Entscheidung | Grund |
| --- | --- | --- |
| 20.12.2026 | Dunkle Flächen und Text sind **neutrales Grau ohne Farbstich** (void `#0B0B0C`, surface `#18181B`, ink `#F2F2F2`). Farbe kommt nur über den Akzent und die Statusfarben | User: Die lila getönten Darks wirken wie KI-Slop, ein typischer minimalistischer Dark Mode ist besser |
| 20.12.2026 | UI-Feedback des Users: **eine Akzentfarbe** (in den Einstellungen wählbar, später ein ganzes Theme), Buttons als Neon-Outline mit Textfarbe = Randfarbe, Bestätigen grün mit Haken und Abbrechen rot mit X. Header schlank (Name links, Zahnrad und Profil rechts), die Aktionen in einer Leiste darunter, „Spiel hinzufügen“ und „Song hinzufügen“ getrennt. Steht in DESIGN.md (Components > Button) | User-Feedback nach dem ersten Blick auf das neue UI |
| 20.12.2026 | Countdown startet erst, wenn der Song spielt. Multiplayer: Der Server wartet auf `songReady` aller Spieler, höchstens 6 s. Solo: `SongPlayer.onPlaying`, ebenfalls mit 6 s Fallback | Live-Feedback: Die Zeit lief, bevor Musik kam |
| 20.12.2026 | Kein neuer Endpunkt für Spielnamen, die Guess Box nutzt das bestehende `GET /getGames` | Gab es schon |
| 20.12.2026 | Schritt 2 gekürzt: **React 19, Motion, Magic UI, tsParticles, Konfetti verschoben** (React 19 als eigener Schritt nach dem Deploy, FX mit den Signature Moments). Keine Worktrees, Subagents nur token-sparend. Eigenes `t()` statt i18next, Upgrade sobald Plural/Datumsformat gebraucht wird. UI komponentenbasiert: jede Grundform einmal in `src/components/`. Plan: `.claude/plans/lass-uns-mit-dem-refactored-beaver-of-e063f017-69b7-45ff-b6f2-a38867d32815.md` | Budget, Audit braucht nichts davon; React 19 ist ohne Semantic UI später ein kleiner Schritt |
| 20.12.2026 | Test-DB nutzt mongod **7.0.14** (vom User freigegeben). Vor jeder Installation, die native Binaries mitbringt, den User fragen | Windows Smart App Control blockiert unsignierte Binaries (mongod 8.3) |
| 20.12.2026 | TypeScript bleibt auf **6.x** (Root und Server), ESLint auf **9** | TS 7 bringt ein natives Go-Binary mit, jsx-a11y kann ESLint 10 noch nicht |
| 20.12.2026 | `@testing-library/*` entfernt, Vitest läuft mit `passWithNoTests` | Es gab keine Frontend-Tests; die Pakete kommen mit dem ersten Komponententest zurück (jest-dom 8 braucht Vitest 5) |
| 20.12.2026 | Vercel-Build (CRA + `CI=true` → Lint-Warnungen als Fehler) wird **nicht** im alten Code gefixt, er erledigt sich mit Vite. Bis dahin lokal testen (localhost + Playwright), Deploy erst nach Phase 1 Schritt 2 | Fix im CRA-Code wäre Wegwerfarbeit; Vercel-Settings ändert nur der Repo-Hauptverantwortliche |
| 20.12.2026 | Phase 1 = Schritt 1 (Vite + TS für `src/`, `server/`, `socketio-server/`, Logik 1:1) und dann Schritt 2 (ganzes UI-Audit inkl. F02 Guess Box und F11 Stepper). Keine Screens parallel: neu bauen, alt löschen. Pläne: `.claude/plans/2026-12-20-schritt-*.md` | Sichtbarer Fortschritt beim nächsten Deploy, danach Features aus Feedback leicht umsetzbar |
| 20.12.2026 | Einstellungen in Phase 1: nur Sprache (EN/DE, i18n). Bewegung reduzieren und Sound kommen später | i18n gehört zum Fundament, der Rest von F26 ist Feature |
| 20.12.2026 | React 18 in Schritt 1, React 19 ~~am Ende von Schritt 2~~ als eigener Schritt nach dem Deploy (siehe oben) | Semantic UI nutzt `findDOMNode` (via `@fluentui/react-component-ref`), das React 19 entfernt hat |
| 20.12.2026 | Electron fliegt raus. CI streng: ESLint `--max-warnings 0`, `tsc --noEmit`, alle Tests | Alte Electron-Clients brechen seit F08 ohnehin; Fehler in CI statt beim Deploy finden |
| 20.12.2026 | Test-DB = `mongodb-memory-server`, einmal **lesend** von `https://vmq.onrender.com/getAll` geseedet, Cache gitignored. API-/Socket-URLs per Env-Variable (Default Live). Kein Drizzle, kein Swagger | Kein Atlas-Zugang; Drizzle kann nur SQL, nicht MongoDB; Live-DB wird nie beschrieben |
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
