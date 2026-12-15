# 🕹️ Tiny Arcade

**10 tiny, instantly-playable browser games for your brain and reflexes.**
No installs or account required. Optional sign-in syncs progress and leaderboard scores.

### ▶️ Play now: **[games.vanshul.com](https://games.vanshul.com)**

[![Live](https://img.shields.io/badge/play-games.vanshul.com-4f46e5?style=for-the-badge&logo=google-chrome&logoColor=white)](https://games.vanshul.com)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![No Framework](https://img.shields.io/badge/UI-no%20framework-14161d?style=for-the-badge)

---

## 🎮 The games

| Game | What it trains |
|------|----------------|
| 🎨 **Hue Hunt** | Spot the odd colour before the timer runs out — reflex + perception |
| 🟩 **Wordle** | Unlimited 5-letter word puzzles |
| 🗺️ **Where** | Geography — flags & capitals of ~200 countries |
| 🔢 **2048** | Slide and merge tiles to reach 2048 — then keep going |
| 🔊 **Echo** | Simon-style sequence memory (strict & forgiving modes) |
| 🌈 **Chromatic** | Match a target colour with RGB sliders |
| ⚡ **Flash** | RSVP speed-reading trainer with comprehension quizzes |
| ⌨️ **Sprint** | Typing speed & accuracy (15 / 30 / 60s) |
| 🔢 **Digit Span** | Working-memory digit recall (forward & reverse) |
| 🧮 **Flashmath** | Mental-arithmetic beat-the-clock |

Word of the Day and Interval remain playable at their own URLs but are not featured on the hub.

**🎭 Mafia** — a party game for 4–12 friends on a call. The host shares a room code, everyone
joins with just a name, and the app narrates the night (or the host moderates). It keeps no
scores; rooms are deleted 12 hours after the last move.

Every game has sound, a mute toggle, refined/classic palettes, shareable result cards,
an optional cloud leaderboard (Google sign-in), and works great on mobile.

---

## ✨ Highlights

- **Zero backend to play.** Each game is a self-contained static site; scores live in `localStorage`.
- **Testable architecture.** Game rules are separated from DOM/UI, with model, interaction, database, and browser regression tests.
- **Pick and play.** A fixed game grid with a Random button for quick selection.
- **Offline revisits.** Visited content can be cached; worker updates do not force an active game to reload.
- **SEO + share cards.** Per-game Open Graph / Twitter / JSON-LD metadata and generated 1080×1080 share images.
- **Optional cloud.** Supabase-backed accounts, profiles, and per-game leaderboards with row-level security.

---

## 🧱 Tech stack

- **TypeScript + Vite** per game (no UI framework — hand-written DOM rendering)
- **Vitest + jsdom + PGlite + Playwright** for model, DOM, SQL, and browser tests
- **Supabase** (Postgres + Auth + RLS) for optional accounts, leaderboards & analytics
- **GitHub Pages** for hosting

## 🗂️ Project layout

```
arcade/
├── index.html          # Hub / landing page (links to each game's build)
├── assets/             # Hub styles, art, auth, analytics, OG images
├── shared/             # Code shared across games (audio, share, clipboard…)
├── tests/              # Vitest unit tests for every game's logic
├── supabase/           # SQL: scores, profiles, analytics (RLS)
└── <game>/             # One folder per game (Vite + TS app → dist/)
    └── src/{main,game,storage,share}.ts
```

## 🚀 Run locally

```bash
# Install root test tools
npm ci

# Play a single game with hot reload; open /template.html
cd hue-hunt && npm ci && npm run dev

# After stopping Vite, build and promote that game
npm run build
cd .. && node scripts/clean-urls.mjs hue-hunt

# Serve the committed site and run tests from the repository root
python3 -m http.server 8000 --bind 127.0.0.1
# In another terminal:
npm test
```

Use Node.js 22.12 or newer. Each of the twelve game packages has its own lockfile;
the full installation, build, browser checks, and release procedure are in the
developer guide. Edit game templates and sources, not promoted build output.

> **Full developer docs:** see [DOCUMENTATION.md](DOCUMENTATION.md) for architecture,
> conventions, the theme system, mobile support, and per-game internals.

See [FEATURES.md](FEATURES.md) for implemented versus proposed capabilities and
[SECURITY.md](SECURITY.md) for data access, safe migrations, and known limits.
The feature catalog also documents fixed game order, worker lifecycle, SEO
measurement, and their regression/release checks.
The [privacy page](privacy/index.html) includes analytics opt-out. Client-reported
scores are not anti-cheat verified; search rankings are not guaranteed.

## Product analytics

The private [stats dashboard](https://games.vanshul.com/stats/) separates legacy
page-load counts from detailed product activity. The collector in
`assets/analytics.js` uses explicit, validated events from `shared/telemetry.ts`;
never pass player input, room identifiers, tokens, roles or arbitrary error text.
New events use tab-session IDs (separate on the Mafia domain), not account IDs.
DNT, GPC, blocked storage and the per-domain opt-out disable collection.

The product dataset covers game starts/finishes, foreground time, coarse device
layout/referrals, navigation, errors, and Mafia room flow, settings and avatars.
Avatar selections mean successful changes; avatar uses mean the choice worn at
the lobby-to-game transition, once per participant. Rejoining an active game
does not create another start/use. Counts are best-effort client observations,
not trustworthy billing metrics or matched conversion cohorts. Disconnections,
opt-outs and window boundaries can make finishes differ from starts.

Apply `supabase/migrations/20261215_product_analytics.sql` after the base schema:
`node scripts/analytics-migrate.mjs --apply` validates twice in PGlite, applies it,
and verifies private access and a daily pg_cron retention job. Run without
`--apply` for local validation. Deploy this additive migration **before** the
client/dashboard. Detailed rows expire after 90 days; legacy traffic is unchanged.
Limits: 20 events/batch, 100 queued locally, two retries, 600 events/session/hour,
10,000 attempts/day globally. The dashboard exposes today's intake budget.
These limits bound storage, not anonymous-request bandwidth or deliberate spam;
evaluate observed database usage before increasing them.

`npm run build:games` also generates the dashboard's avatar-name catalog from
Mafia's actual artwork definitions. Keep avatar IDs stable and bump the cast
version in both collector/SQL contracts when replacing the artwork. Use
`npx vitest run tests/product-analytics.test.ts tests/telemetry.test.ts tests/stats.test.ts tests/mafia-dom.test.ts`
and the browser suite to validate collection, privacy and rendering.

---

## 📄 License

Personal project by [Vanshul Goyal](https://vanshul.com). Feel free to explore the code.
