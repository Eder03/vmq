# Session-Kontext (Stand 22.12.2026, Claude, dev-simon)

## Stand
- Simon arbeitet auf `dev-simon`, Eder auf `dev-eder`. Änderungen gehen per PR nach `dev`, dann `dev` → `main`.
- Themes liegen jetzt in `src/themes/<name>/` (Komponente, CSS, Test), Bilder in `public/themes/<name>/`. `src/themes/index.tsx` ist die Registry (`THEMES`: Backdrop, logo, avatar); ein Theme dort = festes Dark-Theme ohne Hell/Dunkel-Schalter. Eder Bescheid geben (Genshin/KH2 sind umgezogen).
- Theme `neon` (Neon City) ist eine WebGL-Stadt mit ogl in `src/themes/neon/city/` (engine, world, props, cars, interiors, glsl, pick). `NeonCity.tsx` lädt die Engine lazy und reicht nur die Szene durch.
  - Szenen (`pick.ts` `sceneFor`): `/` + Add = street (Boden, Blick nach oben), `/singleplayer` = cockpit (im geparkten Auto rechts), `/multiplayer` = house (Schwenk links zur VMQ BAR), ab `data-mp-step=game` room (Lounge bei x=4000, komplett innen).
  - Straßenteile in `street.ts` (Boden, Kabel, Müll, Essensstände, Auto, Fenster-Bewohner), Lounge/Bar/Cockpit in `interiors.ts`.
  - Gotcha: ogl-Array-Uniforms brauchen normale Arrays (kein Float32Array). Schilder auf linken Fassaden brauchen axis (0,0,-1), sonst spiegelverkehrt.
  - Klicks: window-`pointerdown`, UI-Elemente ausgenommen, Treffer im Bildschirmraum (`nearest`). In Neon ist `main` `pointer-events:none`.
  - Gotcha: Per-Instanz-Varyings müssen `flat` sein, sonst macht der Hash aus Rundungsfehlern Pixelrauschen.
  - Headless-Screenshots laufen per SwiftShader mit wenigen FPS: Übergänge brauchen dort ~10 s.

## Neon City: Bilder statt 3D (22.12., PR #17)
- 3D-Versuch mit React Three Fiber lief bei Simon zu langsam und ist entfernt. Handy zeigt nur `public/themes/neon/mobile.webp`.
- PC: ogl-3D-Stadt (`city/`) ist der Standard. Klick auf Mixue = Easter Egg: `PictureCity.tsx` (4 Bilder, CSS), das Schild dort führt zurück. Unter 25 fps oder ohne WebGL automatisch Bilder (`onSlow` in `engine.ts`).
- Bar: `city/bar.ts`, echte 3D-Teile, ein Mesh pro Material, Licht und Materialien in `ROOM_FRAG`. Simon will in 3D **modellierte** Räume; seine Bilder sind Vorlage, nicht Hintergrund.
- `facade-*.webp`: Alpha unter 255 = Fensterglas (Maske für leuchtende Fenster), Kachel = ganze Stockwerke à 3,7 m.
- Positionen in `PictureCity.tsx`/`picture.css` sind Bildpixel (1344x756). Bei neuem Bild Tafel, Schild, Fenster und die `clip-path` prüfen.

## Nächste Schritte
- main (Eders KH2-Sound, PR #18) ist in `dev-simon` gemergt. PR #17 geht nach `dev`, danach PR `dev` → `main` (merged nur der User). Mixue vor `main` mit Eder abstimmen.
- `inbox/`: Originale der verarbeiteten Bilder, `cockpit.png` und 12 Referenzbilder. Vor dem Löschen Simon fragen.
- Danach Theme „Jungle Temple“. Offen von vorher: Test mit zwei Geräten, React-Bits-Lizenz, Dependabot/electron.
