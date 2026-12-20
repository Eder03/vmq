# Phase 1, Schritt 2: UI-Audit abarbeiten (Neon Arcade)

> **Ersetzt** durch [lass-uns-mit-dem-refactored-beaver-of-e063f017-69b7-45ff-b6f2-a38867d32815.md](lass-uns-mit-dem-refactored-beaver-of-e063f017-69b7-45ff-b6f2-a38867d32815.md) (gekürzt am 20.12.2026: ohne React 19, Motion, Worktrees, i18next). Diese Datei bleibt als Referenz.

## Context
Der Vercel-Build scheitert, weil CRA mit `CI=true` Lint-Warnungen als Fehler behandelt. Das ist schon seit 4.10. so. Vercel-Settings kann nur der Repo-Hauptverantwortliche ändern. Deshalb fixen wir den alten Code nicht, sondern bauen das Fundament gleich richtig um und testen lokal. Ziel des nächsten Deploys: Man soll sofort sehen, dass sich etwas getan hat, und neue Feature-Wünsche aus dem Feedback sollen danach schnell umsetzbar sein. Grundlage ist die Grill-Session vom 20.12.2026.
Voraussetzung: [2026-12-20-schritt-1-vite-ts.md](2026-12-20-schritt-1-vite-ts.md) ist fertig.


Grundlage: `docs/DESIGN.md` und `docs/design-guide/audit-2026-12-20.md` (Score 5/20). Abgearbeitet werden alle P1- bis P3-Punkte, inkl. Guess Box (F02) und Stepper (F11). Die Funktionalität bleibt erhalten. Jeder Screen wird neu als Funktionskomponente gebaut, der alte wird gelöscht.

### 2.1 Design-System-Basis (Orchestrator, auf `dev`)
- Tailwind v4 mit `@theme`-Tokens aus der DESIGN.md-Frontmatter. Das ist die einzige Farbquelle.
- Fonts selbst gehostet über Fontsource: Unbounded, Onest, Chakra Petch.
- shadcn initialisieren, Motion, Lucide.
- Layout-Shell: Header bzw. HUD-Leiste, Raster, Gutter 16/32.
- i18n mit `i18next` + `react-i18next` (Standardwahl, steht nicht in DESIGN.md), Englisch als Default, dazu Deutsch. Sprachumschalter im Header, gespeichert in `localStorage`.
- `prefers-reduced-motion` per CSS respektieren. Einen Schalter dafür gibt es noch nicht.
- Gemeinsame **Guess Box** (shadcn Command + `fuse.js`): ↑↓, Enter, Esc, gesperrt nach dem Tipp. Die Box entsteht einmal in der Basis und wird nicht pro Screen gebaut.
- Server: neuer Endpunkt `GET /games/names`, liefert nur Spielnamen. Er kommt **dazu**, bestehende Routen bleiben unverändert. Mit `node --test` absichern.
- `createRoot` statt `ReactDOM.render`.

### 2.2 Screens parallel: Worktrees, ein Subagent pro Screen
- Home
- Singleplayer (Guess Box, `aria-live` für Ergebnis und Punkte)
- Multiplayer (Guess Box, `aria-live`, Chat als `role="log"` bzw. Bottom Sheet, Podium, Kontrast `void` auf `signal`)
- Hinzufügen-Flow mit Stepper: ersetzt `ApiForm` und `AddSong_updated`. Die Routen `/addgame` und `/addsong` leiten weiter oder bleiben als Einstieg erhalten.

Jeder Agent:
- arbeitet nach TDD (Vitest für neue Logik)
- passt die Playwright-Selektoren nur an, wenn sich Texte und Rollen bewusst ändern
- hakt die Audit-Punkte seines Screens ab
- löst die `shortcut:`-Stellen seines Screens auf

Der Orchestrator mergt jeden Worktree nach `dev`, lässt die ganze Suite laufen und löscht den Worktree danach.

### 2.3 Abschluss
- Semantic UI, `semantic-ui-css`, CDN-Link in `index.tsx`, `dark-mode.css`, `App.css`, `src/static/*.gif` (Fremd-IP) und ungenutzte Assets löschen. Das Logo wird SVG oder WebP mit `alt="VMQ"`.
- Upgrade auf **React 19**, danach die ganze Suite nochmal laufen lassen.
- Das Impeccable-Audit erneut laufen lassen und den Score mit 5/20 vergleichen. Das Ergebnis kommt neben das alte Audit.
- Testlog-Abschnitt „Schritt 2“ und `docs/deployment.md` aktualisieren.
- Der User merged nach `main`, der Repo-Verantwortliche stellt Vercel und Render laut `docs/deployment.md` um. Danach eine Runde zu zweit spielen, mit Treffer.

## Verifikation (beide Schritte)
- `npx playwright test` gegen localhost mit der Speicher-DB
- `npm run lint`, `npx tsc --noEmit`, `npx vitest run`
- `node --test` in `server/` und `socketio-server/`
- `npm run build`
- Ergebnisse jeweils in `docs/tests/2026-12-19-testphase-1.md`
