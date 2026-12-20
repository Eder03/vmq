# Session Context

Aktueller Stand. **Überschreiben (nicht ergänzen)**, wenn sich der Stand ändert. Max. ~40 Zeilen.

## Status (20.12.2026)

- Gearbeitet wird direkt auf `dev`. Nach `main` merged nur der User. Die gh-CLI ist nicht eingeloggt.
- Schritt 1 (`.claude/plans/2026-12-20-schritt-1-vite-ts.md`) läuft, **nichts committet**:
  - 1.1: URLs in Env (`src/config.js` mit `REACT_APP_*`, `API_URL` in `socketserver.js`). `e2e/seed.ts`, `e2e/global-setup.ts` (Ports 5055/5056/3055), `playwright.config.ts`. Devdeps `@playwright/test`, `mongodb-memory-server`, `mongodb`. Chromium ist installiert.
  - 1.2: Specs `e2e/{home,singleplayer,multiplayer,add}.spec.ts` geschrieben, **noch nie gelaufen**.
- **Blocker:** Windows Smart App Control blockiert den unsignierten mongod 8.3.16. mongod 7.0.14 liegt in `~/.cache/mongodb-binaries/`, ungeprüft. Der User will vor jeder Installation gefragt werden.
- Dependency-Bericht (Subagent): Nur semantic-ui-react blockiert React 19. `mongodb` 4.x in `server/` hat eine kritische Advisory (nur bei `mongodb+srv`). Durch das Entfernen von react-scripts und electron fällt fast alles im Root weg. Kommt noch nach docs.

## Next

1. Der User gibt mongod frei (7.0.14 per `MONGOMS_VERSION`, eine Allow-Regel, das signierte MSI oder Docker). Danach `npx playwright test` (Debug: `E2E_DEBUG=1`), Specs fixen, Baseline in `docs/tests/2026-12-19-testphase-1.md`, Commit 1.1+1.2.
2. Mit 1.3 (Vite-Basis) und 1.4 (Subagents A–E) weitermachen.

## Offene Fragen an den User

- mongod-Freigabe (siehe oben).
- PO bestätigt Prios F27–F39. Login-Anbieter, Budget, Datenmodell (`docs/anforderungen.md`).
