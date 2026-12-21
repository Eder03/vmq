# Session-Kontext (Stand 21.12.2026, Claude, dev-simon)

## Stand
- Simon arbeitet auf `dev-simon`, Eder auf `dev-eder`. Änderungen gehen per PR nach `dev`, dann `dev` → `main`.
- Themes liegen jetzt in `src/themes/<name>/` (Komponente, CSS, Test), Bilder in `public/themes/<name>/`. `src/themes/index.tsx` ist die Registry (`THEMES`: Backdrop, logo, avatar); ein Theme dort = festes Dark-Theme ohne Hell/Dunkel-Schalter. Eder Bescheid geben (Genshin/KH2 sind umgezogen).
- Neues Theme `neon` (Neon City, Cyberpunk) mit Platzhalter-SVGs in `src/themes/neon/NeonCity.tsx`:
  - Szenen per Route: `/` + Add-Seiten = Straße, `/singleplayer` = Cockpit, `/multiplayer` = Haus, ab `step === 'game'` Raum (Multiplayer setzt `html[data-mp-step]`).
  - Gags nur Straße + Maus: Autos abschießen, Fenster-Figur (Augen/Winken), Holo-Map-Pins, Neon-Glitch. Touch = Light (keine Gags/Parallax), Reduced Motion = statisch.
  - `main` ist in Neon `pointer-events:none` (Kinder auto, `.home-screen` nur Links/Buttons), damit Klicks den Hintergrund erreichen.
- Konzeptbild (Flat-Vector-Skyline, Indigo/Magenta/Cyan) nur als Referenz, nicht eingebaut.

## Asset-Wunschliste an Simon (Neon City)
- Optional pro Szene ein Hintergrund WebP 16:9 ~2560 px <500 KB: `public/themes/neon/{street,cockpit,house,room}-bg.webp` (wird automatisch genutzt, sonst Verlauf).
- SVG-Ebenen viewBox `0 0 1600 900`, Boden bei y≈730: ferne Türme, mittlere Türme (+ Schilder als `.neon-sign`), nahe Türme mit `.window-figure` (darin `.arm`, `.pupils`) und `.holo-map` (Pins mit `data-pin`), Auto viewBox `0 0 96 40` nach rechts schauend. Austausch = JSX in NeonCity.tsx ersetzen, Klassen behalten.

## Nächste Schritte
- PR `dev-simon` → `dev` (Theme-Umzug + Neon City).
- Neon City am echten Handy prüfen; Assets einbauen sobald da.
- Danach Theme „Jungle Temple“ (Vögel, Blätter, Frosch/Affe, Glühwürmchen) im selben Muster.
- Offen von vorher: Test mit zwei Geräten, React-Bits-Lizenz, Dependabot/electron.
