# Neon City: überarbeitete 3D-Stadt, Bilder als Easter Egg

Stand 22.12.2026, umgesetzt. Ein Versuch mit React Three Fiber lief zu langsam und ist samt Libraries entfernt.

- **PC:** ogl-3D-Stadt in `src/themes/neon/city/`. Simons Bilder sind Vorlage, die Räume werden in 3D modelliert. Nur die Hausfassaden nutzen seine Bilder als Textur.
- **Easter Egg:** Klick auf Mixue wechselt zwischen 3D-Stadt und Bildversion (`PictureCity.tsx`).
- **Ersatz:** Unter 25 fps oder ohne WebGL übernimmt die Bildversion von selbst.
- **Handy:** nur `public/themes/neon/mobile.webp`, kein 3D.

## Offen

- Cockpit (Singleplayer) in 3D neu modellieren, Vorlage `cockpit.png`.
- Mixue zeigt Name und Logo: vor dem Merge nach `main` mit Eder abstimmen.
- Handy am echten Gerät prüfen.
