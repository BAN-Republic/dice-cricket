/**
 * Per-ball rules: odds, out chances, bowling limits, powerplay fields, bouncers,
 * free hits and DRS. Whole matches are played ball by ball with seeded randomness.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { seed } from '../../src/core/rng';
import { SET } from '../../src/state';
import { cur, maxOvers, setBowler, startInn, surv } from '../../src/engine/match';
import { odds, outP } from '../../src/engine/odds';
import { FIELDS, curField, fieldOK, inPP } from '../../src/engine/fields';
import { deliver } from '../../src/engine/deliveries';
import { bowlBall, resolve } from '../../src/engine/resolve';
import { btype } from '../../src/engine/odds';
import { mk, play, started } from './engine-helpers';

beforeEach(() => {
  localStorage.clear();
  SET.pure = false;
});

const FORMATS = [{ ov: 1 }, { ov: 2 }, { ov: 5 }, { ov: 10 }, { ov: 20 }, { test: true }] as const;
const DIFFS = ['easy', 'med', 'hard', 'ext'];

describe('odds()', () => {
  it('the six faces always sum to 1, and the wicket face stays within its clamps', () => {
    let n = 0;
    FORMATS.forEach((f, i) =>
      DIFFS.forEach((diff, j) => {
        const m = started({ ...f, diff, seed: 100 + i * 4 + j, h: [j % 2, 0] });
        play(m, (mm) => {
          if (n++ % 7) return; // sample every 7th ball
          const o: any = odds(mm);
          const sum = [1, 2, 3, 4, 5, 6].reduce((a, k) => a + o[k], 0);
          expect(sum).toBeCloseTo(1, 9);
          for (const k of [1, 2, 3, 4, 6]) expect(o[k]).toBeGreaterThan(0);
          expect(o[5]).toBeGreaterThanOrEqual(0.035);
          expect(o[5]).toBeLessThanOrEqual(0.4);
        });
      }),
    );
    expect(n).toBeGreaterThan(500);
  });
});

describe('outP()', () => {
  it('stays inside its per-face bounds for any strength and any field', () => {
    for (const F of Object.values(FIELDS))
      for (const k of [0, 0.01, 0.3, 1, 2.5, 10, 100]) {
        const p13 = outP(1, k, F),
          p4 = outP(4, k, F),
          p6 = outP(6, k, F);
        expect(p13).toBeGreaterThanOrEqual(0.01);
        expect(p13).toBeLessThanOrEqual(0.2);
        expect(p4).toBeGreaterThanOrEqual(0.08);
        expect(p4).toBeLessThanOrEqual(0.6);
        expect(p6).toBeGreaterThanOrEqual(0.15);
        expect(p6).toBeLessThanOrEqual(0.85);
        expect(outP(5, k, F)).toBe(0);
      }
  });

  it('DRS survival chance stays between 2% and 20%', () => {
    for (const bat of [0, 50, 99, 150])
      for (const bowl of [0, 50, 99, 150]) {
        const s = surv({ bat }, { bowl });
        expect(s).toBeGreaterThanOrEqual(0.02);
        expect(s).toBeLessThanOrEqual(0.2);
      }
  });
});

describe('bowling', () => {
  it('no bowler exceeds the overs cap, and nobody bowls two overs in a row', () => {
    let seedN = 300;
    for (const f of FORMATS)
      for (const diff of DIFFS) {
        const m = started({ ...f, diff, seed: seedN++, h: diff === 'ext' ? [1, 0] : [0, 0] });
        const log = play(m);
        expect(m.res).toBeTruthy();
        m.inns.forEach((I: any, k: number) => {
          const ov = log.overs[k] ?? [];
          for (let i = 1; i < ov.length; i++)
            expect(ov[i], `inns ${k} over ${i + 1}`).not.toBe(ov[i - 1]);
          if (!m.cfg.test) {
            const cap = I.sup ? 1 : Math.max(1, Math.ceil(m.cfg.ov / 5));
            for (const b of Object.values(I.bw) as any[])
              expect(b.b, `inns ${k}`).toBeLessThanOrEqual(cap * 6);
          }
        });
      }
  }, 120_000);

  it('maxOvers: a fifth of the overs (rounded up), 1 in a Super Over, unlimited in Tests', () => {
    const cap = (o: any) => {
      const m = mk(o);
      startInn(m, 0, { ov: m.cfg.ov, sup: o.sup });
      return maxOvers(m);
    };
    expect([1, 2, 5, 10, 20, 50].map((ov) => cap({ ov }))).toEqual([1, 1, 1, 2, 4, 10]);
    expect(cap({ ov: 20, sup: true })).toBe(1);
    expect(cap({ test: true })).toBe(999);
  });
});

describe('powerplay field rule', () => {
  it('no defensive field in the first 30% of the overs; any field after', () => {
    const m = mk({ ov: 20, h: [0, 1] });
    startInn(m, 0, { ov: 20 });
    const I = cur(m);
    m.fld = { 1: 'def' };
    for (const [b, pp] of [
      [0, true],
      [35, true],
      [36, false],
      [119, false],
    ] as const) {
      I.b = b;
      expect(inPP(m), `ball ${b}`).toBe(pp);
      expect(fieldOK(m, 'def')).toBe(!pp);
      expect(fieldOK(m, 'att')).toBe(true);
      expect(curField(m)).toBe(pp ? 'bal' : 'def');
    }
  });

  it('Super Over powerplay is its single over; Tests have none', () => {
    const so = mk({ ov: 5 });
    startInn(so, 0, { ov: 1, sup: true });
    expect(inPP(so)).toBe(true);
    const t = mk({ test: true });
    startInn(t, 0, {});
    expect(inPP(t)).toBe(false);
    expect(fieldOK(t, 'def')).toBe(true);
  });
});

/** A started innings with a pace bowler on. */
function withPacer(o: any = {}) {
  const m = started(o);
  const i = m.t[1].xi.findIndex((p: any) => btype(p) === 'pace');
  setBowler(m, i);
  return m;
}

