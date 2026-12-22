/**
 * Statistical sanity sample: many seeded, all-AI, 20-over first innings.
 *
 * `sampleInnings` runs both against legacy/harness.html (record-bands.ts, via
 * `.toString()`) and against the new engine (balance.test.ts), so it must be fully
 * self-contained: no imports, no outside helpers, every draw through `D.random()`.
 */
export interface SampleOpts {
  seed: number;
  n: number;
  diff: string;
  pairs: [string, string, string][];
}

export interface Sample {
  runs: number[];
  wk: number[];
  balls: number[];
  fours: number[];
  sixes: number[];
  extras: number[];
}

export function sampleInnings(D: any, o: SampleOpts): Sample {
  const s: Sample = { runs: [], wk: [], balls: [], fours: [], sixes: [], extras: [] };
  for (let i = 0; i < o.n; i++) {
    D.reseed(o.seed + i);
    const [pool, a, b] = o.pairs[i % o.pairs.length];
    const m = D.mkMatch(D.teamObj(pool, a, 't20', 0), D.teamObj(pool, b, 't20', 0), {
      ov: 20,
      test: false,
      pro: false,
      diff: o.diff,
      label: 'stats',
    });
    m.cond = D.randCond(m);
    D.aiBest(m);
    m.toss = 0;
    D.startInn(m, i % 2, { ov: 20 });
    D.simToEnd(m, true);
    const I = m.inns[0];
    const ext = I.ext || {};
    s.runs.push(I.runs);
    s.wk.push(I.wk);
    s.balls.push(I.b);
    s.fours.push(I.bats.reduce((t: number, x: any) => t + x.f, 0));
    s.sixes.push(I.six);
    s.extras.push((ext.wd || 0) + (ext.nb || 0) + (ext.lb || 0) + (ext.b || 0));
  }
  return s;
}

/** International and league pairings, so every pool's squads are in the sample. */
export const PAIRS: [string, string, string][] = [
  ['intl', 'IND', 'AUS'],
  ['intl', 'ENG', 'PAK'],
  ['intl', 'SA', 'NZ'],
  ['intl', 'WI', 'SL'],
  ['intl', 'AFG', 'BAN'],
  ['intl', 'NED', 'IRE'],
  ['ipl', 'CSK', 'MI'],
  ['ipl', 'RCB', 'KKR'],
  ['bbl', 'SIX', 'THU'],
  ['psl', 'LQ', 'IU'],
  ['sa20', 'MICT', 'PC'],
  ['hundred', 'MIL', 'WF'],
  ['cpl', 'TKR', 'GAW'],
];

export const STAT_KEYS = ['runs', 'wk', 'balls', 'fours', 'sixes', 'extras'] as const;

/** The sets recorded and checked: 4,000 innings each at Medium and Easy (8,000 total). */
export const SETS: SampleOpts[] = [
  { seed: 50_000, n: 4000, diff: 'med', pairs: PAIRS },
  { seed: 60_000, n: 4000, diff: 'easy', pairs: PAIRS },
];
