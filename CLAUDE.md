# CLAUDE.md — Dice Cricket: production build

This file is the brief for Claude Code. Read all of it before you touch any file.

---

## 0. How to work with me (non-negotiable)

1. **Work phase by phase, step by step.** Never generate the whole project at once.
2. **Each step = one file, or a small tightly related group (max ~3 files).**
3. After each step:
   - write 2–4 lines on **what the file does** and **how it connects** to the rest,
   - run the relevant check (`npm run typecheck`, `npm test`, `npm run test:parity`, etc.) and show the result,
   - then **stop and ask: "Step X.Y done — move on?"** Wait for my answer.
4. At the start of every phase, show the phase's step list and wait for a go-ahead.
5. **Never change gameplay numbers** (probabilities, ratings, weights, multipliers, formulas, squads) unless I explicitly ask. The refactor must play identically.
6. **Never put an API key in client code**, never commit `.dev.vars`, `.env*`, or anything with a secret.
7. If something in this file turns out to be wrong (an API version, a Wrangler option), say so and check the current docs — don't silently work around it.
8. Commit at the end of each step with a clear message (`feat:`, `refactor:`, `fix:`, `test:`, `chore:`). Work on a branch, not `main`.

---

## 1. What we have

Three files in `legacy/` (do not edit them — they are the reference):

| File | What it is |
|---|---|
| `legacy/index.html` | The entire game: ~2,044 lines, ~300 KB. All CSS, data and JS in one file, one `<script>` block wrapped in `{ … }` block scope. |
| `legacy/worker.js` | Optional Cloudflare Worker that asks Claude (with web search) for live player stats and returns JSON. |
| `legacy/SETUP.md` | Old deploy notes (Netlify + separate Worker + paste the Worker URL into `SITE.statsUrl`). |

### The game in one paragraph
A cricket game where a die decides each ball (1/2/3/4/6 runs, 5 = dot/extra; 4 and 6 carry a catch/bowled risk). Every face is weighted by batter vs bowler ratings, pitch, weather, day/night, boundary size, field setting, delivery type/length/line/speed, confidence/rhythm, difficulty. Modes: quick match (1/2/5/10 overs or a 5-day Test), vs AI or 2-player hot-seat, tournaments (World Cup, T20 WC, Champions Trophy, Asia Cup, WTC Final, Ashes, BGT, bilaterals, IPL, BBL, PSL, SA20, Hundred, CPL). Features: toss, pick-your-XI with "Best XI", DRS, free hits, Super Overs, follow-on, declarations, hat-tricks, milestones, over summary with Hawk-Eye pitch map + wagon wheel, Web Audio SFX + trumpet band, browser speech commentary, records and trophies in `localStorage`, live weather (Open-Meteo) and live stats (via the Worker).

### Map of `legacy/index.html` (line numbers)

