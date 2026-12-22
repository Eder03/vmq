# Plan: Theme „Neon City“ (Cyberpunk), v1 mit Platzhaltern

## Context
Eder hat zwei Themes gebaut (Genshin, KH2). Simon möchte zwei eigene, die deutlich weiter gehen: lebendige, klickbare Hintergründe wie ein Minispiel im Spiel. Wir starten mit **Cyberpunk „Neon City“** (Chongqing-, 5D-City- und Neon-Vibes, „Arasaka Tower“). Den **Dschungel („Temple Run“-Vibes)** bauen wir danach nach demselben Muster in einem eigenen PR. Die Namen bleiben, weil es nicht produktiv rausgeht. v1 kommt mit **Platzhalter-SVGs und -Grafiken von mir**. Simon liefert die schönen Assets später mit denselben IDs und Dateinamen nach, ohne dass Code geändert werden muss.

## Entscheidungen (Grill-Session 21.12.2026)
- Technik: DOM/SVG plus CSS und Web Animations API, wie bei `NightSky`/`KingdomSky`. Keine neue Library. Canvas, 3D usw. sind Phase 2.
- 4 Szenen:
  - **Straße**: `/` und `/addgame`, `/addsong`, alle Gags
  - **Cockpit**: `/singleplayer`, das Spiel läuft im Bordscreen
  - **Vor dem Haus**: `/multiplayer` in den Schritten Profil und Lobby
  - **Raum mit Tisch**: `/multiplayer` ab Rundenstart
- Übergang: Zoom und Fade, ca. 0,6 s, reines CSS, die Navigation wartet nicht. Bei Touch oder `prefers-reduced-motion` ein harter Schnitt.
- Aufbau einer Szene: ein Rasterbild als Hintergrund (Himmel und ferne Skyline), davor 2–3 **SVG-Ebenen** (Gebäude, Straße, Vordergrund) mit **Maus-Parallax**.
- Responsiv: Jede Ebene steckt in einem Cover-Container (`aspect-ratio:16/9; width:max(100vw,100dvh*16/9); height:max(100dvh,100vw*9/16)`, zentriert). Feste Gags (Fenster-Figur, Map-Screen) sitzen *in* der SVG-Ebene, also skalieren sie exakt mit dem Bild. Bewegte Gags (Autos) fliegen frei darüber.
- Spielbereich während der Runde: kein Spielmodus, nur Ambient-Bewegung, keine klickbaren Gags (`pointer-events:none`). Die UI bleibt unverändert und bekommt nur einen CSS-Rahmen (Bordscreen bzw. Tisch-Terminal mit Neon-Rand und Scanlines).
- Handy: Light-Variante bei `(pointer: coarse)`, nur Szenenbild plus flackernde Neonschilder, kein Parallax, keine Gags.
- Kein Sound. Festes Dark-Theme, der Hell/Dunkel-Schalter wird ausgeblendet.

## Stil-Referenz (Konzeptbild von Simon, 21.12.)
Flat-Vector-Skyline bei Nacht: dunkles Indigo oben, Magenta- und Pink-Glühen am Horizont, Türme in Violett und Blau mit Leuchtkanten und Fensterpunkten, eine spiegelnde Wasser- bzw. Straßenfläche unten mit Lichtstreifen.
- Weil der Stil flach ist, passt er gut zu SVG-Ebenen. Schon die Platzhalter sehen deshalb nah am Ziel aus.
- Die Ebenen trennen sich so: Himmel mit Sternen (Raster/CSS-Verlauf) → ferne Türme (blass, wenig Parallax) → mittlere Türme mit Leuchtkanten → nahe Türme mit Screen und Fenster-Figur → Wasser mit Spiegelung und Lichtstreifen (Vordergrund, am meisten Parallax).
- Der Screen am mittleren rechten Turm (blaues Rechteck im Referenzbild) wird der **Holo-Map-Screen**.
- Die Wasserspiegelung kommt per CSS (`scaleY(-1)`, Blur und Opacity auf eine Kopie der Turm-Ebene), es braucht kein extra Asset dafür. Die Autos spiegeln sich gratis mit, wenn sie in der gespiegelten Ebene liegen.
- Palette als Startwert für die Tokens: `#120c2e` (Void), `#1f1550`, `#3b2a7a`, Akzent Magenta `#ff3fb4`, Akzent-2 Cyan `#4de1ff`, Akzent-3 Blau `#3a7bff`, Text `#f3e9ff`.
- Das Referenzbild selbst dient nur als Konzept und wird nicht eingebaut, weil die Lizenz unklar ist.

