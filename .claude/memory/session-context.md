# Session Context

Aktueller Stand. **Überschreiben (nicht ergänzen)**, wenn sich der Stand ändert. Max. ~40 Zeilen.

## Status (20.12.2026)

- Gearbeitet wird direkt auf `dev`. Nach `main` merged nur der User.
- **Phase 1, Schritt 2 ist fertig** (Plan `.claude/plans/lass-uns-mit-dem-refactored-beaver-of-e063f017-69b7-45ff-b6f2-a38867d32815.md`):
  - Das neue UI steht auf Tailwind-Tokens. Semantic UI ist raus.
  - Alle Screens sind neu: Home, Solo, Multiplayer und AddFlow.
  - Server-Bugs sind gefixt. Der Countdown wartet auf die Musik.
  - Lint, Typecheck, Vitest 18, `node --test` (3 + 13), Build und e2e 6/6 sind grün.
- **UI-Regel:** Jede Grundform gibt es einmal in `src/components/` (`ui/*` + Spiel-Bausteine). Screens setzen sie nur zusammen. Buttons nur über `buttonVariants`, Farben nur über Tokens, die Akzentfarbe über `--color-accent`.
- **Nach jeder UI-Änderung** `SHOTS=1 npx playwright test e2e/screens.spec.ts` laufen lassen und die Bilder in `test-results/screens/` ansehen.
- `npm run e2e` braucht mongod 7.0.14 und läuft dank `--bypass-lock` neben `npm start`. Vor jeder neuen Installation mit nativen Binaries den User fragen.
- Deploy steht aus. Vercel und Render stellt der Repo-Verantwortliche um. **Vorher `docs/deployment.md` lesen, Abschnitt „Beachten beim Deploy nach Schritt 2“**: alle drei Dienste zusammen, `ATLAS_URI` ist Pflicht, das Event `songReady` ist neu. Danach zu zweit mit Ton testen.
- Stand auf `dev` (gepusht): `cf2c179`. Nach `main` merged der User.

## Next

1. **Feedback-Runde 2 ist umgesetzt** (mattes Grau, Light/Dark-Umschalter, Video an der Stelle des Timers über Magic UI). Nächste Runde: weiteres Feedback abwarten. Die Akzentfarbe wird später ein Theme. In `index.css` heißen die Tokens noch `signal`, `pulse` usw. und sind nur noch gedämpft, eventuell umbenennen.
2. Den Impeccable-Audit erneut laufen lassen und mit 5/20 vergleichen.
3. Danach React 19 (`.claude/plans/2026-12-20-react-19.md`).

## Offene Fragen an den User

- IP: Home-Logo und Skins zeigen fremde Figuren. Wie geht es damit weiter?
- Abgeschnittene Icons im Multiplayer: Ein Screenshot fehlt.
- Auth für `/approveGame` und `/del` braucht Login (Anbieter offen).
- Deploy-Termin, Prios F27–F39 (PO).
