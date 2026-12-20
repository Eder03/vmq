# Schritt 2: UI-Audit umsetzen (gekürzt, auf `dev`, sparsame Subagents)

## Context
Schritt 1 (Vite + TS) ist fertig und grün. Jetzt folgt Schritt 2 aus [2026-12-20-schritt-2-ui-audit.md](2026-12-20-schritt-2-ui-audit.md): das UI-Audit (`docs/design-guide/audit-2026-12-20.md`, 5/20) abarbeiten. Beim nächsten Deploy soll man sofort sehen, dass sich etwas getan hat.
Am 20.12. hat der User den Umfang gekürzt:
- **React 19 raus.** Kommt als eigener Schritt nach dem Deploy.
- **Motion raus.** CSS-Transitions plus `prefers-reduced-motion` reichen, Motion kommt mit den Signature Moments.
- **Keine Worktrees, aber Subagents, wo sie wirklich Tokens sparen.** Das Budget ist knapp (noch ~50–60 % vom 5-h-Limit). Siehe „Arbeitsteilung“.
- **Komponentenbasiert, nichts doppelt.** Jede UI-Grundform gibt es genau einmal in `src/components/`. Screens setzen sie nur zusammen. Ändert man eine Komponente, ändern sich alle Screens mit. Custom-Buttons bleiben vorerst außen vor.
- **Kein i18next.** Stattdessen ein eigenes kleines `t()` für EN/DE.
- **Bugliste aus PROGRESS.md:** alle außer Auth für `/approveGame` und `/del`. Die Auth braucht Login, der Anbieter ist noch offen.

Alter Plan bleibt als Referenz. Diese Datei ersetzt ihn für die Umsetzung, der alte bekommt oben einen Verweis.

## Komponenten-Regel (gilt für mich und alle Subagents)
- `src/components/ui/`: shadcn-Basis (Button mit Varianten primary/secondary/ghost und Größen sm/md/lg laut DESIGN.md, Input, Label, Dialog/Sheet, Command). Die Varianten stecken einmal in `buttonVariants`, nicht in den Screens.
- `src/components/`: geteilte Spiel-Bausteine, **einmal gebaut** in Punkt 1:
  - `GuessBox`
  - `CountdownRing` (ersetzt `react-countdown-circle-timer`)
  - `Hud` (Runde, Punkte, Lautstärke)
  - `RoundResult` (Lösung + `aria-live`)
  - `AppShell` (Header, Sprachumschalter, Gutter)
- `PlayArea` = CountdownRing + GuessBox + RoundResult. Solo **und** Multiplayer nutzen dieselbe `PlayArea`, Multiplayer ergänzt nur Chat, Spielerliste und Podium.
- In Screens: keine Hex-Farben, kein eigenes Button-/Input-Styling, keine Kopie einer bestehenden Komponente. Fehlt etwas, kommt es nach `src/components/` und wird dort wiederverwendet.

## Arbeitsteilung (token-sparend)
- **Ich (Orchestrator):** Punkt 1 (Basis und alle geteilten Komponenten). Dort steckt die Design-Entscheidung, das soll nur einmal Kontext kosten.
- **Danach 3 Subagents parallel im selben Working Tree auf `dev`** (keine Worktrees). Die Dateien sind getrennt, deshalb gibt es keine Konflikte:
  - A: Home + AddFlow (Punkte 2 und 5)
  - B: Singleplayer + Multiplayer (3 + 4), zusammen, weil beide `PlayArea` teilen
  - C: Server-Bugs (6)
- Rahmen für die Subagents:
  - Modell `sonnet`.
  - Kurzer Prompt: Komponenten-Regel, Liste der Dateien, die der Agent anfassen darf, Audit-Punkte, Testbefehle.
  - **Kein** `e2e`, kein Commit. Nur lint, typecheck und Vitest bzw. `node --test` für die eigenen Dateien.
- **i18n-Konflikte vermeiden:** pro Screen eine eigene Datei `src/i18n/<screen>.ts`, `src/i18n/index.ts` führt sie zusammen.
- Ich prüfe danach jedes Ergebnis per Diff auf doppelte Komponenten, lasse e2e laufen und committe pro Agent.
- Punkt 7 (Abschluss) mache ich selbst.
- Zu Beginn eine Feedback-Memory schreiben: „komponentenbasiert, nichts doppelt; Subagents nur token-sparend“.

