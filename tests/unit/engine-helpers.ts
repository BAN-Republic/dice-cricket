/** Shared helpers for engine unit tests: build matches and play them ball by ball. */
import { seed } from '../../src/core/rng';
import { teamObj } from '../../src/engine/teams';
import { advance, cur, decideFO, mkMatch, setBowler, startInn } from '../../src/engine/match';
import { randCond } from '../../src/engine/odds';
import { aiBest } from '../../src/engine/selection';
import { aiBowler } from '../../src/engine/ai';
import { autoBall } from '../../src/engine/resolve';

export interface MkOpts {
  pool?: string;
  a?: string;
  b?: string;
  ov?: number | null;
  test?: boolean;
  diff?: string;
  pro?: boolean;
  h?: [number, number];
  seed?: number;
}

/** A match with conditions and XIs picked, but no innings started. */
export function mk(o: MkOpts = {}): any {
  seed(o.seed ?? 1);
  const test = !!o.test;
  const xk = test ? 'test' : 't20';
  const h = o.h ?? [0, 0];
  const m: any = mkMatch(
    teamObj(o.pool ?? 'intl', o.a ?? 'IND', xk, h[0]),
    teamObj(o.pool ?? 'intl', o.b ?? 'AUS', xk, h[1]),
    {
      ov: test ? null : (o.ov ?? 5),
      test,
      pro: !!o.pro,
      diff: o.diff ?? 'med',
      label: 'unit',
    },
  );
  m.cond = randCond(m);
  aiBest(m);
  m.toss = 0;
  return m;
}

/** Close the current innings at a given score (what the ball-by-ball engine would leave). */
export function close(
  m: any,
  runs: number,
  wk = 3,
  balls?: number,
  extra: Record<string, any> = {},
) {
  const I = cur(m);
  Object.assign(I, { runs, wk, b: balls ?? (I.ov ? I.ov * 6 : 300), done: true }, extra);
  return advance(m);
}

export interface PlayLog {
  /** per innings: bowler index of each over, in order */
  overs: number[][];
}

/**
 * Play a started match to the end like simToEnd, but one ball at a time so tests can
 * observe it. `onBall` runs before each ball (bowler already set).
 */
export function play(m: any, onBall?: (m: any) => void, fo = true): PlayLog {
  const log: PlayLog = { overs: [] };
  let guard = 0;
  while (!m.res && guard++ < 20000) {
    const I = cur(m);
    if (I.done) {
      const r = advance(m);
      if (r === 'fo') decideFO(m, fo);
      continue;
    }
    if (I.cur == null) {
      setBowler(m, aiBowler(m));
      const k = m.inns.length - 1;
      (log.overs[k] ??= []).push(I.cur);
    }
    onBall?.(m);
    autoBall(m);
  }
  return log;
}

/** Start the first innings (team 0 bats) and return the match. */
export function started(o: MkOpts = {}): any {
  const m = mk(o);
  startInn(m, 0, { ov: m.cfg.ov });
  return m;
}
