/**
 * Golden parity: the new engine must play exactly like legacy/index.html.
 *
 * Each scenario in scenarios.ts is run against the new engine with the same seed
 * and deep-compared with tests/parity/golden/<id>.json (recorded from the legacy
 * harness by record-legacy.ts).
 *
 * Contract for Phase 2 — `src/engine/index.ts` must export:
 *   POOLS, COMPS, mkMatch, teamObj, startInn, simToEnd, randCond, aiBest,
 *   newTour, simFx, nextFx, scoreStr
 * with every legacy `Math.random()` replaced one-for-one by `rng()` from
 * src/core/rng.ts. Until that file exists the comparison tests are skipped.
 *
 * Intentional behaviour changes (with the owner's OK) re-record goldens from the new engine:
 *   npm run parity:update   (UPDATE_GOLDENS=1) — commit the regenerated goldens separately.
 *   Phase 5.9 did this once, for the smart-AI bouncer fix.
 *
 * Isolation: legacy runs each scenario in a fresh page. Here, `vi.resetModules()`
 * + a fresh dynamic import gives each scenario fresh module state (pkNR history,
 * shared S/SET/REC objects …), and localStorage is cleared.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SCENARIOS, runScenario } from './scenarios';

const here = dirname(fileURLToPath(import.meta.url));
const GOLDEN = join(here, 'golden');
const ENGINE = resolve(here, '../../src/engine/index.ts');
const engineReady = existsSync(ENGINE);

const UPDATE = process.env.UPDATE_GOLDENS === '1';
const golden = (id: string) => JSON.parse(readFileSync(join(GOLDEN, `${id}.json`), 'utf8'));

describe('parity goldens', () => {
  it('every scenario has a golden, and there are no stray goldens', () => {
    const files = readdirSync(GOLDEN)
      .filter((f) => f.endsWith('.json'))
      .map((f) => f.slice(0, -5))
      .sort();
    expect(files).toEqual(SCENARIOS.map((s) => s.id).sort());
  });

  it('scenario ids and seeds are unique', () => {
    expect(new Set(SCENARIOS.map((s) => s.id)).size).toBe(SCENARIOS.length);
    expect(new Set(SCENARIOS.map((s) => s.seed)).size).toBe(SCENARIOS.length);
  });
});

describe.skipIf(!engineReady)('new engine matches legacy', () => {
  beforeEach(() => {
    vi.resetModules();
    localStorage.clear();
  });

  for (const sc of SCENARIOS) {
    it(
      sc.id,
      async () => {
        const E = await import(/* @vite-ignore */ ENGINE);
        const { rng, seed } = await import('../../src/core/rng');
        const D = { ...E, random: rng, reseed: seed };
        // JSON round-trip so undefined/NaN/-0 normalise exactly as in the recorded file.
        const out = JSON.parse(JSON.stringify(runScenario(D, sc)));
        if (UPDATE) {
          // Same format as record-legacy.ts, so diffs show only real changes.
          writeFileSync(join(GOLDEN, `${sc.id}.json`), JSON.stringify(out, null, 1) + '\n');
          return;
        }
        expect(out).toEqual(golden(sc.id));
      },
      60_000,
    );
  }
});
