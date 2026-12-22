# Deploying Dice Cricket (Vercel + dicecricketplay.com)

The game is a static site: Vercel builds it from GitHub and serves it. There is no
server and no API key. Live player stats are switched off, and the game uses its
built-in ratings. Live weather still works, because it comes straight from
Open-Meteo in the browser.

How it works once set up:

- Every push to `main` builds and goes live on **dicecricketplay.com**.
- Every pull request gets its own preview link.
- GitHub Actions (`.github/workflows/ci.yml`) runs all the tests. It does not deploy.

## One-time setup

### 1. Import the project into Vercel

1. Sign in at <https://vercel.com> with your GitHub account.
2. Click **Add New… → Project** and pick the `dice-cricket` repository.
3. Leave the settings as they are. `vercel.json` already sets them: framework Vite,
   install `npm ci`, build `npm run build`, output `dist`.
4. Click **Deploy**. After a minute you get a `…vercel.app` link. Open it and play a
   match to check everything works.

### 2. Connect the domain

1. In Vercel, open the project → **Settings → Domains** → add `dicecricketplay.com`.
   Also add `www.dicecricketplay.com` and set it to redirect to `dicecricketplay.com`.
2. Vercel shows the DNS records to create. Add them at the company where you bought
   the domain. Usually that's:
   - `A` record for `@` → the IP address Vercel shows
   - `CNAME` record for `www` → the value Vercel shows
3. Wait until Vercel shows **Valid Configuration** for both domains. This takes
   minutes, or up to a few hours. Vercel issues the HTTPS certificate automatically.

### 3. Check the live site

- Every screen opens: Home, Quick match, Tournaments, Players, Records, How to play.
- A quick match plays to a result. Rematch works.
- Start a tournament, refresh the page, and check it's still there.
- Match conditions show live weather (or "Couldn't get live weather", which is fine).
- Player data says "Using built-in ratings. Live player stats aren't available right now."
  That's expected without an API key.
- On a phone, use "Add to Home screen". Then turn on airplane mode and reopen the
  game: it should still load.

## Everyday use

- **Update the game:** merge to `main`. Vercel deploys it automatically.
- **Undo a bad deploy:** Vercel → project → **Deployments** → pick the last good one
  → **⋯ → Promote to Production** (rolls back instantly).

## Later (optional): live player stats

Live stats need a small server that keeps an Anthropic API key secret. That code is
in `worker/` (a Cloudflare Worker) and is not used on Vercel. Turning it on is a
separate piece of work. Without it, the game is complete and plays the same.
