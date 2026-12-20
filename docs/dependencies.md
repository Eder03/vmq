# Dependency-Audit (20.12.2026)

Read-only-Bericht eines Subagents aus Phase 1, Schritt 1 (`npm outdated`, `npm audit` in allen drei `package.json`). Die Root-Zahlen gelten für den Stand **vor** dem Umbau auf Vite.

## Sicherheitslücken

- **Root:** 66 Treffer (1 kritisch, 16 hoch), fast alle über `react-scripts` (webpack-dev-server, sockjs, svgo …) und Electron (`extract-zip`). Beides ist mit Schritt 1 raus. Zur Laufzeit relevant bleibt eine Advisory in `react-router` 6.x. Nach dem Umbau mit `npm audit` prüfen, sonst auf v7.
- **server/:** 1 kritisch, `mongodb` 4.x (SRV-Validierung, betrifft nur `mongodb+srv://`-URIs). Fix ab 7.x, also ein Major-Sprung über 5/6/7. Dabei `.count(`, `.insert(`, `.remove(` und die Callback-API umstellen.
- **socketio-server/:** keine Treffer.

## Veraltete Majors (Kandidaten)

- `mongodb` 4 → 7: Die Callback-API fällt weg, und es braucht Node >= 20.19. Die In-Memory-Test-DB muss zum Treiber passen.
- `express` 4 → 5: Die Routen-Syntax ist strenger, und abgelehnte Promises landen im Error-Handler. Für die einfachen Routen hier ist das ein geringes Risiko.
- `koa` 2 → 3: Für ein reines socket.io-Setup meist drop-in.
- `react-router-dom` 6 → 7: braucht React >= 18. Import aus `react-router`.
- `@testing-library/*`: 2026 nur noch mit Vitest (`jest-dom` 8 braucht `vitest` >=5 <6). Kommt mit dem ersten Komponententest zurück.

## React 19 (Schritt 2)

| Paket | React 19? |
| --- | --- |
| semantic-ui-react 2.1.5 | **Blocker:** Peer bis 18, nutzt `findDOMNode`, wird nicht mehr gepflegt |
| react-youtube, react-countdown-circle-timer | ja (keine Obergrenze) |
| react-router-dom 6.30 / 7 | ja |
| lucide-react, socket.io-client | ja |

Fazit: React 19 geht erst, wenn semantic-ui-react ersetzt ist. Das gehört zur UI-Entscheidung in Schritt 2.

## Neu in Schritt 2 (20.12.2026)

| Paket | Wofür |
| --- | --- |
| tailwindcss, @tailwindcss/vite | Styling mit `@theme`-Tokens (die nativen Binaries lightningcss/oxide laufen unter Smart App Control) |
| @fontsource-variable/unbounded, @fontsource-variable/onest, @fontsource/chakra-petch | Schriften, selbst gehostet |
| @radix-ui/react-dialog, -label, -slot, class-variance-authority, clsx, tailwind-merge | shadcn-Basis (Komponenten liegen im Repo unter `src/components/ui/`) |
| cmdk, fuse.js | Guess Box (Combobox und Fuzzy-Suche) |
| motion | Magic UI `hero-video-dialog` (Video-Reveal nach der Runde) |
| dev: @testing-library/react, -user-event, -jest-dom, jsdom | Komponententests mit Vitest |

Entfernt: semantic-ui-react, semantic-ui-css, react-countdown-circle-timer. Damit ist der React-19-Blocker weg.
