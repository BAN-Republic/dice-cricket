/**
 * Parity scenarios + the driver that runs one of them.
 *
 * The same `runScenario` is used on both sides:
 *  - legacy: serialised with `.toString()` and run inside legacy/harness.html
 *    (see record-legacy.ts), with `D` = window.__DC + the seeded Math.random;
 *  - new engine: called directly from parity.test.ts with `D` built from the
 *    src/ modules + `rng`/`seed`.
 *
 * Rules for `runScenario`:
 *  - it must be fully self-contained (no imports, no module-level helpers) so it
 *    survives `.toString()`;
 *  - every random draw goes through `D.random()` and mirrors the legacy order
 *    (`R(n)` in legacy is `Math.floor(Math.random()*n)`);
 *  - each scenario must start from clean global state (fresh page on the legacy
 *    side — `pkNR` keeps a cross-call history that changes how many draws it makes).
 */

export type Diff = 'easy' | 'med' | 'hard' | 'ext';

export interface MatchScenario {
  kind: 'match';
  id: string;
  seed: number;
  pool: string;
  a: string;
  b: string;
  xk: 't20' | 'odi' | 'test';
  ov: number | null;
  test: boolean;
  diff: Diff;
  pro: boolean;
  /** human flags for [teamA, teamB]. Both sides are still simulated by the AI,
   *  but a human flag switches on difficulty-dependent AI brains (brainOf). */
  h: [number, number];
}

export interface TourScenario {
  kind: 'tour';
  id: string;
  seed: number;
  cid: string;
  ov: number | null;
  test: boolean;
  mine: string[];
  len?: number;
  pair?: string[];
}

export type Scenario = MatchScenario | TourScenario;

const DIFFS: Diff[] = ['easy', 'med', 'hard', 'ext'];
const HUMANS: [number, number][] = [
  [0, 0],
  [1, 0],
  [1, 2],
];

/** Limited-overs pairings across every pool. */
const PAIRS: [string, string, string][] = [
  ['intl', 'IND', 'AUS'],
  ['ipl', 'CSK', 'MI'],
  ['intl', 'ENG', 'PAK'],
  ['bbl', 'SIX', 'THU'],
  ['psl', 'LQ', 'IU'],
  ['intl', 'SA', 'NZ'],
  ['sa20', 'MICT', 'SEC'],
  ['hundred', 'MIL', 'SB'],
  ['cpl', 'TKR', 'GAW'],
  ['intl', 'AFG', 'WI'],
  ['ipl', 'RCB', 'KKR'],
  ['intl', 'NED', 'SCO'],
];

/** Test-capable pairings (TESTN). */
const TEST_PAIRS: [string, string][] = [
  ['IND', 'AUS'],
  ['ENG', 'AUS'],
  ['SA', 'NZ'],
  ['PAK', 'SL'],
  ['WI', 'BAN'],
  ['AFG', 'IRE'],
  ['ZIM', 'IND'],
  ['NZ', 'ENG'],
];

function buildScenarios(): Scenario[] {
  const out: Scenario[] = [];
  let seed = 1000;

  // 28 limited-overs quick matches: every format × every difficulty, rotating pools,
  // human flags and Pro mode (DRS).
  for (let i = 0; i < 28; i++) {
    const [pool, a, b] = PAIRS[i % PAIRS.length];
    const ov = [1, 2, 5, 10][i % 4];
    const diff = DIFFS[Math.floor(i / 4) % 4];
    out.push({
      kind: 'match',
      id: `m${String(i).padStart(2, '0')}-${pool}-${a}v${b}-${ov}ov-${diff}`,
      seed: seed++,
      pool,
      a,
      b,
      xk: 't20',
      ov,
      test: false,
      diff,
      pro: i % 5 === 0,
      h: HUMANS[i % 3],
    });
  }

  // 4 ODI-squad matches (tournament xk='odi').
  [
    ['IND', 'PAK'],
    ['AUS', 'ENG'],
    ['SA', 'SL'],
    ['NZ', 'BAN'],
  ].forEach(([a, b], i) => {
    out.push({
      kind: 'match',
      id: `o${i}-intl-${a}v${b}-10ov-odi-${DIFFS[i]}`,
      seed: seed++,
      pool: 'intl',
      a,
      b,
      xk: 'odi',
      ov: 10,
      test: false,
      diff: DIFFS[i],
      pro: i % 2 === 1,
      h: HUMANS[i % 3],
    });
  });

  // 8 five-day Tests: every difficulty twice, with and without humans/Pro.
  TEST_PAIRS.forEach(([a, b], i) => {
    out.push({
      kind: 'match',
      id: `t${i}-intl-${a}v${b}-test-${DIFFS[i % 4]}`,
      seed: seed++,
      pool: 'intl',
      a,
      b,
      xk: 'test',
      ov: null,
      test: true,
      diff: DIFFS[i % 4],
      pro: i >= 4,
      h: HUMANS[i % 3],
    });
  });

  // Full tournaments: single league + playoffs, 4 groups + QF, 2 groups + semis, Test series.
  out.push({
    kind: 'tour',
    id: 'tour-ipl-5ov',
    seed: seed++,
    cid: 'ipl',
    ov: 5,
    test: false,
    mine: ['MI'],
  });
  out.push({
    kind: 'tour',
    id: 'tour-t20wc-2ov',
    seed: seed++,
    cid: 't20wc',
    ov: 2,
    test: false,
    mine: ['IND'],
  });
  out.push({
    kind: 'tour',
    id: 'tour-ct-10ov',
    seed: seed++,
    cid: 'ct',
    ov: 10,
    test: false,
    mine: [],
  });
  out.push({
    kind: 'tour',
    id: 'tour-ashes-3tests',
    seed: seed++,
    cid: 'ashes',
    ov: null,
    test: true,
    mine: ['ENG'],
    len: 3,
    pair: ['ENG', 'AUS'],
  });

  return out;
}

