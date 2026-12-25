---
name: VMQ
description: "Neon Arcade: dark, electric, rounded, alive. Modern esports polish with arcade soul."
colors:
  void: "#1C1D21"
  abyss: "#222327"
  surface: "#28292E"
  surface-raised: "#303136"
  line: "#3B3C42"
  ink: "#ECECEE"
  ink-muted: "#A7A8AE"
  ink-faint: "#74757C"
  signal: "#F28B82"
  pulse: "#8AB4F8"
  volt: "#C58AF9"
  hit: "#81C995"
  miss: "#F28B82"
  streak: "#F6AE6B"
  gold: "#E3C26F"
  silver: "#C9CDD3"
  bronze: "#D9A07A"
typography:
  hero:
    fontFamily: "Unbounded, system-ui, sans-serif"
    fontSize: "3.5rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.02em"
  display:
    fontFamily: "Unbounded, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.2
  body:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  small:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.4
  hud:
    fontFamily: "Chakra Petch, ui-monospace, monospace"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1
    fontFeature: "tnum"
rounded:
  sm: "10px"
  md: "14px"
  lg: "20px"
  xl: "28px"
  pill: "999px"
spacing:
  unit: "4px"
  gutter-mobile: "16px"
  gutter-desktop: "32px"
  card: "24px"
components:
  button-primary:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.void}"
    rounded: "{rounded.pill}"
    height: "44px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "44px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "44px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "24px"
  guess-box:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "56px"
  badge:
    textColor: "{colors.ink}"
    typography: "{typography.hud}"
    rounded: "{rounded.pill}"
---

# VMQ — Design System

Codename: **Neon Arcade**. Read [PRODUCT.md](PRODUCT.md) first. This file defines how VMQ looks, moves and feels. Tokens in the frontmatter are normative; the prose explains how to apply them.