## Reihenfolge (jeder Punkt ein Commit, Conventional Commits, danach Suite grün)

### 1. Basis
- `tailwindcss` + `@tailwindcss/vite`. Die `@theme`-Tokens in `src/index.css` kommen 1:1 aus der Frontmatter von `docs/DESIGN.md`, also Farben, Radien, Schriften, Spacing. Das ist die einzige Farbquelle.
- Fontsource: `@fontsource-variable/unbounded`, `@fontsource-variable/onest`, `@fontsource/chakra-petch`.
- shadcn init (`components.json`, `src/components/ui/`, `cn` in `src/lib/utils.ts`). Nur die Bausteine, die ein Screen wirklich braucht: Button, Input, Label, Dialog/Sheet, Command (cmdk).
- `src/index.tsx`: `createRoot`, Semantic-CDN-Link raus, Layout-Shell mit Header/HUD und Gutter 16/32. Batching-Hinweis in `.claude/memory/learnings.md` beachten.
- `src/i18n/index.ts` (+ `src/i18n/common.ts`, die Screen-Dateien legen die Agents an):
  - `{ en: {...}, de: {...} }` je Datei, `t(key, vars?)` mit `{name}`-Ersetzung.
  - Sprache über React-Context mit `localStorage`, Default `en`.
  - Umschalter im Header.
  - Vitest: fehlender Key fällt auf `en` zurück, Interpolation, DE und EN haben dieselben Keys.
- `prefers-reduced-motion`: globale CSS-Regel in `index.css`.
- **Guess Box** `src/components/GuessBox.tsx`:
  - shadcn Command + `fuse.js` (F02 verlangt Toleranz bei Tippfehlern).
  - Bedienung: ↑↓, Enter sendet, Esc leert, gesperrt nach dem Tipp.
  - Vitest + Testing Library: Enter ruft `onGuess` auf, ist danach gesperrt, Fuzzy-Treffer bei einem Tippfehler.
- **Server:** `GET /games/names` in `server/routes/record.ts`, nur `game`-Namen per Projektion. Bestehende Routen bleiben. Test mit `node --test`.

### 2. Home (`src/Sites/Home.tsx` neu)
- Logo mit `alt="VMQ"`.
- Primary-Button `void` auf `signal`.
- Texte über `t()`.

### 3. Singleplayer (`src/Sites/Game.tsx` neu als Funktionskomponente)
- Die Guess Box nutzt `/games/names`. Der Song kommt weiter wie bisher. Solo ist kein Fair-Play-Thema, deshalb bleibt `/getAll` für die Songwahl erst mal.
- HUD statt absolut positionierter Widgets.
- `aria-live="polite"` für Ergebnis und Punkte.
- Die 5 `shortcut:`-Stellen in Game.tsx fallen mit dem Neubau weg.

### 4. Multiplayer (`src/Sites/Multiplayer.tsx` neu)
- Guess Box, `aria-live`, Chat als `role="log"` (mobil Sheet), Podium.
- Avatare mit `alt=""`, Skin-Auswahl mit dem Namen des Skins.
- Lucide `Crown` statt Semantic „crown“.
- `socket.disconnect()` im Cleanup.
- Die 6 `shortcut:`-Stellen fallen weg.

### 5. Hinzufügen-Flow mit Stepper (`src/Sites/AddFlow.tsx`)
- Ersetzt `ApiForm.tsx` und `AddSong_updated.tsx`.
- Schritte: Spiel suchen (Guess Box im Auswahlmodus) oder neu anlegen, dann Song.
- Jedes Feld mit `<Label htmlFor>`. Damit verschwinden die `eslint-disable`- und `shortcut:`-Stellen.
- Routen: `/addgame` und `/addsong` zeigen beide auf `AddFlow`.
- Kein globales CSS mehr, damit ist auch der Bug „AddSong-CSS gilt global“ erledigt.

### 6. Server-Bugs + Server-`shortcut:` (TDD, `node --test`)
- REST:
  - `if (err) throw err` durch eine 500-Antwort ersetzen.
  - Fehlende `ATLAS_URI` beim Start melden und abbrechen.
  - `getDb` vor dem Connect: Fehler statt `undefined`.