| Lines | Section |
|---|---|
| 1–20 | `<head>`, Google Fonts (Teko, Inter), base CSS vars |
| 23–478 | All other CSS (several `<style>` blocks interleaved with markup) |
| 54–65 | Header / nav markup · 104 `<main id="app">` · 479–480 overlay `#ov/#md` + confetti `<canvas id="cf">` |
| 484–602 | **DATA**: `POOLS` (8 pools × teams × T20/Test/ODI XIs as packed strings `Name|RoleBat/Bowl`), `TESTN`, `COMPS`, `FMTS`, `TEST_OVERS`, `FOLLOW_ON` |
| 604–621 | Helpers: `$`, `esc`, `R`, `pick`, `ovs`, `pl`, `store`, `parseXI`, `findTeam`, `teamObj`, `badge` |
| 623–628 | State: `S`, `SET` (`dc_set`), `REC` (`dc_rec`) |
| 630–687 | Sound (`ac`, `tone`, `noise`, `SFX`), trumpet band (`TR`, `TUNE`, `fanfare`), confetti |
| 689–764 | **Engine core**: `mkMatch`, `newInn`, `startInn`, `advance` (results, super over, follow-on, Test logic), `finish` (POTM), `scoreStr`, `simToEnd` |
| 766–805 | Tournaments: round-robin, groups, standings/NRR, knockouts, `simFx` |
| 807–875 | Router (`go`, `render`, `NAVH`), home screen, die face helpers |
| 876–917 | Quick-match setup, toss |
| 919–1121 | Match screen `scrMatch`, `upd` (HUD/deck/controls), `roll`, `bowlNow`, DRS prompt, `fx`, auto-over, innings break, result, scorecard, modal `ov/closeOv`, keyboard |
| 1123–1202 | Competitions list, tournament setup, hub, records, how-to-play |
| 1204–1254 | Conditions & **odds engine** (`VEN`, `PITCH`, `WXE`, `odds`, `rateFrom`) |
| 1256–1302 | Live data: `SITE.statsUrl`, `window.claude.use('sample')`, Open-Meteo, `siteStats`, `liveStats`, `applyStats`, `lc*` cache (`dc_live`) |
| 1304–1380 | Conditions screen, player records, players screen, player card |
| 1382–1518 | Shots, fields, deliveries (`DLV`, `LENS`, `LINES`, `SPEEDS`, `SPEC`, `WRIST`), `deliver`, odds helpers, AI delivery/shot |
| 1520–1597 | Field drawing, ball animation, pitch map, wagon wheel, over summary, DRS replay |
| 1599–1652 | Milestones/celebrations, `DIFF`, smart AI (shot/delivery/bowler/field) |
| 1654–1811 | Commentary text, pronunciation, moments SVG, die animations, voice wait, result calls, energize, name highlighting |
| 1813–1903 | **`resolve` + `bowlBall`** — the per-ball engine |
| 1905–2014 | Reserves (`RES`, `LRES`), `RETD`, `squadOf`, tournament form, `bestXI`, avatar, squad picker, `preMatch` |
| 2016–2039 | Voice (`TTS` via `window.claude.use('tts')`, `speechSynthesis` fallback), boot via `window.claude.hot` |

### Known problems found in the legacy code (fix in Phase 5 unless noted)

**Claude-artifact runtime leftovers** (Phase 3)
- `window.claude.use('sample')`, `window.claude.use('tts')`, `window.claude.hot.snapshot/ready` — only exist inside Claude. Replace with a platform adapter.
- Player card "Load latest real record" calls `ask()` which needs the Claude runtime → **does nothing on a real website**. Needs a `/api/player` endpoint.