export const SCENARIOS: Scenario[] = buildScenarios();

/**
 * Run one scenario and return a compact, JSON-safe summary.
 * `D` must provide: POOLS, COMPS, mkMatch, teamObj, startInn, simToEnd, randCond,
 * aiBest, newTour, simFx, nextFx, scoreStr, random(), reseed(n).
 * SELF-CONTAINED — see the rules at the top of this file.
 */
export function runScenario(D: any, sc: Scenario): any {
  const R = (n: number) => Math.floor(D.random() * n);
  const hash = (s: string) => {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16).padStart(8, '0');
  };
  const innings = (m: any) =>
    m.inns.map((I: any) => {
      const bt = m.t[I.bat];
      const bw = m.t[I.bowl];
      return {
        bat: bt.id,
        runs: I.runs,
        wk: I.wk,
        b: I.b,
        sup: I.sup,
        dec: I.dec,
        tg: I.tg,
        ext: I.ext || null,
        bats: I.bats
          .filter((s: any) => s.b > 0 || s.out)
          .map((s: any) => [bt.xi[s.i].n, s.r, s.b, s.how || (s.out ? 'out' : 'not out')]),
        bowl: Object.keys(I.bw).map((i) => [bw.xi[+i].n, I.bw[i].b, I.bw[i].r, I.bw[i].w]),
      };
    });

  D.reseed(sc.seed);

  if (sc.kind === 'match') {
    const tA = D.teamObj(sc.pool, sc.a, sc.xk, sc.h[0]);
    const tB = D.teamObj(sc.pool, sc.b, sc.xk, sc.h[1]);
    const m = D.mkMatch(tA, tB, {
      ov: sc.ov,
      test: sc.test,
      pro: sc.pro,
      diff: sc.diff,
      label: sc.test ? 'Test match' : `${sc.ov}-over match`,
    });
    m.cond = D.randCond(m);
    D.aiBest(m);
    m.toss = R(2);
    D.startInn(m, R(2), { ov: m.cfg.ov });
    D.simToEnd(m);
    return {
      id: sc.id,
      cond: m.cond,
      toss: m.toss,
      xi: m.t.map((t: any) => t.xi.map((p: any) => p.n + (p.c ? '*' : ''))),
      inns: innings(m),
      score: [D.scoreStr(m, 0), D.scoreStr(m, 1)],
      res: m.res && {
        w: m.res.w,
        txt: m.res.txt,
        potm: m.res.potm && [m.res.potm.n, m.res.potm.d],
      },
      timeUp: m.timeUp,
      comm: hash(m.comm.map((c: any) => c.k + '|' + c.t).join('\n')),
      next: D.random(),
    };
  }

  const c = D.COMPS.find((x: any) => x.id === sc.cid);
  const T = D.newTour(c, {
    mine: sc.mine,
    ov: sc.test ? null : sc.ov,
    test: sc.test,
    len: c.len || sc.len,
    pair: sc.pair,
  });
  let f: any;
  let guard = 0;
  while ((f = D.nextFx(T)) && guard++ < 500) D.simFx(T, f);
  return {
    id: sc.id,
    stage: T.stage,
    champ: T.champ,
    sum: T.sum || null,
    groups: T.groups,
    tab: T.tab,
    fx: T.fx.map((x: any) => [
      x.st,
      x.a,
      x.b,
      x.res && x.res.w,
      x.res && x.res.txt,
      x.res && x.res.sa,
      x.res && x.res.sb,
      x.res && x.res.potm && x.res.potm.n,
    ]),
    next: D.random(),
  };
}