- `youtube.ts`: `parseISO8601Duration` kann auch Stunden (Bug „Videos ab 1 h = 0“).
- `socketserver.ts`:
  - `updateConnectedClients` nur an die eigene Lobby senden.
  - `startGame` wartet per `await` auf `sendSelectedSong`.
  - `username` validieren (String, getrimmt, 1–24 Zeichen) als Trust Boundary.
  - `roomName` validieren.
  - `currentRound` initialisieren.

### 7. Abschluss
- Löschen:
  - `semantic-ui-react`, `semantic-ui-css`, `react-countdown-circle-timer` (wird ein eigener SVG-Ring laut DESIGN.md)
  - `src/styles/*`, `Timer.css`
  - `src/static/*` (Fremd-IP)
  - das 388-KB-PNG in `public/`, falls es dann nicht mehr genutzt wird
- Logo als WebP.
- Prüfen: `grep -rn "shortcut:"` ist leer, abgesehen von bewusst neuen Shortcuts mit Begründung.
- Impeccable-Audit erneut laufen lassen und `docs/design-guide/audit-<datum>.md` neben das alte legen, Score mit 5/20 vergleichen.
- Doku nachziehen:
  - Testlog „Schritt 2“ in `docs/tests/2026-12-19-testphase-1.md`
  - `docs/deployment.md`, falls sich etwas ändert
  - `docs/dependencies.md`: neue Libraries
  - `PROGRESS.md`, `session-context.md`
  - Story-Status F02 und F11 in `docs/user-stories.md`
  - Eintrag in `decisions.md`: Kürzungen und eigenes `t()`
- Danach mergt der User nach `main`, der Repo-Verantwortliche deployt.

## Bewusst nicht dabei: wird als offen dokumentiert
Gleich zu Beginn, noch vor Punkt 1, als eigener `docs:`-Commit, damit nichts verloren geht. Am Ende wird die Liste mit dem echten Stand abgeglichen.

| Offen | Warum verschoben | Wo dokumentiert |
|---|---|---|
| React-19-Upgrade | Kein Audit-Punkt, eigenes Risiko | PROGRESS (Offene TODOs), session-context „Next“, eigener Plan-Stub `.claude/plans/…-react-19.md` |
| Motion, Magic UI, tsParticles, Konfetti (Signature Moments) | Erst mit dem Screen, der sie braucht | PROGRESS, DESIGN.md Stack-Tabelle mit „ab Signature Moments“ |
| F26 Einstellungen: Schalter für Bewegung und Sounds | In Schritt 2 gibt es nur den Sprachumschalter | user-stories F26 auf „teilweise“, Notiz „Sprache fertig, Bewegung und Sound offen“ |
| Auth für `/approveGame` und `/del` (Leitplanke d) | Braucht Login, der Anbieter ist offen | PROGRESS-Bugliste bleibt offen, session-context „Offene Fragen“ |
| Solo-Songauswahl serverseitig (`/getAll` im Solo) | Solo ist kein Fair-Play-Thema | PROGRESS, Audit-P1 „Komplette DB im Browser“ als teilweise erledigt markieren |
| i18next statt eigenem `t()` | Plural und Formatierung werden erst später gebraucht | `decisions.md` mit Trigger für ein Upgrade |
| Parallele Worktrees aus dem alten Plan | Merge-Konflikte, Kosten | Verweis im alten Plan auf diese Datei |

## Neue Installationen (Bestätigung beim Ausführen)
`tailwindcss`, `@tailwindcss/vite`, Fontsource ×3, shadcn-Deps (`cmdk`, `@radix-ui/*`, `class-variance-authority`, `clsx`, `tailwind-merge`), `fuse.js`, dev: `@testing-library/react`, `@testing-library/user-event`, `jsdom`.
- `@tailwindcss/vite` zieht `lightningcss` und `@tailwindcss/oxide` als native Binaries. **Vorher den User fragen** (Smart App Control, siehe session-context).

## Verifikation (nach jedem Commit, Ergebnisse ins Testlog)
- `npm run lint`, `npm run typecheck`, `npm test`
- `node --test` in `server/` und `socketio-server/`
- `npm run build`
- `npm run e2e`:
  - Playwright gegen localhost mit Speicher-DB.
  - Selektoren nur anpassen, wenn sich Texte oder Rollen bewusst ändern.
  - Ein neuer e2e-Fall: Tipp per Tastatur (Tippen, ↓, Enter).
- Am Ende per Skill `run` die App starten, Screenshots von Home, Solo und Multiplayer bei 360 px und Desktop. Kein horizontales Scrollen.
