/**
 * Records parity goldens from the legacy game.
 *
 *   node tests/parity/record-legacy.ts            # all scenarios
 *   node tests/parity/record-legacy.ts m03 tour   # only ids containing any of these
 *
 * Loads legacy/harness.html in headless Chromium — a fresh page per scenario so
 * no global state (pkNR history, celebration queues, localStorage) carries over —
 * runs `runScenario` inside it and writes tests/parity/golden/<id>.json.
 * Network is blocked (fonts, weather), so nothing outside the seed affects the run.
 *
 * Run with Node ≥ 22.18 (native TypeScript type stripping).
 */
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SCENARIOS, runScenario } from './scenarios.ts';

const here = dirname(fileURLToPath(import.meta.url));
const harness = pathToFileURL(resolve(here, '../../legacy/harness.html')).href;
const outDir = join(here, 'golden');
mkdirSync(outDir, { recursive: true });

const filters = process.argv.slice(2);
const list = filters.length
  ? SCENARIOS.filter((s) => filters.some((f) => s.id.includes(f)))
  : SCENARIOS;

const driver = runScenario.toString();
const browser = await chromium.launch();
const context = await browser.newContext();
await context.route(/^https?:/, (r) => r.abort());

let failed = 0;
for (const sc of list) {
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`${harness}?seed=${sc.seed}`);
  // Isolate from anything the boot wrote (settings, records) — start each scenario clean.
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  try {
    const t0 = Date.now();
    const out = await page.evaluate(
      `(${driver})(Object.assign({}, window.__DC, { random: Math.random, reseed: window.__reseed }), ${JSON.stringify(sc)})`,
    );
    if (errors.length) throw new Error('page errors: ' + errors.join('; '));
    writeFileSync(join(outDir, `${sc.id}.json`), JSON.stringify(out, null, 1) + '\n');
    const o = out as any;
    const what =
      sc.kind === 'match' ? `${o.score.join(' v ')} — ${o.res?.txt}` : `${o.stage}: ${o.sum}`;
    console.log(`✓ ${sc.id.padEnd(40)} ${String(Date.now() - t0).padStart(5)}ms  ${what}`);
  } catch (e) {
    failed++;
    console.error(`✗ ${sc.id}: ${(e as Error).message}`);
  }
  await page.close();
}
await browser.close();
console.log(`\n${list.length - failed}/${list.length} scenarios recorded → ${outDir}`);
process.exit(failed ? 1 : 0);