Source: PO meeting, 20.12.2026. Open points are listed under [Open Decisions](#open-decisions).

## Overview

Design principles:

1. **The song is the hero.** The play screen centers on the music moment: countdown + guess box. Everything else is peripheral.
2. **Calm UI, loud events.** Idle state is clean and readable. Correct guesses, streaks, podiums and item hits explode.
3. **Light is the material.** Depth comes from glow, not shadows. Neon edges, soft bloom, light trails.
4. **Rounded and tactile.** No sharp corners. Buttons feel pressable (scale, glow, spring).
5. **Feedback within 100 ms.** Every input gets an immediate visual response.
6. **Never color alone.** States combine color + icon + motion + text.

## Colors

**Update 20.12.2026 (user):** modern minimal theme with **matte neutral greys** (not black), muted accents, **no neon, no glows, no gradients**; header subtly offset from the background. Dark is default, light mode via the header toggle (Magic UI animated-theme-toggler; light values in `src/index.css` under `html:not(.dark)`). Token names (`signal`, `pulse`, …) stay for now. Surfaces and text are **neutral grey without a color cast** (user feedback 20.12.2026: purple-tinted darks read as AI slop); color comes only from the accent and state colors. All colors defined as tokens, theme-ready for a later light/party theme.

### Surfaces

| Token | Hex | Use |
|---|---|---|
| `--color-void` | `#1C1D21` | App background |
| `--color-abyss` | `#222327` | Section background |
| `--color-surface` | `#28292E` | Cards, panels |
| `--color-surface-raised` | `#303136` | Popovers, inputs, hover |
| `--color-line` | `#3B3C42` | Dividers (decorative only, see Open Decisions) |

### Text

| Token | Hex | Use |
|---|---|---|
| `--color-ink` | `#ECECEE` | Primary text (neutral off-white) |
| `--color-ink-muted` | `#A7A8AE` | Secondary text, input placeholders |
| `--color-ink-faint` | `#74757C` | Disabled and decorative only. Fails AA as text (3.2–3.8:1), so never for hints or placeholders. |

### Neon accents

| Token | Hex | Role |
|---|---|---|
| `--color-signal` | `#F28B82` | **Brand / primary CTA.** VMQ red evolved to neon. |
| `--color-pulse` | `#8AB4F8` | Secondary accent, focus rings, links, plexus lines, timers |
| `--color-volt` | `#C58AF9` | Tertiary, items, mascot magic, rare moments |
| `--color-hit` | `#81C995` | Correct answer |
| `--color-miss` | `#F28B82` | Wrong answer (always with glitch effect + icon, see Motion) |
| `--color-streak` | `#F6AE6B` | Streaks, fire, speed bonus |

### Podium

| Token | Hex |
|---|---|
| `--color-gold` | `#E3C26F` |
| `--color-silver` | `#C9CDD3` |
| `--color-bronze` | `#D9A07A` |

### Rules

- Max **two** neon accents visible in one region at a time.
- Text on `signal`, `hit`, `streak`, `pulse` filled surfaces uses `--color-void` (light text fails AA there).
- Neon accents as text only at ≥ 16 px semibold, on `void`/`abyss`/`surface`. Not `volt` on `surface-raised` (4.44:1).
- All text pairs meet **WCAG AA** (4.5:1 body, 3:1 large text and UI parts).

Measured contrast (20.12.2026, neutral greys) on `void` / `surface`: ink 17.6 / 15.8, ink-muted 7.7 / 6.9, signal 6.0 / 5.4, pulse 13.0 / 11.7, volt 5.2 / 4.6, hit 15.3 / 13.8, miss 5.5 / 4.9, streak 11.0 / 9.9. `ink-faint` 4.1 / 3.7: decorative only.

## Typography

| Role | Font | Notes |
|---|---|---|
| Display | **Unbounded** (600–800) | Logo-adjacent headlines, reveal text, podium, mode titles |
| UI / body | **Onest** (400–600) | Everything readable: labels, chat, forms, tables |
| HUD / numbers | **Chakra Petch** (500–700) | Scores, timer, ranks, streak counter; `font-variant-numeric: tabular-nums` |

Fixed rem scale (app UI, no fluid type):

| Token | Size / line | Use |
|---|---|---|
| `text-hero` | 3.5rem / 1 | Reveal game title, victory |
| `text-display` | 2.25rem / 1.1 | Screen titles |
| `text-title` | 1.5rem / 1.2 | Card titles |
| `text-body` | 1rem / 1.5 | Default |
| `text-small` | 0.875rem / 1.4 | Meta, chat timestamps |
| `text-hud` | 1.25rem / 1 | Score, timer (Chakra Petch) |

Display text may use letter-spacing `-0.02em`; HUD labels uppercase with `0.08em` tracking. Fonts are self-hosted.

## Layout

- **Spacing:** 4 px base grid. Card padding 20–24 px, screen gutter 16 px mobile / 32 px desktop.
- Mobile-first; desktop equally polished. From 1024 px, the last song sits on the left, vertically centered against the timer or video and the standard chat stays in the bottom-right corner. On smaller screens the result stays below the guess box. Equal margins on both sides keep the multiplayer HUD, timer, video, guess box and player list centered in the viewport. On smaller screens the button sits below the players on the right. SIGNALIS keeps its integrated chat layout.
- No absolutely pinned widgets; HUD elements live in the HUD bar.

## Elevation & Depth

- **Elevation = light:**
  - `glow-sm`: `0 0 12px color-mix(in oklab, var(--accent) 35%, transparent)`
  - `glow-md`: `0 0 24px … 45%`, plus 1 px inner border in accent at 60%
  - `glow-lg`: `0 0 48px … 55%` — events only
- Cards: `surface` fill, 1 px `line` border, subtle top-edge highlight (`inset 0 1px 0 rgb(255 255 255 / .04)`). Glow only on interactive or active cards.
- No glassmorphism except the in-game HUD bar (blur 12px, `void` at 70%).

## Shapes

- **Radius:** `--radius-sm 10px`, `--radius-md 14px`, `--radius-lg 20px`, `--radius-xl 28px`, buttons `--radius-pill 999px`. No square corners anywhere.
- **Badges:** hexagon-rounded shape.

## Components

All components restyled to these specs.

- **Button**
  - **Accent** (user feedback 20.12.2026): one user-chosen accent color (`--color-accent`, settings: cyan = `pulse` default, red = `signal`, purple = `volt`, green = `hit`, orange = `streak`) drives every interactive glow. Later this becomes a full theme.
  - Primary: pill, 2 px `accent` border, **text in the same color as the border**, `accent` 10% fill, `glow-sm` → hover `glow-md`, press scale 0.97.
  - Secondary: pill, 1 px `line` border, `ink` text, hover border and text `accent`.
  - Ghost: text only, hover `surface-raised`.
  - Confirm / Cancel: always green (`hit`, Check icon) / red (`miss`, X icon), independent of the accent. Never "Yes/OK" for cancelling.
  - Defined once in `src/components/ui/button.tsx` (`buttonVariants`); screens never style buttons themselves.
  - Sizes: sm 36 / md 44 / lg 56 px height. Touch targets ≥ 44 px.
- **Focus ring:** 2 px `accent` + 4 px `accent` at 30% glow. Always visible on keyboard focus.
- **Card / Panel:** see Elevation & Depth. Interactive cards get a border beam on hover (desktop only).
- **Guess Box** (core component): large combobox (56 px), Search icon, autofocus on round start, fuzzy results with game cover thumbnail, ↑↓ navigate, **Enter submits**, Esc clears. Locked state after submit (dim + checkmark). Shows correct/wrong state per Signature Moments.
- **Countdown Ring:** circular SVG, stroke `pulse`, last 5 s switches to `signal` and pulses; number in Chakra Petch centered.
- **Settings button:** gear icon (`Settings`) in the top-right of the header on every screen. Opens a sheet (side sheet desktop, bottom sheet mobile), not a pop-up chain. Contents: Language (English / Deutsch), Reduce motion, Sound effects (opt-in) + volume. Built to take more settings later; changes apply instantly and persist.
- **HUD Bar:** sticky top in game: round x/y, score, streak flame, volume. Glass treatment (see Elevation & Depth).
- **Score Ticker:** animated number ticker, Chakra Petch, tabular nums.
- **Player Chip:** avatar (circle, 2 px ring in rank color), name, live status (guessing / locked / correct). Used in lobby, live guesses, chat, podium — avatars are part of identity.
- **Chat:** persistent side panel on desktop (≥ 1024 px), bottom sheet with unread badge on mobile. Never hidden behind a modal. Messages with player chip, system events (joins, correct guesses) as subtle `pulse` lines.
- **Podium:** three columns, heights 100/75/60%, metallic gradient fills (gold/silver/bronze tokens), avatars on top, Unbounded rank numerals.
- **Toast:** bottom-center mobile, top-right desktop, rounded-lg, icon + text, auto-dismiss 4 s.
- **Dialog:** only for destructive or blocking decisions. No pop-up chains — prefer inline panels and sheets.
- **Data Table (contributor pages):** `surface` rows, `line` dividers, sticky header, inline status badges (Approved = `hit`, Pending = `streak`). Same tokens, no FX.
- **Badge / Rank chip:** pill, uppercase HUD label, tinted fill at 15% + text in accent.

## Do's and Don'ts

Don't:

- Square corners, Semantic UI remnants, default system font.
- Glow on everything (glow is earned by interaction or events).
- More than two neon accents in one region.
- Effects during song playback that compete with the guess box.
- Pop-up chains, modal chat, pinned absolute widgets.
- Mixed German/English copy on one screen. English is the default UI language, German via Settings.
- Any third-party character, logo or item art.
- Old and new components mixed on one screen.

## Background: Plexus Field

Signature ambient layer, After-Effects-plexus style.

- ~60 nodes desktop / ~30 mobile, links on, link color `pulse` at 15% opacity, node color `ink` at 30%, slow drift (speed 0.3).
- Subtle radial vignette from `abyss` center to `void` edges; one large blurred `volt` and `signal` color blob drifting very slowly (opacity ≤ 12%).
- **Music-reactive (Phase 1+):** link opacity and node speed pulse gently with audio amplitude, capped so it never distracts.
- During the guess phase, background dims by 30% to focus the play area.
- Reduced motion: static plexus render, no drift, no pulse.
- Performance: pause when tab hidden; static on low-power devices.

## Motion

### Tokens

| Token | Value | Use |
|---|---|---|
| `dur-instant` | 100ms | Press feedback |
| `dur-fast` | 180ms | Hover, toggles |
| `dur-base` | 280ms | Panels, page elements |
| `dur-slow` | 500ms | Screen transitions |
| `dur-epic` | 900–1400ms | Reveal, podium, victory |
| `ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Default |
| `spring-snappy` | stiffness 500, damping 30 | Buttons, chips |
| `spring-bouncy` | stiffness 300, damping 14 | Rewards, badges |

### Motion Blur & Light Trails

- Fast entrances (score fly-ins, cards sliding in) use **motion blur**: `blur(8px) → blur(0)` combined with x/scale, duration ≤ 300ms.
- Points earned fly from the guess box to the score HUD with a neon light trail.
- Screen transitions: zoom-through (scale 1 → 1.04 + blur out, new screen scale 0.96 → 1 + blur in).

### Signature Moments

| Moment | Effect |
|---|---|
| **Correct** | Guess box border flashes `hit`, `glow-lg`, score ticker counts up, +points fly to HUD, small confetti burst (hit + pulse) |
| **Speed bonus** | Extra "⚡ +X" chip in `streak` with spring-bouncy |
| **Streak (3+)** | Flame icon on HUD intensifies per step; at 5 and 10, banner sweep across screen |
| **Wrong** | Screen shake (x: 0, -8, 8, -6, 6, 0 over 400ms), **glitch** on guess box (RGB split, `miss` + `pulse` offset layers, 250ms), X icon, correct answer revealed |
| **Reveal** | Game cover/title card flips in (3D rotateY, `dur-epic`), title in `text-hero` Unbounded, song name below |
| **Podium** | Players rise in order bronze → silver → gold, gold gets confetti + shine border + mascot cheer |
| **Item hit (BR)** | Volt-colored shockwave ring + item icon pop + short shake |

### Reduced Motion (`prefers-reduced-motion: reduce`)

- No shake, no glitch, no confetti, no blur, no plexus drift.
- Replace with: instant color + icon + text state change, 150ms opacity fades.
- Every motion component checks reduced motion itself; never rely on CSS alone.
- Triggered by the OS setting **or** the in-app toggle "Reduce motion" in Settings (in-app toggle wins).

## Sound

The game already plays music. Default: **UI sounds off**, opt-in in Settings (confirmed by PO, 20.12.2026).

- Settings toggle "Sound effects" (opt-in) with its own volume slider.
- When on: short correct/wrong blips and the meme **fail sound** on wrong answers (synced with shake).
- SFX auto-duck: max −12 dB below current music volume, never longer than 1.2 s.
- Music volume control is always visible during play (HUD), not pinned in a random corner.

## Iconography & Illustration

- Lucide, 20 px default / 24 px HUD, stroke 2. Icons inherit text color; accent color only for state.
- Key icons: `Play`, `Users`, `Timer`, `Flame`, `Zap`, `Trophy`, `Crown`, `Check`, `X`, `Volume2`, `MessageCircle`, `Search`, `Music`, `Gamepad2`, `Sparkles`.
- **Mascot:** original fairy-companion. Flat vector with neon rim light, 3–5 expressions (idle float, cheer, shock, smug, sleepy). Appears in: loading, empty states, reveal reactions, victory, 404/errors. Never blocks gameplay. Placeholder silhouette until final art exists.
- **Item icons:** chunky, rounded, 2-tone neon on dark, readable at 32 px.

## Screens

- **Start:** big VMQ logo with slow shine sweep, plexus background, two hero CTAs ("Play Solo" primary, "Multiplayer" secondary), mascot idle-floating. Secondary nav minimal; remove "API" from user nav.
- **Solo Game:** HUD top; center stack: countdown ring → guess box → last-round reveal card. Mobile: everything in one column, guess box above keyboard-safe area.
- **Lobby list:** cards per lobby (name, players avatars stack, mode, status), "Create lobby" primary CTA, join via code.
- **Lobby room / Multiplayer game:** center = play area (same as solo), right = chat + live player list (desktop), mobile = tabs/sheet. No debug state visible in production.
- **Podium / Results:** full-screen moment, then scrollable leaderboard with per-round breakdown.
- **Battle Royale (Phase 3):** 2D map in neon-on-dark style (glowing paths, song pickups as pulsing music notes, items as volt orbs), mini-map + collected-songs tray, then transitions into quiz screen.
- **Contributor pages:** single merged "Add game / song" flow, stepper form, same components, no ambient FX beyond background.

## Gamification Visuals

Visual language only; mechanics live in the backlog ([docs/user-stories.md](user-stories.md)).

- **Points:** Chakra Petch, fly-in with light trail, `ink` → flash `hit`.
- **Speed bonus:** `streak` ⚡ chip.
- **Streak:** flame icon, 3 intensity levels (size + glow + flicker).
- **Match rank:** #1 crown icon gold, #2/#3 silver/bronze ring on avatar.
- **Badges:** hexagon-rounded shape, 2-tone neon, unlock = spring-bouncy pop + shine sweep.

## Accessibility

- WCAG AA contrast throughout; verify every token pair.
- Fully keyboard-operable; logical tab order; Enter submits guess; visible focus.
- Correct/wrong never conveyed by color alone (icon + text + motion).
- `aria-live="polite"` for round results and score changes; chat as `role="log"`.
- Reduced motion per Motion.
- Minimum 16 px body on mobile; touch targets ≥ 44 px.

## Phase 0 — Wow Update Checklist

Goal: one release where everyone instantly sees "the UI got a glow-up".

1. Tokens (Colors, Typography, Layout, Shapes) + self-hosted fonts.
2. Base components restyled: Button, Card, Input, Guess Box (combobox), Dialog, Toast.
3. Plexus background on all screens.
4. Start screen redesign (see Screens).
5. Solo game: HUD, countdown ring, new guess box, correct/wrong/reveal moments (see Signature Moments).
6. Reduced-motion fallbacks for all of the above.
7. Remove Semantic UI from these screens.

Everything else follows in later phases.

## Stack

Decided (PO meeting and team, 20.12.2026). Introduced step by step from Phase 1 (story F37); a library joins the codebase with the first screen that needs it.

| Purpose | Library |
|---|---|
| Components | shadcn/ui (Radix primitives), owned in repo, fully restyled |
| Styling | Tailwind CSS v4 with `@theme` tokens |
| Motion | Motion (`motion/react`) (from Signature Moments, not in Phase 1) |
| Icons | Lucide (`lucide-react`, already installed) |
| FX components | Magic UI (shine border, border beam, number ticker, particles) (from Signature Moments, not in Phase 1) |
| Plexus background | tsParticles (slim bundle, `links`) (from Signature Moments, not in Phase 1) |
| Celebrations | canvas-confetti (from Signature Moments, not in Phase 1) |
| Search guess | shadcn Command (cmdk) + fuzzy matching (e.g. `fuse.js`) |
| Fonts | Fontsource self-hosted |
| SFX (opt-in) | use-sound (Howler) |
| BR map (Phase 3) | PixiJS |

Build basis: **Vite + React 18**. Create React App 5 cannot run Tailwind v4, and Semantic UI React breaks on React 19 while old screens still use it. React 19 follows once Semantic UI is gone.

## Open Decisions

- **Borders and inputs:** `line` has 1.2–1.4:1 against surfaces. WCAG 1.4.11 needs 3:1 where a border is the only thing that identifies a control (inputs, secondary cards). Check in the audit; likely a stronger input border token.
- **IP check for mascot and items:** "Fairy companion" and "red lucky mushroom" are close to known characters and items of other publishers. Final art must be clearly distinct (own design review before release).

## Musikmotiv

Die VMQ-Wortmarke trägt eine Wellenform. Punktraster und fünf geschwungene Linien am Rand greifen die gewählte Akzentfarbe auf. Auf `/addsong` stehen die beiden Platten neben dem Formular, unter 1024 px darüber. Nur die Rillenmarkierungen und Noten bewegen sich. Die Einstellung für reduzierte Bewegung gilt auch hier.

- Die Wortmarke VMQ im Header bleibt statisch in der Textfarbe. Das Symbol daneben trägt die Akzentfarbe.
- **Themes:** Jede Akzentfarbe ist ein Theme aus drei Farben (`--color-accent`, `-2`, `-3`, je hell und dunkel). Effekte (Ribbons, Konfetti) nutzen alle drei. Geplante Stimmung: Blau Meer, Rot Kampf, Lila Cyberpunk, Grün Natur, Orange offen.

Bildquellen für die Songseite

- [Goro](https://github.com/Eder03/vmq_skins/blob/main/naur/goro.png) aus dem Skin-Repository
- [Builder Mario, SuperMarioAllStar](https://www.deviantart.com/supermarioallstar) aus dem bereitgestellten PNG

## Genshin Impact

Das optionale Nachtmotiv unter Einstellungen → Farbschema zeigt Paimon links neben dem Standardlogo. Add Game, Add Song und Multiplayer nutzen das Nachtpanorama, Solo behält die ursprüngliche Nachtansicht. Die Hintergründe liegen außerhalb des Layouts. Der Timer behält dieselben Maße wie im Standarddesign. Im Multiplayer bleiben die selbst gewählten Skins erhalten.

Die Auswahl liegt im vorhandenen Schlüssel `accent` als `genshin`. Das Nachtmotiv überschreibt die Darstellung über `html[data-accent="genshin"]`, ohne die gespeicherte Hell-Dunkel-Präferenz zu ändern. Eine andere Akzentfarbe stellt diese wieder her. Beim Vorbeifahren mit der Maus weichen Sterne kurz aus. Reduzierte Bewegung deaktiviert beide Effekte.

Die Bilder stammen aus den bereitgestellten Dateien `genshin.zip` und `nachtpanorama.zip`. Die UI orientiert sich an [Interface In Game](https://interfaceingame.com/games/genshin-impact-mobile/). Cinzel wird lokal mit SIL Open Font License ausgeliefert, siehe `public/themes/genshin/OFL.txt`. Vor einer Veröffentlichung die Nutzungsrechte der Bilder prüfen.

## Kingdom Hearts 2

Das Farbschema `kh2` nutzt auf der Startseite Twilight Town als Hintergrund und ein dunkles Befehlsmenü mit blauen Konturen, roter Auswahl und weißer Hand. Beide Spielmodi nutzen das Startseitenmotiv. Dieses Motiv stammt aus `kingdomhearts+.zip`. Das Stadtpanorama auf Add Game und Add Song sowie die Vorlage für den Auswahlhandschuh stammen aus `Reference.zip`. Das runde Profilbild oben rechts und die Menüreferenzen stammen aus `KingdomHeartsUIReference.zip`. CSS maskiert die schwarzen Ecken des Originalbilds. Vor einer Veröffentlichung die Nutzungsrechte prüfen.

Die Auswahl wird unter `accent` gespeichert. Das Theme behält die bisherige Hell-Dunkel-Präferenz für den Wechsel zurück. Die Maus hinterlässt kurz goldene Sterne und blaue Rauten. Bei reduzierter Bewegung entfällt die Spur.

## Persona 5 Royal

Das optionale Theme `persona` kombiniert schräg gesetzte Menütexte mit Schwarz-Weiß-Kontrasten, roten Auswahlflächen und einer kurzen Sternenspur. Bei reduzierter Bewegung entfällt die Spur. Die Auswahl wird unter `accent` gespeichert. Der vorherige Hell-Dunkel-Modus bleibt erhalten.

Die Maske neben dem VMQ-Schriftzug ist ein eigenes SVG. Im Hauptmenü bestimmt dieselbe Kontur die sichtbare Form und die Klickfläche. Beide Buttons sind im Ruhezustand schwarz. Hover und Tastaturfokus verwenden das kräftige Rot des Persona-Menüs. Bei Tastaturfokus wird der Rand goldfarben.

Futaba und die UI-Vorlagen stammen aus `referenz.zip`. Die Hintergrundbilder stammen aus den unten verlinkten Quellen und der bereitgestellten ZIP-Datei.

| Ansicht | Motiv |
| --- | --- |
| Startseite | [Shibuya Crossing](https://images4.alphacoders.com/139/1397546.jpg) |
| Spiel oder Song hinzufügen | [Tokio von oben](https://images.alphacoders.com/139/1397545.jpg) |
| Einzelspieler | [Morgana](https://images6.alphacoders.com/138/1383076.webp) |
| Skin- und Lobby-Auswahl | [Café Leblanc von außen, Persona 5 Royal, Megami Tensei Wiki](https://megatenwiki.com/wiki/File:P5R_Backstreets_Screenshot.png) |
| Multiplayer-Partie | Café-Innenraum aus `hintergrund.zip` (`latest.png, 3840 × 2160, mit 20 % schwarzer Überlagerung`) |
| Podium | [All-Out Attack](https://images6.alphacoders.com/121/1210759.png) |

Die Menütexte kombinieren die vorhandene Schrift Onest mit [Bangers](https://github.com/googlefonts/bangers). Bangers liegt lokal mit SIL Open Font License unter `public/themes/persona/OFL.txt`. Vor einer öffentlichen Veröffentlichung die Bildrechte klären.

## SIGNALIS

Das Farbschema `signalis` kombiniert schwarze Flächen, orange Auswahlrahmen und cyanfarbene Statusanzeigen. Die Menüführung orientiert sich an den Vorlagen in `reference.zip` und der [UI-Sprite-Übersicht](https://signalis.wiki.gg/wiki/Category:UI_Sprites). Das dreieckige Zeichen in der Kopfzeile stammt aus `referenceneu.zip` (`images.png`). CSS blendet den weißen Rand und die Mitte aus. Im Hauptmenü bleibt das reguläre VMQ-Logo erhalten.

| Ansicht | Motiv aus `reference.zip` |
| --- | --- |
| Startseite | Rotes Seitenprofil, `sss.png` |
| Einzelspieler, Skins und Lobby | Replika, `b6v9x9sdo0x91.png` |
| Formulare und Podium | Tor, `e0uduqdiyk7c1.png` |
| Kopfzeile und Einzelspielerkarte | `icon_oben rechts.webp` |

Der Multiplayerraum orientiert sich am Inventar aus `referenceneu.zip` (`thumb-1920-1351229.png`). Oben stehen die Spieler mit Skins, Punkten und Tippstatus. Der weiße Rahmen kennzeichnet den eigenen Platz. Die Pfeile scrollen die Leiste bei größeren Gruppen. Links stehen Statusbild, Runde, Punkte und Lautstärke, in der Mitte Timer, Video und Tippfeld, rechts der Chat. Auf schmalen Geräten öffnet sich der Chat als Dialog.

Im Hauptmenü ändern Maus und Tastaturfokus die angezeigte Frequenz bei beiden Spielmodi, den Einstellungen und den beiden Links zum Hinzufügen von Spielen und Songs. Die Anzeige ist rein visuell. Bei reduzierter Bewegung entfallen die laufende Bildzeile, die Animationen von Spektrum und Puls sowie die Pixelspur. Rajdhani und Share Tech Mono liegen mit ihren SIL-Open-Font-Lizenzen in `public/themes/signalis/`. Vor einer öffentlichen Veröffentlichung die Bildrechte klären.
