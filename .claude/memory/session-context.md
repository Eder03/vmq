# Session-Kontext (Stand 22.12.2026, Claude, dev-simon)

## Stand
- Simon arbeitet auf `dev-simon`, Eder auf `dev-eder`. Änderungen gehen per PR nach `dev`, dann `dev` → `main`.
- Themes liegen jetzt in `src/themes/<name>/` (Komponente, CSS, Test), Bilder in `public/themes/<name>/`. `src/themes/index.tsx` ist die Registry (`THEMES`: Backdrop, logo, avatar); ein Theme dort = festes Dark-Theme ohne Hell/Dunkel-Schalter. Eder Bescheid geben (Genshin/KH2 sind umgezogen).
- Theme `neon` (Neon City) ist eine WebGL-Stadt mit ogl in `src/themes/neon/city/` (engine, world, props, cars, interiors, glsl, pick). `NeonCity.tsx` lädt die Engine lazy und reicht nur die Szene durch.
  - Szenen (`pick.ts` `sceneFor`): `/` + Add = street (Boden, Blick nach oben), `/singleplayer` = cockpit (im geparkten Auto rechts), `/multiplayer` = house (Schwenk links zur VMQ BAR), ab `data-mp-step=game` room (Lounge bei x=4000, komplett innen).
  - Straßenteile in `street.ts` (Boden, Hochstraße, Kabel, Müll, Garküche, Auto, Fenster-Bewohner), Lounge/Bar/Cockpit in `interiors.ts`.
  - Gotcha: ogl-Array-Uniforms brauchen normale Arrays (kein Float32Array). Schilder auf linken Fassaden brauchen axis (0,0,-1), sonst spiegelverkehrt.
  - Klicks: window-`pointerdown`, UI-Elemente ausgenommen, Treffer im Bildschirmraum (`nearest`). In Neon ist `main` `pointer-events:none`.
  - Gotcha: Per-Instanz-Varyings müssen `flat` sein, sonst macht der Hash aus Rundungsfehlern Pixelrauschen.
  - Headless-Screenshots laufen per SwiftShader mit wenigen FPS: Übergänge brauchen dort ~10 s.

## Nächste Schritte
- PR #15 ist in `dev` gemergt (22.12.): Theme-Umzug + Neon City (WebGL, Straßenhöhe).
- In `inbox/` liegen 12 Referenzbilder von Simon (main-street, car-inside, entrance, room-bar je 1–3): ansehen, Szenen daran ausrichten, danach einordnen.
- Neon City am echten Handy prüfen; Assets einbauen sobald da.
- Danach Theme „Jungle Temple“ (Vögel, Blätter, Frosch/Affe, Glühwürmchen) im selben Muster.
- Offen von vorher: Test mit zwei Geräten, React-Bits-Lizenz, Dependabot/electron.