**Bugs**
- `showMoment()` targets `#mom`, but no element has `id="mom"` → the "cricket moments" cards never render. Ask me: restore (add the element to the arena) or delete the feature.
- `#whyb` ("Why these odds?") button is wired up but never rendered → only reachable via the Details drawer. Ask me: add the button or remove the handler.
- **Tournament progress is not saved.** `S.T` lives only in memory; a refresh loses it. The old SETUP.md claims it's saved. Persist `S.T` (and optionally the in-progress match) to `localStorage`.
- How-to-play copy is out of date: says "Pure dice on the home screen" (it's in Settings), mentions "Auto over / Sim innings" buttons (now a single "Skip"), etc.
- Modal: no focus trap, no `role="dialog"`/`aria-modal`, Escape only works when `#cclose` exists.
- `REC.pl` (per-player records) grows forever in `localStorage`; no quota handling beyond a silent catch.

**Dead code** (delete, after confirming with me)
- `STADIUM`, `HSTAD`, `oldShow`, `wagonSVGflat`, `FQ` (unused — `fq()` returns a flat 80 by design), the `if(0){…}` info block in `upd`, `.hero/.menu/.mcard/.stad/.honours/.coin` CSS, `|| true` no-op filter in `scrQuick`, references to `#roll`.

**Worker issues** (Phase 4)
- Rate limit uses the Cache API: per-data-centre and not atomic → easy to bypass. Use a proper rate limiter.
- No timeout on the Anthropic call; no schema validation of the model's JSON (numbers could be strings, absurd, or missing).
- Web search tool type `web_search_20260318` and default model `claude-sonnet-5-5`: **verify both against current docs at docs.claude.com before using.**
- Separate origin → needs CORS and the "paste your Worker URL into index.html" step. Same-origin hosting removes both.

**Privacy / perf**
- Google Fonts loaded from Google → self-host the two fonts.
- 300 KB of uncompressed inline everything; no caching, no offline.

---

## 2. Target

A production web app that **plays exactly like the legacy file**, but:
- modular TypeScript source, built with Vite,
- tested (unit + golden-parity + end-to-end),
- served from **one Cloudflare Worker** (static assets + `/api/*` on the same origin — no CORS, no URL pasting),
- secure (key server-side only, validated inputs/outputs, real rate limiting, CSP),
- installable/offline-capable (PWA), accessible, fast.

### Decisions (already made — don't relitigate unless I ask)
- **No UI framework.** Keep the existing HTML-string rendering. A React rewrite is out of scope.
- **Vite + TypeScript**, start with `strict: false`, tighten to `strict: true` in Phase 6.
- **Vitest** for unit/parity, **Playwright** for e2e.
- **Cloudflare Workers with static assets** + **KV** (cache) + **Rate Limiting binding** (or KV counter if the binding isn't available on my plan).
- **zod** for validating API inputs and model outputs.
- Keep existing `localStorage` keys (`dc_set`, `dc_rec`, `dc_live`) so returning players keep their records. New keys get a `dc_` prefix and a schema version.

### Target layout

```
dice-cricket/
├─ CLAUDE.md
├─ legacy/                      # untouched originals + parity harness
│  ├─ index.html
│  ├─ worker.js
│  ├─ SETUP.md
│  └─ harness.html              # copy of index.html that exposes engine fns (Phase 1)
├─ index.html                   # Vite entry: markup shell only
├─ public/
│  ├─ fonts/                    # self-hosted Teko + Inter (woff2)
│  ├─ icons/                    # PWA icons
│  └─ manifest.webmanifest
├─ src/
│  ├─ main.ts                   # boot
│  ├─ styles/                   # base.css, ui.css, match.css, squad.css, overlays.css …
│  ├─ core/
│  │  ├─ rng.ts                 # rng() wrapper; seedable for tests
│  │  ├─ dom.ts                 # $, esc, badge helpers
│  │  ├─ util.ts                # R, pick, wpick, clamp, ovs, pl, ordinal, sn
│  │  └─ storage.ts             # store + versioned keys + quota-safe writes
│  ├─ data/
│  │  ├─ pools.ts               # POOLS, TESTN, RES, LRES, RETD
│  │  ├─ comps.ts               # COMPS, FMTS (+ lastVerified date for holders)
│  │  ├─ venues.ts              # VEN, HOME, PITCH, WXE, SZ
│  │  ├─ bowling.ts             # SPIN, WRIST, EXPRESS, SPEC, POWER
│  │  └─ text.ts                # CM, CH4/CH6, MOM, CALLV, LEADV, FLV, PRON, POS …
│  ├─ engine/
│  │  ├─ types.ts               # Player, Team, Match, Innings, Ball, Outcome …
│  │  ├─ teams.ts               # parseXI, findTeam, teamObj, squadOf, setCap
│  │  ├─ match.ts               # mkMatch, newInn, startInn, advance, decideFO, finish, scoreStr, totals
│  │  ├─ odds.ts                # odds, faceW, outP, shotOdds, statFace, rateFrom
│  │  ├─ deliveries.ts          # DLV/LENS/LINES/SPEEDS/FAIL, deliver, execP, ballEff, ballOdds, selOdds
│  │  ├─ fields.ts              # FIELDS, inPP, fieldOK, curField, fhLock
│  │  ├─ resolve.ts             # resolve, bowlBall, autoBall, simToEnd
│  │  ├─ ai.ts                  # aiBowler*, aiDelivery*, aiShot*, aiField*, smart*, DIFF, DF, brainOf
│  │  ├─ selection.ts           # bestXI, valOf, fitOf, aiBest
│  │  ├─ form.ts                # recForm, formOf, formFor
│  │  ├─ tournament.ts          # rr, newTour, standings, nrr, recordFx, progress, addKO, simFx, fxMatch
│  │  ├─ milestones.ts
│  │  └─ records.ts             # REC, afterMatch, recPlayers
│  ├─ commentary/               # buildUp, resultCall, energize, liveLine, intro, bndText, bowledText, hl*
│  ├─ audio/                    # sfx.ts, band.ts, voice.ts (speechSynthesis)
│  ├─ services/                 # api.ts, weather.ts, stats.ts, player.ts, cache.ts
│  └─ ui/
│     ├─ router.ts              # go, render, back stack
│     ├─ overlay.ts             # ov/closeOv with focus trap
│     ├─ confetti.ts
│     ├─ die.ts                 # DIE, faceT, rollDie, dieTumble, labelFace
│     ├─ field-svg.ts           # drawField, animBall, animHit, drawTrack
│     ├─ tracking.ts            # pitchMapSVG, wagonSVG, overSummary, drsReplay
│     ├─ moments.ts             # momentSVG, showMoment (if kept)
│     └─ screens/
│        ├─ home.ts  quick.ts  toss.ts  conditions.ts  squad.ts
│        ├─ match.ts            # scrMatch, upd, roll, bowlNow, drsPrompt, fx, innBreak, showResult, showCard
│        ├─ comps.ts  tsetup.ts  hub.ts  records.ts  players.ts  how.ts
├─ worker/
│  ├─ index.ts                  # routes: /api/stats, /api/player, /api/health; else → assets
│  ├─ anthropic.ts              # askClaude with web search, pause_turn loop, timeout
│  ├─ prompts.ts                # server-written prompts (never accept prompts from client)
│  ├─ schemas.ts                # zod: request + model-output schemas
│  └─ limits.ts                 # rate limiting + KV cache helpers
├─ tests/
│  ├─ unit/                     # engine tests
│  ├─ parity/                   # golden comparison vs legacy
│  ├─ worker/                   # worker tests with mocked Anthropic
│  └─ e2e/                      # Playwright
├─ docs/DEPLOY.md               # replaces legacy/SETUP.md
├─ wrangler.jsonc
├─ vite.config.ts  tsconfig.json  vitest.config.ts  playwright.config.ts
├─ .github/workflows/ci.yml
└─ package.json
```

### Scripts (package.json)

```
dev            vite                         # front-end only
dev:full       vite build --watch & wrangler dev   # app + API on one origin
build          tsc --noEmit && vite build
preview        wrangler dev
typecheck      tsc --noEmit
lint           eslint .
format         prettier --write .
test           vitest run
test:parity    vitest run tests/parity
test:e2e       playwright test
deploy         npm run build && wrangler deploy
deploy:staging npm run build && wrangler deploy --env staging
```

---

## 3. The phases

Each phase lists its steps. **One step at a time, then ask.**

### Phase 0 — Project setup
- 0.1 `git init`, `.gitignore` (node_modules, dist, .wrangler, .dev.vars, .env*, playwright-report, test-results), `.editorconfig`, `.nvmrc` (Node 20 LTS or newer).
- 0.2 Move the three originals into `legacy/` unchanged. Commit.
- 0.3 `package.json` with the scripts above; install vite, typescript, vitest, jsdom, @playwright/test, eslint, prettier, zod, wrangler, @cloudflare/workers-types.
- 0.4 `tsconfig.json` (`strict: false` for now, `target: ES2022`, `moduleResolution: bundler`), `vite.config.ts`, `vitest.config.ts`.
- 0.5 ESLint + Prettier config. Make sure `npm run typecheck`, `npm run lint`, `npm test` all run (even with zero tests).

**Done when:** a clean `npm ci && npm run build` succeeds on an empty Vite app.

### Phase 1 — Parity harness (the safety net)
Goal: prove the refactor plays identically.
- 1.1 `src/core/rng.ts`: `rng()` that calls `Math.random` by default; `seed(n)` switches to a deterministic PRNG (mulberry32). Export `setRng` for tests.
- 1.2 `legacy/harness.html`: a copy of `legacy/index.html` with **two** additions only: (a) at the very top of the script, replace `Math.random` with a seeded mulberry32 read from `?seed=`; (b) just before the closing `}` of the block, `window.__DC = { POOLS, COMPS, mkMatch, teamObj, startInn, simToEnd, randCond, aiBest, newTour, simFx, nextFx, scoreStr }`.
- 1.3 `tests/parity/record-legacy.ts` (Playwright script): for a fixed list of scenarios (e.g. 40 matches: every format × several pools × all 4 difficulties, plus 3 full tournaments), load the harness with a seed, run all-AI simulated matches, and save a compact JSON per scenario (inns runs/wk/balls, each batter r/b/how, each bowler b/r/w, result text, POTM) into `tests/parity/golden/`.
- 1.4 `tests/parity/parity.test.ts`: runs the same scenarios against the new engine (once it exists) with the same seed and deep-compares with the goldens.

**Important:** parity only holds if random numbers are drawn **in exactly the same order**. When you extract code, replace `Math.random()` with `rng()` one-for-one and don't reorder, merge or skip calls. If a later phase intentionally changes behaviour, tell me, then regenerate goldens in a separate commit.

**Done when:** goldens exist and are committed.

### Phase 2 — Split the monolith (behaviour-preserving)
Mechanical extraction, in this order. Copy code, don't rewrite it. Rename only where noted. Add types lightly (`any` is OK in this phase).
- 2.1 `src/styles/*.css` — move all `<style>` blocks in their original order (order matters for the cascade). New `index.html` contains only the header/nav, `<main id="app">`, `#ov/#md`, `canvas#cf`.
- 2.2 `src/core/dom.ts`, `src/core/util.ts`, `src/core/storage.ts`.
- 2.3 `src/data/*` — all constant tables. Keep the packed squad strings as they are (they're readable and easy to edit).
- 2.4 `src/engine/types.ts` + `teams.ts`.
- 2.5 `engine/odds.ts`, `fields.ts`, `deliveries.ts`.
- 2.6 `engine/ai.ts`, `selection.ts`, `form.ts`.
- 2.7 `commentary/*` (the engine calls `energize`, `bndText`, `bowledText` inside `resolve`, so these come before resolve).
- 2.8 `engine/resolve.ts`, `match.ts`, `milestones.ts`, `records.ts`.
- 2.9 `engine/tournament.ts`.
  → **Run `npm run test:parity` now. It must pass before any UI work.**
- 2.10 `audio/*`, `ui/confetti.ts`, `ui/overlay.ts`, `ui/die.ts`.
- 2.11 `ui/field-svg.ts`, `ui/tracking.ts`, `ui/moments.ts`.
- 2.12 `ui/router.ts` + screens, one or two per step: home → quick → toss → conditions → squad → match (match is big: may take 2–3 steps) → comps/tsetup/hub → records/players/how.
- 2.13 `src/main.ts` boot. Remove all `window.claude.*` usage here (plain `render()` on load).

Shared mutable state (`S`, `SET`, `REC`, `busy`, `spinN`, `autoTask`, `celQ` …) goes into `src/state.ts` as exported objects that modules mutate — **not** re-architected yet.

**Done when:** parity passes, and a manual click-through of every screen in `npm run dev` looks and plays like the legacy file (side-by-side check). Show me screenshots.

### Phase 3 — Platform layer (no Claude runtime)
- 3.1 `services/api.ts`: `apiPost(path, body, signal)` with base URL `import.meta.env.VITE_API_BASE ?? ''` (same origin by default), timeout, typed errors (`rate_limited`, `unavailable`, `bad`).
- 3.2 `services/weather.ts`: Open-Meteo path from legacy `omWeather` (stays client-side — free, no key). Keep the 1-hour cache.
- 3.3 `services/stats.ts` → `POST /api/stats`; `services/player.ts` → `POST /api/player`. Keep the 24 h / 72 h client caches (`dc_live`).
- 3.4 `services/health.ts`: `GET /api/health` once at boot to decide whether live stats are available (replaces `canStats()` / `SITE.statsUrl`). If unavailable, the UI keeps the existing "using built-in ratings" message, worded for a website.
- 3.5 `audio/voice.ts`: speechSynthesis only (delete the `TTS` path). Keep the voice picker in Settings.

**Done when:** no reference to `window.claude` or `SITE.statsUrl` remains (`grep` proves it), and the game works fully with the API down.

### Phase 4 — Backend Worker
- 4.1 `worker/schemas.ts`: zod schemas.
  - Requests: `StatsReq {format: enum, teamA, teamB, playersA[], playersB[]}`, `PlayerReq {name, team}`. Same sanitising as legacy (`\p{L}\p{N} .,'’()&-`, max 40 chars, max 30 players).
  - Model outputs: players with numbers coerced and range-checked (avg 0–200, sr 0–400, econ 0–36, wkts/inns/runs ≥ 0), unknown → `null`; sources must be `https://` URLs.
- 4.2 `worker/prompts.ts`: the two prompts, written server-side from validated fields only. Copy the stats prompt from legacy; the player prompt from `playerCard()` in legacy.
- 4.3 `worker/anthropic.ts`: `askClaude(env, prompt)` — Messages API, web search tool, `pause_turn` continuation (max 3), `AbortSignal.timeout(60_000)`, collect citation URLs, extract JSON. **Check current model IDs and the current web search tool type on docs.claude.com before writing this; tell me what you found.**
- 4.4 `worker/limits.ts`: KV cache (stats 24 h, player 72 h, key = sha256 of normalised request) + per-IP daily limit via the Rate Limiting binding (fallback: KV counter with TTL). Also a global daily cap env var `GLOBAL_DAILY_LIMIT` as a spend guard.
- 4.5 `worker/index.ts`: routes `/api/health` (GET, reports `{stats: boolean}` = key present), `/api/stats`, `/api/player` (POST only, JSON only, body ≤ 16 KB); everything else falls through to static assets. Security headers on every response (see Phase 6). CORS **only** if `env.DEV_ORIGINS` is set.
- 4.6 `wrangler.jsonc`: `main: worker/index.ts`, `assets: { directory: "./dist" }` (no SPA fallback — the game has no URL routes; if you do enable it, use `run_worker_first: ["/api/*"]`), KV binding `CACHE`, rate-limit binding `RL`, vars `MODEL`, `DAILY_LIMIT`, `GLOBAL_DAILY_LIMIT`; `env.staging` block. Secret `ANTHROPIC_API_KEY` via `wrangler secret put` (local: `.dev.vars`, git-ignored). **Verify option names against current Wrangler docs.**
- 4.7 `tests/worker/*`: Vitest with the Workers pool (or Miniflare); mock `fetch` to Anthropic; test validation rejects, cache hit costs nothing, limit returns 429, malformed model JSON → 502, timeout → 504.

**Done when:** `npm run dev:full` → conditions screen shows "Latest stats loaded for N players" with source links, and the player card loads a real record.

### Phase 5 — Bug fixes & cleanup
One fix per step; for each, say what changed and whether it affects parity (most won't — UI only).
- 5.1 Moments (`#mom`): restore or remove — **ask me first**.
- 5.2 "Why these odds?" button: add or remove — **ask me first**.
- 5.3 Persist tournaments: save `S.T` to `dc_tour` (versioned) after every fixture; resume on load; clear on Quit/New. Optionally persist the in-progress match to `dc_match` and offer "Resume match" on Home.
- 5.4 Overlay a11y: `role="dialog"`, `aria-modal`, labelled by the `h2`, focus trap, Escape closes (except mid-DRS), restore focus on close.
- 5.5 `REC.pl`: cap at the 500 most recently played players; wrap all writes in a quota-safe helper that drops `dc_live` first if full.
- 5.6 Delete dead code listed in §1 (confirm list with me first).
- 5.7 Update How-to-play copy to match the current UI.
- 5.8 Move "holders" into data with a `lastVerified` date shown on the Records page.

### Phase 6 — Production hardening
- 6.1 `strict: true` in tsconfig; fix types module by module (engine first). No behaviour change — parity must still pass.
- 6.2 Self-host Teko 500/600/700 + Inter 400/500/700/800 as woff2 in `public/fonts`, `font-display: swap`, preload the two most used.
- 6.3 Security headers from the Worker: strict CSP (`default-src 'self'; connect-src 'self' https://geocoding-api.open-meteo.com https://api.open-meteo.com; img-src 'self' data:; style-src 'self' 'unsafe-inline'` — inline `style=""` attributes are used heavily; `script-src 'self'`), `Referrer-Policy`, `X-Content-Type-Options`, `Permissions-Policy`, HSTS. Source links in the UI keep `rel="noopener"`.
- 6.4 PWA: manifest, icons (192/512/maskable — design a simple die/ball icon, no third-party IP), service worker (vite-plugin-pwa or hand-written) caching the app shell; never cache `/api/*`.
- 6.5 SEO/meta: title, description (reuse the `claude:search` text, then remove that meta tag), Open Graph/Twitter card image, `theme-color`, `robots.txt`.
- 6.6 Global error handling: `window.onerror` / `unhandledrejection` → small toast, never a blank screen. Guard every `localStorage` read against corrupt JSON.
- 6.7 Performance: code-split rarely used screens (players, records, how, tracking SVGs) with dynamic `import()`; check bundle size (`vite build --report`); target Lighthouse ≥ 90 on Performance, Accessibility, Best Practices, SEO (mobile).

### Phase 7 — Tests & CI
- 7.1 Unit tests (`tests/unit`): `advance()` outcomes (win by runs/wickets, tie → Super Over → repeated ties → bowl-out, Test innings win, follow-on enforced/declined, draw on time, tied Test), `odds()` sums to 1 and stays within clamps, `outP` bounds, bowling-overs cap (`maxOvers`), no bowler bowls consecutive overs, powerplay field rule, bouncer no-ball rule, free-hit only run-out, DRS review counts, `parseXI` roles/defaults, NRR, knockout bracket sizes, `bestXI` always has a keeper and ≥5 bowling options.
- 7.2 Statistical sanity test: simulate 2,000 seeded T20-length all-AI innings; assert average score/wickets stay inside today's bands (record the bands from legacy first). This catches accidental balance changes.
- 7.3 E2E (Playwright, mobile + desktop viewports): Home → Quick match 1-over vs AI → toss → pick XI (Best XI) → play to result with the keyboard (A/D/L/Space) → Rematch. Tournament: start IPL → "Simulate to my match" → play → refresh → progress still there. Records page shows the match. API mocked with `page.route`.
- 7.4 `.github/workflows/ci.yml`: on PR — install, lint, typecheck, unit + parity + worker tests, build, e2e (Chromium). On push to `main` — same, then `wrangler deploy --env staging` using repo secrets `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`. Production deploy is manual (`workflow_dispatch`).

### Phase 8 — Deploy
- 8.1 `docs/DEPLOY.md`: plain-English steps (Cloudflare account, `wrangler login`, create KV namespace, set secret, deploy staging, deploy prod, custom domain, rollback with `wrangler rollback`). Replaces `legacy/SETUP.md`.
- 8.2 Staging deploy + smoke test checklist (every screen, live weather, live stats, player card, voice, offline reload).
- 8.3 Production deploy + custom domain.
- 8.4 Cost guard: remind me to set a monthly spend limit in the Anthropic Console; confirm `DAILY_LIMIT` and `GLOBAL_DAILY_LIMIT` values with me.

### Phase 9 — Optional, ask before starting
- Privacy-friendly analytics (Cloudflare Web Analytics, no cookies).
- `scripts/check-squads.ts`: lists every player in `data/pools.ts` so I can review squads each season.
- Share a result card as an image.
- Online 2-player (Durable Objects) — big; separate plan.

---

## 4. Guardrails while coding
- Escape every piece of dynamic text inserted into HTML with `esc()` — the legacy code does this consistently; keep it that way, especially for anything from the API.
- Only render links whose URL starts with `https://` (keep `safeUrl`).
- The client never sends a prompt — only team/player names and a format enum. The Worker writes the prompt.
- Head-to-head records stay **informational only** (they must never change a ball — this is a stated fairness rule in How-to-play).
- "Fair play" rules in How-to-play are product promises: same formula for every team, `fq()` = 80 for all, true 50/50 toss, no hidden AI bonus. Don't break them.
- Respect `prefers-reduced-motion` everywhere (legacy already does — keep `RM()` checks).
- Keep keyboard controls: Space, D, A, L, Escape.
- Don't add dependencies without saying why. Runtime deps should stay at roughly zero on the client (zod is server-side only).

## 5. Definition of done (whole project)
- [ ] `npm ci && npm run build` clean; no TS errors with `strict: true`; lint clean.
- [ ] Parity suite passes against legacy goldens (or goldens were knowingly regenerated with my OK).
- [ ] Unit, worker and e2e tests pass in CI.
- [ ] No `window.claude`, no API key, no `SITE.statsUrl` in client code.
- [ ] Live stats + player records work on staging; game works fully with the API off.
- [ ] Tournaments survive a refresh; records and settings carried over from legacy keys.
- [ ] Lighthouse mobile ≥ 90 ×4; works offline after first load; installable.
- [ ] `docs/DEPLOY.md` lets a non-developer redeploy.
