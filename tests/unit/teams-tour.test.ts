/** Squads (parseXI, bestXI) and tournaments (net run rate, standings, knockouts). */
import { beforeEach, describe, expect, it } from 'vitest';
import { seed } from '../../src/core/rng';
import { POOLS } from '../../src/data/pools';
import { COMPS } from '../../src/data/comps';
import { parseXI, squadOf, teamObj } from '../../src/engine/teams';
import { mkMatch } from '../../src/engine/match';
import { randCond } from '../../src/engine/odds';
import { bestXI } from '../../src/engine/selection';
import { newTour, nextFx, nrr, recordFx, rr, simFx, standings } from '../../src/engine/tournament';
import { close, mk } from './engine-helpers';
import { startInn } from '../../src/engine/match';

beforeEach(() => localStorage.clear());

describe('parseXI', () => {
  it('reads roles, ratings and the captain mark, with role defaults', () => {
    expect(
      parseXI(
        '*Ace Batter|B91, Plain Bat|B, Keeper|W80, Glove|W, Quick|P88, Medium|P, All|A84/71, Bits|A',
      ),
    ).toEqual([
      { n: 'Ace Batter', r: 'B', bat: 91, bowl: 18, c: true },
      { n: 'Plain Bat', r: 'B', bat: 74, bowl: 18, c: false },
      { n: 'Keeper', r: 'W', bat: 80, bowl: 5, c: false },
      { n: 'Glove', r: 'W', bat: 74, bowl: 5, c: false },
      { n: 'Quick', r: 'P', bat: 20, bowl: 88, c: false },
      { n: 'Medium', r: 'P', bat: 20, bowl: 76, c: false },
      { n: 'All', r: 'A', bat: 84, bowl: 71, c: false },
      { n: 'Bits', r: 'A', bat: 70, bowl: 70, c: false },
    ]);
  });

  it('skips malformed entries', () => {
    expect(parseXI('Good|B80, no role, Bad|X, |B, Fine|P').map((p: any) => p.n)).toEqual([
      'Good',
      'Fine',
    ]);
  });

  it('every built-in XI parses to 11 players with at most one captain', () => {
    // Some XIs name no captain (e.g. IPL RR, BBL SIX); aiBest/the squad picker then pick one.
    for (const [pool, P] of Object.entries(POOLS) as [string, any][])
      for (const t of P.teams)
        for (const s of [t[4], t[5], t[6]].filter(Boolean)) {
          const xi = parseXI(s);
          expect(xi, `${pool} ${t[0]}`).toHaveLength(11);
          expect(xi.filter((p: any) => p.c).length, `${pool} ${t[0]} captains`).toBeLessThanOrEqual(
            1,
          );
        }
  });
});

/**
 * Squads with no wicketkeeper anywhere (XI or reserves). The engine copes (no stumpings,
 * edges go to slip), but it's a squad-data gap for the owner to review; listed here so a
 * new one fails this test.
 */
const NO_KEEPER = new Set(['sa20 SEC', 'hundred SB']);

describe('bestXI', () => {
  it('always picks 11 different players, a keeper (if the squad has one) and ≥5 bowling options', () => {
    let n = 0;
    for (const [pool, P] of Object.entries(POOLS) as [string, any][]) {
      const ids = P.teams.map((t: any) => t[0]);
      ids.forEach((id: string, i: number) => {
        const opp = ids[(i + 1) % ids.length];
        const fmts: string[] = ['t20'];
        const t = P.teams[i];
        if (t[5]) fmts.push('test');
        if (t[6]) fmts.push('odi');
        for (const xk of fmts) {
          seed(1000 + n++);
          const m: any = mkMatch(teamObj(pool, id, xk), teamObj(pool, opp, xk), {
            ov: xk === 'test' ? null : 20,
            test: xk === 'test',
            diff: 'med',
          });
          m.cond = randCond(m);
          const { xi } = bestXI(m, 0);
          const sq = squadOf(m.t[0]);
          const ps = xi.map((name: string) => sq.find((p: any) => p.n === name));
          const tag = `${pool} ${id} ${xk}`;
          expect(new Set(xi).size, tag).toBe(11);
          expect(ps.every(Boolean), tag).toBe(true);
          const hasKeeper = sq.some((p: any) => p.r === 'W');
          expect(hasKeeper, `${tag}: squad keeper`).toBe(!NO_KEEPER.has(`${pool} ${id}`));
          if (hasKeeper)
            expect(
              ps.some((p: any) => p.r === 'W'),
              `${tag}: keeper`,
            ).toBe(true);
          expect(
            ps.filter((p: any) => p.r === 'P' || p.r === 'A').length,
            `${tag}: bowling options`,
          ).toBeGreaterThanOrEqual(5);
        }
      });
    }
    expect(n).toBeGreaterThan(60);
  });
});

