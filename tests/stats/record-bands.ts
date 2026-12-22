/**
 * Records the statistical bands from the LEGACY game (Phase 7.2).
 *
 *   node tests/stats/record-bands.ts
 *
 * Runs sampleInnings (sample.ts) inside legacy/harness.html for every set in SETS and
 * writes tests/stats/bands.json: per statistic, the legacy mean and standard deviation
 * and the allowed band for the new engine's mean (± 3.5 standard errors, at least ±1%
 * of the mean). balance.test.ts checks the new engine against it.
 *
 * Re-record only when a balance change is intended and agreed (it's a product rule
 * that the refactor plays like legacy).
 */
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SETS, STAT_KEYS, sampleInnings } from './sample.ts';

const here = dirname(fileURLToPath(import.meta.url));
const harness = pathToFileURL(resolve(here, '../../legacy/harness.html')).href;

const browser = await chromium.launch();
const context = await browser.newContext();
await context.route(/^https?:/, (r) => r.abort());

const bands: Record<string, any> = {};
for (const set of SETS) {
  const page = await context.newPage();
  await page.goto(`${harness}?seed=1`);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  const t0 = Date.now();
  const s: any = await page.evaluate(
    `(${sampleInnings.toString()})(Object.assign({}, window.__DC, { random: Math.random, reseed: window.__reseed }), ${JSON.stringify(set)})`,
  );
  const out: Record<string, any> = { n: set.n };
  for (const k of STAT_KEYS) {
    const xs: number[] = s[k];
    const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
    const sd = Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / (xs.length - 1));
    const tol = Math.max((3.5 * sd) / Math.sqrt(xs.length), Math.abs(mean) * 0.01);
    const r = (x: number) => Math.round(x * 1000) / 1000;
    out[k] = { mean: r(mean), sd: r(sd), min: r(mean - tol), max: r(mean + tol) };
  }
  out.allOut = Math.round((s.wk.filter((w: number) => w >= 10).length / set.n) * 1000) / 1000;
  bands[set.diff] = out;
  console.log(
    `${set.diff}: ${set.n} innings in ${Date.now() - t0}ms — runs ${out.runs.mean} ± ${out.runs.sd}, wk ${out.wk.mean}, all out ${out.allOut}`,
  );
  await page.close();
}
await browser.close();
const file = join(here, 'bands.json');
writeFileSync(
  file,
  JSON.stringify(
    { recordedFrom: 'legacy/harness.html', sets: SETS.map(({ pairs: _p, ...o }) => o), bands },
    null,
    1,
  ) + '\n',
);
console.log('→', file);
