# Dice Cricket on your own website

Two files do everything:

- `index.html` is the game. Live weather works on its own.
- `worker.js` is an optional helper that fetches live team and player stats. It keeps your Anthropic API key private.

## 1. Put the game online (5 minutes, free)

1. Go to https://app.netlify.com/drop and sign up (free).
2. Drag `index.html` onto the page.
3. Netlify gives you an address such as `https://dice-cricket-123.netlify.app`. That's your website.
4. Optional: in Netlify, **Site configuration → Change site name** to pick a nicer address, or **Domain management** to use your own domain.

Live weather now works for every ground. It comes from Open-Meteo, which is free and needs no account.

Without the helper, the game uses its built-in player ratings. Everything else works: matches, tournaments, form, records and the voice.

## 2. Add live team and player stats (optional, 15 minutes)

You need:

- **An Anthropic API key:** sign up at https://console.anthropic.com, add billing, then **API keys → Create key**.
- **A free Cloudflare account:** https://dash.cloudflare.com/sign-up

Steps:

1. In Cloudflare, open **Workers & Pages → Create → Create Worker**. Name it `dice-cricket-stats`, then **Deploy**.
2. Click **Edit code**, delete what's there, paste in all of `worker.js`, then **Deploy**.
3. Go to the Worker's **Settings → Variables and Secrets** and add:

   | Name | Type | Value |
   |---|---|---|
   | `ANTHROPIC_API_KEY` | Secret | your API key |
   | `ALLOWED_ORIGINS` | Text | your site address, e.g. `https://dice-cricket-123.netlify.app` (no slash at the end) |
   | `MODEL` | Text | optional: `claude-haiku-5-5` is cheaper; the default is `claude-sonnet-5-5` |
   | `DAILY_LIMIT` | Text | optional: lookups per visitor per day (default `20`) |

4. Copy the Worker's address from its overview page, e.g. `https://dice-cricket-stats.yourname.workers.dev`.
5. Open `index.html` in a text editor and search for `WEBSITE SETTINGS`. Paste the address between the quotes:

   ```js
   const SITE={statsUrl:'https://dice-cricket-stats.yourname.workers.dev'};
   ```

6. Save the file and drag it onto Netlify again: **Deploys → drag and drop**.

On the match conditions screen, tap **Change** to see the stats status. It reads "Latest stats loaded for N players" with source links.

## Cost and safety

- **Cost per lookup:** each lookup runs a few web searches ($10 per 1,000 searches on the Claude API) plus model usage. Expect roughly a few cents per match setup.
- **Caching:** the same two squads in the same format are cached for 24 hours by the helper and in each player's browser, so repeats cost nothing.
- **Your key stays private:** it never reaches the web page. The helper only accepts team and player names and writes the question itself, so nobody can use your key for anything else.
- **Only your site can use the helper:** requests from any other website are refused.
- **Limits:** `DAILY_LIMIT` caps lookups per visitor. You can also set a monthly spend limit in the Anthropic console under **Limits**.

## Testing on your own computer first

Opening `index.html` directly from your computer works for weather. For stats, add `null` to `ALLOWED_ORIGINS` while testing, for example `https://dice-cricket-123.netlify.app,null`. Remove `null` again afterwards.

## Good to know

- **Voice:** your website uses the visitor's browser voices. Pick a commentator under **Settings → Commentator voice**. Microsoft Edge and Chrome have the most natural voices.
- **Records:** records and tournament progress are saved in each visitor's own browser.
- **Updates:** if you change the game later, download the new `index.html`, paste your stats address back in, and upload it again.