describe('tournaments', () => {
  it('round robin: everyone plays everyone exactly once', () => {
    for (const k of [4, 5, 8, 10]) {
      const ids = Array.from({ length: k }, (_, i) => 'T' + i);
      const games = rr(ids).flat();
      expect(games).toHaveLength((k * (k - 1)) / 2);
      const keys = games.map(([a, b]: string[]) => [a, b].sort().join('-'));
      expect(new Set(keys).size).toBe(games.length);
    }
  });

  it('net run rate = runs per over scored minus runs per over conceded', () => {
    expect(nrr({ rf: 120, bf: 120, ra: 100, bb: 120 })).toBeCloseTo(1, 10);
    expect(nrr({ rf: 100, bf: 120, ra: 100, bb: 60 })).toBeCloseTo(-5, 10);
    expect(nrr({ rf: 0, bf: 0, ra: 0, bb: 0 })).toBe(0);
  });

  it('an all-out side is charged its full overs in NRR', () => {
    const c = COMPS.find((x) => x.id === 'wc')!;
    const T: any = newTour(c, { mine: [], ov: 5, test: false });
    const f = nextFx(T);
    const m = mk({ a: f.a, b: f.b, ov: 5 });
    startInn(m, 0, { ov: 5 });
    close(m, 40, 10, 18); // all out in 3 overs
    close(m, 41, 2, 20);
    recordFx(T, f, m);
    expect(T.tab[f.a]).toMatchObject({ rf: 40, bf: 30, ra: 41, bb: 20, l: 1, pts: 0 });
    expect(T.tab[f.b]).toMatchObject({ rf: 41, bf: 20, ra: 40, bb: 30, w: 1, pts: 2 });
  });

  it('standings: points first, then net run rate', () => {
    const T: any = {
      groups: [['A', 'B', 'C']],
      tab: {
        A: { pts: 2, rf: 100, bf: 120, ra: 120, bb: 120 },
        B: { pts: 4, rf: 100, bf: 120, ra: 100, bb: 120 },
        C: { pts: 2, rf: 150, bf: 120, ra: 100, bb: 120 },
      },
    };
    expect(standings(T, 0)).toEqual(['B', 'C', 'A']);
  });

  const BRACKET: Record<number, [number, string[]][]> = {
    // groups → [fixtures in each knockout round, labels]
    1: [
      [2, ['Semi-final 1', 'Semi-final 2']],
      [1, ['Final']],
    ],
    2: [
      [2, ['Semi-final 1', 'Semi-final 2']],
      [1, ['Final']],
    ],
    4: [
      [4, ['Quarter-final 1', 'Quarter-final 2', 'Quarter-final 3', 'Quarter-final 4']],
      [2, ['Semi-final 1', 'Semi-final 2']],
      [1, ['Final']],
    ],
  };

  for (const c of COMPS.filter((x) => x.kind === 'tour'))
    it(`${c.id}: knockout bracket for ${c.groups} group(s) and a champion`, () => {
      seed(42);
      const T: any = newTour(c, { mine: [], ov: 1, test: false });
      const nTeams = T.ids.length;
      const group = T.fx.filter((f: any) => !f.ko);
      const perGroup = T.groups.map((g: string[]) => (g.length * (g.length - 1)) / 2);
      expect(group).toHaveLength(perGroup.reduce((a: number, b: number) => a + b, 0));
      expect(T.groups.flat().sort()).toEqual([...T.ids].sort());
      let f,
        guard = 0;
      while ((f = nextFx(T)) && guard++ < 200) simFx(T, f);
      expect(T.stage).toBe('done');
      const rounds = BRACKET[c.groups ?? 1];
      rounds.forEach(([n, labels], k) => {
        const fx = T.fx.filter((x: any) => x.ko === k + 1);
        expect(
          fx.map((x: any) => x.st),
          `${c.id} round ${k + 1}`,
        ).toEqual(labels);
        expect(fx).toHaveLength(n);
      });
      const final = T.fx.find((x: any) => x.st === 'Final');
      expect([final.a, final.b]).toContain(T.champ);
      expect(T.ids).toContain(T.champ);
      expect(nTeams).toBeGreaterThanOrEqual(4);
    }, 60_000);

  it('series: the winner of more matches takes it, level is drawn', () => {
    const c = COMPS.find((x) => x.id === 'ashes')!;
    seed(5);
    const T: any = newTour(c, { mine: [], ov: null, test: true, len: 3, pair: ['ENG', 'AUS'] });
    expect(T.fx.map((f: any) => f.st)).toEqual(['1st Test', '2nd Test', '3rd Test']);
    let f;
    while ((f = nextFx(T))) simFx(T, f);
    const wins = (id: string) => T.fx.filter((x: any) => x.res.w === id).length;
    const [e, a] = [wins('ENG'), wins('AUS')];
    expect(T.stage).toBe('done');
    expect(T.champ).toBe(e > a ? 'ENG' : a > e ? 'AUS' : null);
    expect(T.sum).toMatch(e === a ? /Series drawn/ : / win \d-\d/);
  }, 60_000);
});
