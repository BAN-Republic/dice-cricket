/**
 * Side-by-side check: legacy/index.html vs the Vite dev build (written in Phase 2).
 * Phases 3+ intentionally change some screens (live data, bug fixes); update the
 * expectations here when they do.
 *
 *   npm run smoke:legacy [-- --shots dir [--fonts]]
 *
 * Both pages get the same seeded Math.random before any script runs, reduced motion,
 * and no network. A list of UI actions is replayed on both; after each action the
 * #app and #md (overlay) HTML must be identical and there must be no page errors.
 */
import { chromium, type Page } from '@playwright/test';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const PORT = 5179;
// --fonts lets Google Fonts load (nicer screenshots); everything else stays blocked
const FONTS = process.argv.includes('--fonts');
const shots = process.argv.includes('--shots')
  ? process.argv[process.argv.indexOf('--shots') + 1]
  : null;
if (shots) mkdirSync(shots, { recursive: true });

const SEED = `(()=>{function mb(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}let r=mb(99);Math.random=()=>r();window.__reseed=n=>{r=mb(n)};})();`;

type Step = { name: string; run: (p: Page) => Promise<unknown> };
const click = (sel: string) => async (p: Page) => {
  await p.click(sel);
  await p.waitForTimeout(150);
};
export const STEPS: Step[] = [
  { name: 'home', run: async () => {} },
  { name: 'settings', run: click('#setb') },
  { name: 'settings-done', run: click('#setok') },
  { name: 'quick', run: click('[data-go="quick"]') },
  { name: 'comps', run: click('[data-go="comps"]') },
  { name: 'players', run: click('[data-go="players"]') },
  { name: 'records', run: click('[data-go="records"]') },
  { name: 'how', run: click('[data-go="how"]') },
  { name: 'home-again', run: click('[data-go="home"]') },
];

const server = spawn('npx', ['vite', '--port', String(PORT), '--strictPort'], {
  stdio: 'pipe',
  detached: true,
});
const stop = () => {
  try {
    process.kill(-server.pid!);
  } catch {
    /* already gone */
  }
};
process.on('exit', stop);
process.on('SIGINT', () => process.exit(130));
process.on('SIGTERM', () => process.exit(143));
await new Promise<void>((ok, bad) => {
  const t = setTimeout(() => bad(new Error('vite did not start')), 30000);
  server.stdout.on('data', (d) => {
    if (String(d).includes('Local:')) {
      clearTimeout(t);
      ok();
    }
  });
});

const browser = await chromium.launch();
async function open(url: string, block: RegExp) {
  const ctx = await browser.newContext({
    reducedMotion: 'reduce',
    viewport: { width: 1280, height: 900 },
  });
  await ctx.addInitScript(SEED);
  await ctx.route(block, (r) =>
    FONTS && /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(r.request().url())
      ? r.continue()
      : r.abort(),
  );
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/ERR_FAILED|Failed to load resource/.test(m.text()))
      errors.push('console: ' + m.text());
  });
  await page.goto(url);
  await page.waitForTimeout(300);
  return { page, errors };
}
const legacy = await open(pathToFileURL(resolve('legacy/index.html')).href, /^https?:/);
const fresh = await open(`http://localhost:${PORT}/`, /^https:/);

// The home dice row (.drow) is timer-driven decoration: its state depends on how many
// interval ticks have fired, so it is blanked out before comparing.
const snap = (p: Page) =>
  p.evaluate(() => {
    const app = document.querySelector('#app')!.cloneNode(true) as HTMLElement;
    app.querySelectorAll('.drow').forEach((d) => (d.innerHTML = '[animated]'));
    return (
      app.innerHTML +
      '\n#md:' +
      (document.querySelector('#ov')?.className ?? '') +
      // 5.4 gives the modal's heading id="mdh" (for aria-labelledby); ignore that id here.
      (document.querySelector('#md')?.innerHTML ?? '').replace(/ id="mdh"/g, '')
    );
  });
/**
 * Intentional differences from legacy, applied to the legacy snapshot before comparing
 * (legacy text → new text). Add an entry in the same commit as the change.
 */
