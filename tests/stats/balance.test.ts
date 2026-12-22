/**
 * Statistical sanity (Phase 7.2): 8,000 seeded, all-AI, 20-over innings on the new
 * engine must average inside the bands recorded from legacy (bands.json, written by
 * record-bands.ts). Parity tests catch any change to a single seeded match; this one
 * catches balance drift that survives a deliberate golden re-record — e.g. a tweaked
 * weight that shifts average scores. Hard/Extreme aren't sampled: the Phase 5.9
 * bouncer fix intentionally changed their play.
 */
import { describe, expect, it } from 'vitest';
import * as E from '../../src/engine/index';
import { rng, seed } from '../../src/core/rng';
import { SETS, STAT_KEYS, sampleInnings } from './sample';
import bands from './bands.json';

const D = { ...E, random: rng, reseed: seed };
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

describe('balance matches legacy', () => {
  for (const set of SETS)
    it(`${set.n} T20 innings at ${set.diff}`, () => {
      localStorage.clear();
      const s: any = sampleInnings(D, set);
      const B: any = (bands.bands as any)[set.diff];
      expect(s.runs).toHaveLength(B.n);
      for (const k of STAT_KEYS) {
        const m = mean(s[k]);
        expect(m, `${k}: ${m.toFixed(2)} vs legacy ${B[k].mean}`).toBeGreaterThanOrEqual(B[k].min);
        expect(m, `${k}: ${m.toFixed(2)} vs legacy ${B[k].mean}`).toBeLessThanOrEqual(B[k].max);
      }
      const allOut = s.wk.filter((w: number) => w >= 10).length / set.n;
      expect(Math.abs(allOut - B.allOut), 'all-out rate').toBeLessThanOrEqual(0.03);
    }, 120_000);
});
