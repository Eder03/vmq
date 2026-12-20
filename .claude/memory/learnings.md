# Learnings

Was wir beim Bauen, Testen und Betreiben gelernt haben, neueste oben. Ein bis zwei Zeilen pro Punkt, mit Quelle (Testphase, PR, Bug).

- **`tailwind-merge` kennt eigene Theme-Schriftgrößen nicht.** `text-title` gilt dann als Farbe und löscht `text-ink`/`text-accent`. Lösung: `extendTailwindMerge` in `src/lib/utils.ts`, die Skala ist dort eingetragen. Neue `--text-*`-Tokens auch dort ergänzen. (Schritt 2)
- **Fremdes CSS ohne Layer schlägt Tailwind-Utilities.** Das Semantic-CDN-CSS hat Text schwarz und Links blau gefärbt, weil Tailwind v4 in `@layer` arbeitet. Auch ein Inline-`style` in `index.html` hat den Hintergrund überschrieben. (Schritt 2)
- **Vite 8 startet pro Projekt nur einen Dev-Server** (`vite:command-lock`). e2e startet deshalb mit `--bypass-lock`, damit es neben `npm start` läuft. (Schritt 2)
- **YouTube-Iframe meldet den Zustand per `postMessage`**, wenn man `{"event":"listening"}` schickt (`playerState` 1 = spielt). Daran hängt der Rundenstart. (Schritt 2)
- **Screenshots finden, was Tests nicht finden.** `SHOTS=1 npx playwright test e2e/screens.spec.ts` nach jeder UI-Änderung, bevor der User drauf schaut. (Schritt 2)

- **React 18 mit `ReactDOM.render` (Legacy-Root) batcht `setState` außerhalb von Events nicht.** Alte Muster wie „setState, dann this.state lesen“ in axios-`.then` laufen deshalb weiter. Beim Wechsel auf `createRoot` (Schritt 2) gehen sie kaputt (Game, Multiplayer `fetchInitialData`). (Schritt 1)
- **ESM in `server/`: `import` wird gehoistet.** dotenv muss in ein eigenes Modul (`env.ts`), das als erstes importiert wird, sonst liest `conn.ts` `ATLAS_URI` zu früh. (Schritt 1)
- **Semantic-UI-Buttons mit `as={Link}` haben `role="button"`. Form-Labels sind nicht mit den Inputs verknüpft.** E2E-Tests suchen deshalb über den Placeholder und mit `exact: true` („Play“ steckt in „Multiplayer“). (Baseline)
- **Node führt `.ts` direkt aus und CommonJS kann es per `require('./game.ts')` laden** (Type Stripping + require(esm), Node >= 22.18). Nur löschbare TS-Syntax, keine Enums. Tests mit `node --test`. (F08)
- **Live-Punkte verraten die Lösung.** Werden Punkte sofort gebucht, zeigt ein `updateClients` beim Beitritt, wer richtig lag. Punkte erst bei Rundenende buchen (`settleRound`). (F08)
- **Alles, was an den Client geht, ist öffentlich.** Der Socket-Payload `gameStarted` enthält die Lösung (`currentGame`). Mit einer Zeile Code aus dem Browser-State gelesen, gab das 17/18 Treffer. (Testphase 1)
- **Client-berechnete Punkte sind wertlos.** `sendPoints` übernimmt jeden Wert ungeprüft. (Testphase 1)
- **Die Bedienung bremst mehr als das Raten.** Ein Dropdown mit ~460 Spielen, kein Feedback nach dem Tipp. Der Chat ist der Spaßfaktor, liegt aber versteckt. (Testphase 1)
- **Lokal entwickeln trifft Produktion.** Die Backend-URLs sind im Frontend hardcodiert. Für lokale Tests die URLs in den Seiten umstellen. (Code, `Multiplayer.js`)
- **Render-Gratis-Instanzen haben einen Kaltstart von 30 s und mehr.** Der erste Request nach einer Pause hängt. (Betrieb)