const WHYB = '<button class="lnk whyb" id="whyb">Why these odds?</button>';
const KNOWN_CHANGES: [string | RegExp, string][] = [
  // 3.4: website wording for "no live stats" (legacy pointed at SETUP.md)
  [
    'Using built-in ratings. To get live player stats on your own website, set up the stats helper (SETUP.md).',
    "Using built-in ratings. Live player stats aren't available right now.",
  ],
  // 5.7: How-to-play copy brought up to date with the current UI
  [
    'the weather and the head-to-head record. The odds bar under the batters shows the chances for the next ball. Turn on <b>Pure dice</b> on the home screen for plain 1-in-6 rolls.',
    'and the weather. The shot buttons (and the BOWL panel when you bowl) show the chances for the next ball; <b>Why these odds?</b> breaks them down. Head-to-head records are shown for interest only. Turn on <b>Pure luck</b> in <b>Settings</b> for plain 1-in-6 rolls.',
  ],
  [
    'pick your XI from the full squad and set the batting order.',
    'pick your XI from the full squad (or tap <b>Best XI</b>) and set the batting order by tapping two numbered slots to swap them.',
  ],
  ['(Auto over and Sim innings keep it quick)', '(<b>Skip</b> keeps it quick)'],
  [
    '<li><b>Space</b> rolls. <b>Auto over</b> plays out the over; <b>Sim innings</b> finishes the innings instantly.</li>',
    '<li><b>Keys</b>: <b>Space</b> bowls when you bowl and plays an Attacking shot when you bat; <b>D</b>, <b>A</b> and <b>L</b> pick Defensive, Attacking or Lofted; <b>Escape</b> closes a window. <b>Skip</b> lets the computer play the over for you or simulate the rest of the innings.</li>',
  ],
  [
    "Live weather, stats and player records are looked up with Claude's web search and can be imperfect.",
    "Live weather comes from Open-Meteo. Live stats and player records, when this site has them switched on, are looked up with Claude's web search and can be imperfect; without them the built-in ratings are used.",
  ],
  // 5.8: Records shows when the real-world holders were last checked
  [
    '<h2 class="sec">Real-world holders</h2><div class="rec">',
    '<h2 class="sec">Real-world holders</h2><p class="muted" style="margin-top:-4px">Last checked: December 2026</p><div class="rec">',
  ],
  // 5.2: "Why these odds?" link under the shot buttons and beside the bowling odds
  [/(<div class="shots">(?:(?!<\/div>).)*<\/div>)/g, `$1${WHYB}`],
  [/(boundary <b>\d+%<\/b><\/span>)(<\/div><\/div>)/g, `$1${WHYB}$2`],
];
const known = (html: string) =>
  KNOWN_CHANGES.reduce(
    (h, [a, b]) => (typeof a === 'string' ? h.split(a).join(b) : h.replace(a, b)),
    html,
  );