## Gags v1 (nur Szene Straße, nur bei feinem Zeiger)
1. **Fliegende Autos** (SVG, eine Handvoll pro Zeitfenster, quer durch die oberen ~40 %). Ein Klick lässt das Auto trudeln und abstürzen, mit Funken-Burst (WAAPI), danach kommt es neu ins Bild.
2. **Figur im Fenster** (SVG-Gruppe `#window-figure` in der Gebäude-Ebene): Die Pupillen folgen dem Cursor. Ein Klick löst Winken aus (Arm-Rotation per WAAPI).
3. **Holo-Map-Screen** (`#holo-map` in der Gebäude-Ebene) mit 3–4 Pins. Ein Klick öffnet einen kleinen Tooltip (z. B. „Arasaka Tower“, „Sektor 5D“).
4. **Neonschilder** (`.neon-sign`): Sie flackern per CSS. Ein Klick löst einen kurzen Glitch aus (Farbversatz und Clip).

Barrierefreiheit: Der Hintergrund-Wrapper ist `aria-hidden`, die Gags sind Deko. Klicks gehen nur durch, wo kein UI liegt: Der Szenen-Layer liegt hinter `main`, `main` selbst bekommt `pointer-events:none` und seine Kinder `auto`. Das prüfe ich beim Bauen; bricht es etwas, kommen die Gags nur in freie Ränder.

## Dateien
- [src/lib/accent.ts](src/lib/accent.ts): `'neon'` in `ACCENTS`.
- [src/components/AppShell.tsx](src/components/AppShell.tsx): `neon` neben `kingdom`/`night` → `<NeonCity path={pathname} />`. Toggler und Icons laufen über die bestehende Bedingung (`!night && !kingdom` um `!neon` erweitern).
- **neu** `src/components/NeonCity.tsx`: Szenenwahl über `path` und `document.documentElement.dataset.mpStep`, dazu Parallax (ein `pointermove`-Listener, schreibt `--px/--py` per Style-Property, kein React-Re-Render, wie das Muster in `NightSky`), Auto-Spawner und Klick-Handler. Die SVG-Ebenen kommen inline als JSX-Komponenten, damit IDs und Animation direkt zugreifbar sind.
- **neu** `src/components/NeonCity.test.tsx`: Szenenwahl pro Pfad bzw. Schritt, kein Gag bei `pointer: coarse` (Muster wie [NightSky.test.tsx](src/components/NightSky.test.tsx)).
- **neu** `src/neon.css`: `html[data-accent="neon"]`-Tokens (Magenta/Cyan auf Fast-Schwarz), Cover-Container, Szenen-Übergang, Rahmen für Bordscreen und Terminal, Flackern, `@media (pointer: coarse)` und `prefers-reduced-motion`. Import in [src/index.tsx](src/index.tsx) wie `genshin.css`/`kh2.css`.
- [src/Sites/Multiplayer.tsx](src/Sites/Multiplayer.tsx): ein Effekt `document.documentElement.dataset.mpStep = step` (Aufräumen beim Unmount). So erfährt der Hintergrund vom Rundenstart, ohne dass State hochgezogen werden muss.
- [src/components/SettingsDialog.tsx](src/components/SettingsDialog.tsx): `SWATCH.neon` plus `[data-scheme="neon"]`-Stil in `neon.css`.
- [src/i18n/common.ts](src/i18n/common.ts): `'accent.neon': 'Neon City'` (DE und EN).
- Prüfen, ob [AddFlow.tsx:109](src/Sites/AddFlow.tsx#L109) (`SongArt` ausblenden) und [Game.tsx:87](src/Sites/Game.tsx#L87) für `neon` dieselbe Sonderbehandlung brauchen. Nur ergänzen, wenn es sichtbar stört.
- **neu** `public/neon/`: Platzhalter `street-bg.webp`, `house-bg.webp`, `cockpit-bg.webp`, `room-bg.webp` (einfacher Verlauf plus Skyline-Silhouette, erzeugt). Die SVG-Platzhalter liegen inline im Code.

## Asset-Liste für Simon (am Ende der Umsetzung als Übergabe)
Pro Szene ein Hintergrundbild WebP 16:9, ca. 2560 px, unter 500 KB, ohne Autos und Figuren. Dazu SVGs mit festen IDs: Gebäude-Ebene mit `#window-figure` (`#pupil-l`, `#pupil-r`, `#arm`), `#holo-map` (`.pin`), `.neon-sign`, außerdem ein Auto-SVG (`#car`) sowie Vordergrund und Straße. Die genaue Liste mit viewBox kommt in die Übergabe.

## Verifikation
- `npm test` (Vitest), dazu der neue `NeonCity.test.tsx`.
- `npm run build` ohne Typfehler.
- App starten und im Browser prüfen: Theme wählen → Straße mit Parallax, Auto anklicken (Crash), Figur folgt dem Cursor und winkt, Map-Pins, Glitch. Solo → Zoom ins Cockpit. Multiplayer → Haus, beim Rundenstart in den Raum. Klicks auf Buttons und Inputs funktionieren weiter. 320/360 px und Touch-Emulation zeigen die Light-Variante. Reduced Motion ist statisch. Die anderen Themes (Genshin, KH2, Farben) sind unverändert.
- Performance kurz in den DevTools checken (keine Re-Renders bei Mausbewegung).

## Nicht in v1
Dschungel-Theme (eigener PR), Sound, Gyroskop, Canvas/3D (Phase 2), Gags in Cockpit/Haus/Raum.
