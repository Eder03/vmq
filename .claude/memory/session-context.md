# Session-Kontext (Stand 21.12.2026, Claude, dev-simon)

## Stand
- Simon arbeitet auf `dev-simon`, Eder auf `dev-eder`. Änderungen gehen per PR nach `dev`, dann `dev` → `main`.
- PR #13 (`dev-simon` → `dev`) offen: Handy-Leiste (Back nur Pfeil, kurze Add-Labels unter 640 px), Solo mit Lautstärkeregler und Video statt Timer, Sync von `main` nach `dev`.
- Eder hat PR #11/#12 direkt von `dev-eder` nach `main` gemergt (Kingdom-Hearts-2- und Genshin-Night-Theme, statischer VMQ-Schriftzug, Battle Royale gebaut und wieder entfernt). `dev` war dadurch hinter `main`; PR #13 holt das nach.
- Auf `main` und `dev-simon` drin: Ribbons im Hintergrund (`MusicBackdrop`), Kristallkugel hinter dem Timer (`CrystalBall`, `ogl`, lazy), Konfetti im Multiplayer (`Celebration`, Server sendet `fastestId` in `timerFinished`), Themes mit `--color-accent`, `-2`, `-3`.
- Neon-Logo (React Bits) hat Eder auf `main` wieder entfernt, Simon hat das bestätigt: statischer Schriftzug bleibt.

## Nächste Schritte
- PR #13 mergen, danach `dev` → `main`.
- Handy-Ansicht mit Eders neuem Header und den neuen Themes prüfen (320/360 px).
- Test mit zwei Geräten: Konfetti, Performance am Handy (Video, Ribbons, Kugel), Lautstärke im Solo.
- Effektfarben der Themes abnicken; React-Bits-Lizenz (Kugel) prüfen.
- Dependabot: ~100 Alerts, ~15 Pakete; Großteil per `npm audit fix`, Brocken ist `electron` (prüfen, ob überhaupt gebraucht).
