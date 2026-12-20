---
register: product
platform: web
---

# VMQ — Product Context

<!-- impeccable:product-schema 1 -->

Source: PO meeting, 20.12.2026. Visual rules: [DESIGN.md](DESIGN.md). Technical rules: [AGENTS.md](../AGENTS.md).

## Product Purpose

VMQ (vmq.vercel.app) is a video game music quiz. A song snippet plays, players guess which game it comes from. Solo or against friends in live lobbies. The song library is community-maintained (~460 games, ~1,400 songs).

VMQ 2.0 is a full redesign, not a polish. The old UI is reference material and anti-reference only. Ambition: "AMQ (animemusicquiz.com), but better" — for video game music, with more fun, more juice, more chaos.

## Platform

web — React SPA, mobile-first, desktop equally polished. Fully keyboard-operable.

## Users

**Primary: friend groups playing together.** Everyone plays on their own device — sitting in the same room or hanging out in a Discord call. Sessions are social, loud, competitive and full of inside jokes.

- They know games, they don't know (or care about) the tech.
- They want to jump in fast: guest + name + avatar, no account.
- They play in bursts of 10–30 minutes, often late in the evening.
- Secondary: contributors who add games and songs to the library.

## Core Experience

1. A song plays → the music is the star.
2. Players type into a fuzzy search box (combobox, not a 460-item dropdown) → Enter submits.
3. Reveal moment: right/wrong is unmistakable and satisfying.
4. Points, speed bonus, streaks, leaderboard → "one more round".

### Modes (release order)

1. **Solo** — countdown (20 s), search-guess, score, accuracy, reveal.
2. **Live Lobby** — create/join room, avatar + name, chat, live guesses, podium.
3. **Playlists / Categories** — by game, console, decade, custom lists.
4. **Battle Royale** — 2D top-down stylized map. Players roam, collect songs (and items); collected songs form the round's pool; then quiz; then leaderboard. **No elimination.**

### Items (Battle Royale, later lobby modifiers)

Effects apply to **match points only** (no persistent progression).

- **Power-ups** — e.g. 50/50, extra time, hint.
- **Sabotage** — e.g. distort a rival's audio, blur their search box.
- **Map items** — speed boost, reveal nearby songs, teleport.
- **Meme items** — cosmetic or silly, with personality. Named set so far: a red "lucky mushroom" (own design), a pouch item (score boost), a döner item, an item called **"Dönekäs"**, a vape item (score debuff).
- All item art and names are original. No third-party IP (no Nintendo, no HoYoverse).

### Progression

None persistent in 2.0. Guest play, avatar selection per session. Gamification is visual (points, streaks, ranks per match, badges as celebration moments). XP, levels and achievements are separate backlog items.

## Brand

- Name and logo **VMQ** stay.
- **Mascot:** an original floating fairy-companion character (small, cheeky, expressive — think "game guide sidekick" energy). Appears in loading, empty states, reveal reactions, victory, errors. Must be own IP.
- Heritage to keep: near-black backgrounds, ivory text, VMQ red (`#ee4d40`, evolved into neon), gold/silver/bronze podium.
- No custom typeface existed; 2.0 introduces one (see DESIGN.md).

## Tone

- **Three words:** electric, playful, competitive.
- Feels like a game, not a web form. Arcade energy, modern execution.
- Copy is short, cheeky, friend-to-friend. Never corporate, never cringe-hype.
- One language per screen, no German/English mix. UI language: **English first** (shorter strings, broader community), German switchable in Settings. Confirmed by PO, 20.12.2026.

## Anti-References

- Admin panels / Semantic UI defaults / Bootstrap look.
- Generic SaaS dashboards, "AI landing page" gradients, glassmorphism everywhere.
- Kahoot-style childish primary colors.
- Casino / gacha aesthetics (flashing reward spam, dark patterns).
- Visual noise that competes with the music or makes text hard to read.
- Pop-up chains, hidden chat, debug info in the UI.

## Product Principles

1. **Music first.** Nothing visual or audible may drown out the song.
2. **Instant wow, then depth.** Phase 0 ships a visible facelift fast (rounded neon buttons, new type, animated background). Deeper redesign follows screen by screen.
3. **Feedback is everything.** Every guess gets a clear, fun reaction. The reveal is a moment, not a table row.
4. **Fast to play.** From link to first song in under 15 seconds.
5. **Juicy but clean.** Big effects at events, calm UI in between. Readability (WCAG AA) is never sacrificed.
6. **Respect reduced motion.** Every effect has a calm fallback.
7. **One system.** All screens — including contributor/admin pages — use the same design system; admin pages are calmer, not different.
8. **Simple, scalable, shippable.** Prefer proven libraries over custom engines; no high-tech megaproject.

## Accessibility & Inclusion

- WCAG AA contrast, fully keyboard-operable (Enter submits a guess), visible focus.
- Mobile-first, touch targets ≥ 44 px.
- Every effect has a `prefers-reduced-motion` fallback; right/wrong is never shown by color alone.

## Roadmap (design perspective)

- **Phase 0 — Wow Update:** tokens, fonts, plexus background, new buttons/cards/inputs, Start + Solo screen restyled, new search-guess box, reveal animation.
- **Phase 1 — Lobby:** lobby list, room, prominent chat, live guesses, podium.
- **Phase 2 — Playlists + contributor pages.**
- **Phase 3 — Battle Royale:** map, items, mascot moments.
- **Later:** light/party theme, persistent XP/levels/achievements.

## Open Decisions

- UI sounds: confirmed opt-in, off by default (PO, 20.12.2026).
- UI language: confirmed English first, German via Settings.
- Contributor pages: same playful system but calm density (proposed).
- Framework and component libraries: decided, see DESIGN.md, Stack (Vite + React 18 from Phase 1).
- New modes and items (Playlists, Battle Royale, items) are backlog stories F22–F24 (Phases 5 and 6) in [user-stories.md](user-stories.md), not commitments.
- Mascot and items must be clearly original: the fairy companion and the red mushroom need a design review against existing game IP.