let bad = 0;
for (const s of STEPS) {
  await s.run(legacy.page);
  await s.run(fresh.page);
  const [a, b] = [known(await snap(legacy.page)), await snap(fresh.page)];
  const same = a === b;
  if (!same) {
    bad++;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    console.log(
      `✗ ${s.name}: DOM differs at char ${i}\n   legacy: …${a.slice(Math.max(0, i - 60), i + 80)}\n   new:    …${b.slice(Math.max(0, i - 60), i + 80)}`,
    );
  } else console.log(`✓ ${s.name.padEnd(12)} identical DOM (${a.length} chars)`);
  if (shots) {
    await legacy.page.screenshot({ path: `${shots}/${s.name}-legacy.png` });
    await fresh.page.screenshot({ path: `${shots}/${s.name}-new.png` });
  }
}
// ---- play a full quick match on both pages with an autopilot ----
const PILOT = [
  '#cgo',
  '#sqok:not([disabled])',
  '#md [data-c]',
  '#md [data-b="bat"]',
  '#tgo',
  '#drsw',
  '#fy',
  '#nx',
  '#cbrk',
  '#cres',
  '#sk2',
  '#skip',
];
async function pilot(p: Page) {
  for (const sel of PILOT) {
    const el = p.locator(sel).first();
    if ((await el.count()) && (await el.isVisible()) && (await el.isEnabled())) {
      await el.click();
      await p.waitForTimeout(2200);
      return sel;
    }
  }
  return null;
}
async function both(name: string, fn: (p: Page) => Promise<unknown>) {
  const [ra, rb] = await Promise.all([fn(legacy.page), fn(fresh.page)]);
  const [a, b] = [known(await snap(legacy.page)), await snap(fresh.page)];
  if (a !== b || String(ra) !== String(rb)) {
    bad++;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    console.log(
      `✗ ${name} (${ra} / ${rb}): DOM differs at char ${i}\n   legacy: …${a.slice(Math.max(0, i - 60), i + 80)}\n   new:    …${b.slice(Math.max(0, i - 60), i + 80)}`,
    );
    return false;
  }
  console.log(
    `✓ ${name.padEnd(12)} ${String(ra ?? '').padEnd(22)} identical DOM (${a.length} chars)`,
  );
  return true;
}
await both('quick-setup', async (p) => {
  await p.click('[data-go="quick"]');
  await p.waitForTimeout(150);
  await p.evaluate(() => (window as any).__reseed(4242));
  await p.click('[data-id="IND"]');
  await p.click('[data-id="AUS"]');
  await p.click('#qs');
  // legacy waits 1.5 s before the live lookups; the new build starts after /api/health
  await p.waitForTimeout(2500);
  return 'IND v AUS';
});
let done = false;
for (let k = 0; k < 40 && !done; k++) {
  let last: string | null = null;
  if (!(await both(`match#${k}`, async (p) => (last = await pilot(p))))) break;
  done = !last || (await legacy.page.locator('#rr').count()) > 0;
}
if (shots) {
  await legacy.page.screenshot({ path: `${shots}/result-legacy.png` });
  await fresh.page.screenshot({ path: `${shots}/result-new.png` });
}
console.log(done ? '✓ match reached a result on both pages' : '✗ match did not finish');
if (!done) bad++;

// ---- tournament: IPL, 2 overs, play my match, back to hub, simulate on ----
const tap =
  (sel: string, ms = 600) =>
  async (p: Page) => {
    await p.click(sel);
    await p.waitForTimeout(ms);
    return sel;
  };
await both('tour-setup', async (p) => {
  // the header nav is hidden on the result screen: fire its click handler directly
  await p.evaluate(() => (document.querySelector('[data-go="comps"]') as HTMLElement).click());
  await p.waitForTimeout(300);
  await p.evaluate(() => (window as any).__reseed(777));
  await p.click('[data-c="ipl"]');
  await p.waitForTimeout(300);
  await p.click('[data-f="2"]');
  await p.click('[data-id="MI"]');
  await p.waitForTimeout(150);
  await p.click('#tgo');
  await p.waitForTimeout(800);
  return 'IPL MI 2ov';
});
await both('hub-to-mine', tap('#hto', 1500));
await both('hub-play', tap('#hplay', 3000)); // let blocked live-data requests fail on both pages
let tdone = false;
for (let k = 0; k < 40 && !tdone; k++) {
  let last: string | null = null;
  if (!(await both(`tmatch#${k}`, async (p) => (last = await pilot(p))))) break;
  tdone = !last || (await legacy.page.locator('#rb').count()) > 0;
}
console.log(
  tdone ? '✓ tournament match reached a result on both pages' : '✗ tournament match did not finish',
);
if (!tdone) bad++;
await both('back-to-hub', tap('#rb', 1000));
await both('sim-next-1', tap('#hnext, #hto', 1500));
await both('sim-next-2', tap('#hnext, #hto', 1500));
if (shots) {
  await legacy.page.screenshot({ path: `${shots}/hub-legacy.png` });
  await fresh.page.screenshot({ path: `${shots}/hub-new.png` });
}

for (const [n, x] of [
  ['legacy', legacy],
  ['new', fresh],
] as const)
  if (x.errors.length) {
    bad++;
    console.log(`✗ ${n} page errors:\n   ${x.errors.join('\n   ')}`);
  }
await browser.close();
console.log(bad ? `\n${bad} problem(s)` : '\nall screens identical, no errors');
process.exit(bad ? 1 : 0);
