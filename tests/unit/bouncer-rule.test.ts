/**
 * Regression test for the Phase 5.9 fix: the smart AI (Hard/Extreme) must respect the
 * per-over bouncer limit instead of bowling second-bouncer no-balls over and over.
 * Legacy could get stuck until simToEnd's 20,000-ball guard.
 */
import { describe, expect, it } from 'vitest';
import * as E from '../../src/engine/index';
import { rng, seed } from '../../src/core/rng';
import { type MatchScenario, runScenario } from '../parity/scenarios';

const D = { ...E, random: rng, reseed: seed };

function scenarios(): MatchScenario[] {
  const out: MatchScenario[] = [];
  const pairs: [string, string][] = [
    ['ENG', 'PAK'],
    ['NZ', 'ENG'],
    ['SA', 'SL'],
    ['AUS', 'IND'],
  ];
  let s = 9000;
  for (const diff of ['hard', 'ext'] as const)
    for (const ov of [5, 10, 20])
      for (const [a, b] of pairs)
        for (const h of [
          [1, 0],
          [0, 1],
        ] as [number, number][])
          out.push({
            kind: 'match',
            id: `nb-${diff}-${ov}-${a}${b}-${h.join('')}`,
            seed: s++,
            pool: 'intl',
            a,
            b,
            xk: 't20',
            ov,
            test: false,
            diff,
            pro: false,
            h,
          });
  return out;
}

describe('bouncer rule (smart AI)', () => {
  it('Hard/Extreme matches all finish, with no run of no-balls', () => {
    for (const sc of scenarios()) {
      const out = runScenario(D, sc) as any;
      expect(out.res, `${sc.id} did not finish`).toBeTruthy();
      for (const I of out.inns) {
        // Face 5 gives real-world extras (~1% no-balls); far below this in any innings.
        expect(I.ext.nb, `${sc.id}: ${I.ext.nb} no-balls`).toBeLessThan(15);
        expect(I.b, `${sc.id}: balls`).toBeLessThanOrEqual(sc.ov! * 6);
      }
    }
  }, 120_000);
});