describe('bouncer no-ball rule', () => {
  const bouncer = { dk: 'len', len: 'bouncer', line: 'off', spd: 'norm' };

  it('limited overs: one bouncer per over, the second is a no-ball', () => {
    const m = withPacer({ ov: 5 });
    expect(deliver(m, bouncer).nb).toBeFalsy();
    const b2 = deliver(m, bouncer);
    expect(b2.nb).toBe(true);
    expect(b2.note).toMatch(/NO BALL/);
    expect(resolve(m, 'att', 'bal', b2).kind).toBe('nb');
  });

  it('Tests: two bouncers per over, the third is a no-ball', () => {
    const m = withPacer({ test: true });
    expect(deliver(m, bouncer).nb).toBeFalsy();
    expect(deliver(m, bouncer).nb).toBeFalsy();
    expect(deliver(m, bouncer).nb).toBe(true);
  });

  it('the count resets at the end of each over', () => {
    const m = withPacer({ ov: 5 });
    const I = cur(m);
    deliver(m, bouncer);
    I.bc = 0; // what bowlBall does when an over ends
    expect(deliver(m, bouncer).nb).toBeFalsy();
  });

  it('a no-ball in limited overs gives a free hit, not in Tests', () => {
    for (const test of [false, true]) {
      const m = withPacer(test ? { test } : { ov: 5 });
      bowlBall(m, { face: 5, kind: 'nb', runs: 1, txt: 'NO BALL', shot: 'att' });
      expect(cur(m).fh).toBe(!test);
      expect(cur(m).ext.nb).toBe(1);
      expect(cur(m).b).toBe(0); // not a legal ball
    }
  });
});

describe('free hit', () => {
  it('the batter can only be out run out', () => {
    seed(77);
    const m = withPacer({ ov: 5 });
    const I = cur(m);
    let outs = 0,
      saved = 0;
    for (let i = 0; i < 3000; i++) {
      I.fh = true;
      I.fhSt = I.bats[I.st].i;
      I.fhF = 'bal';
      const oc = resolve(m, 'loft', 'att', null);
      if (oc.kind === 'out') {
        outs++;
        expect(oc.ro, oc.txt).toBe(true);
      }
      if (oc.kind === 'fh' || /FREE HIT/.test(oc.txt)) saved++;
    }
    expect(saved).toBeGreaterThan(50); // dismissals did happen, and were called off
    expect(outs).toBeGreaterThan(0); // run outs still count
  });

  it('the field is locked while the same batter faces the free hit', () => {
    const m = withPacer({ ov: 20, h: [0, 1] });
    const I = cur(m);
    I.b = 60; // outside the powerplay
    m.fld = { 1: 'att' };
    bowlBall(m, { face: 5, kind: 'nb', runs: 1, txt: 'NO BALL', shot: 'att' });
    expect(I.fhF).toBe('att');
    m.fld = { 1: 'def' };
    expect(curField(m)).toBe('att');
  });
});

describe('DRS', () => {
  it('two reviews an innings, one in a Super Over', () => {
    const m = started({ ov: 5 });
    expect(cur(m).rv).toBe(2);
    startInn(m, 1, { ov: 1, sup: true });
    expect(cur(m).rv).toBe(1);
  });

  const out = {
    face: 6,
    kind: 'out',
    how: 'c Smith b Jones',
    txt: 'OUT! Goes for the big one, caught at long-on',
    cred: true,
    shot: 'loft',
    runs: 0,
  };

  it('a successful review turns the wicket into a dot ball', () => {
    const m = withPacer({ ov: 5 });
    const ev: any = bowlBall(m, { ...out }, { ok: true, rev: true });
    expect([ev.out, ev.rep, ev.kind, cur(m).wk, cur(m).b]).toEqual([false, true, 'dot', 0, 1]);
  });

  it('an unsuccessful review: the decision stands', () => {
    const m = withPacer({ ov: 5 });
    const ev: any = bowlBall(m, { ...out }, { ok: false, rev: true });
    expect([ev.out, cur(m).wk]).toEqual([true, 1]);
    expect(m.comm[0].t).toMatch(/decision stands/);
  });
});
