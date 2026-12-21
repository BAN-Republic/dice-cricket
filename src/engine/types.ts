/**
 * Shapes of the engine's core objects, as the legacy code builds them.
 *
 * Phase 2: documentation only — the extracted modules are still untyped (@ts-nocheck)
 * and these types are not enforced yet. Phase 6.1 adopts them module by module.
 * Every interface allows extra keys because the legacy code attaches ad-hoc fields
 * (e.g. Innings.fh, Match._hl); 6.1 will pin those down.
 */

/** Role letter in the packed squad strings: Batter, Wicketkeeper, All-rounder, Pace/sPin bowler. */
export type Role = 'B' | 'W' | 'A' | 'P';

/** One player, from parseXI(): `Name|RoleBat/Bowl`, `*` prefix = captain. */
export interface Player {
  n: string; // name
  r: Role;
  bat: number; // batting rating
  bowl: number; // bowling rating
  c: boolean; // captain
  [k: string]: any;
}

/** Squad selection key: which packed XI string a team uses. */
export type XIKind = 't20' | 'odi' | 'test';

/** A team in a match, from teamObj(). */
export interface Team {
  id: string;
  n: string; // full name
  s: string; // short code (same as id)
  c1: string; // primary colour
  c2: string; // secondary colour
  xi: Player[];
  /** 0 = computer, 1 = player 1, 2 = player 2 */
  h: 0 | 1 | 2;
  pool: string;
  xk: XIKind;
  xi0?: string[];
  [k: string]: any;
}

export type Difficulty = 'easy' | 'med' | 'hard' | 'ext';

export interface MatchCfg {
  ov: number | null; // overs per innings; null for Tests
  test: boolean;
  pro: boolean; // Pro mode (DRS)
  diff: Difficulty;
  label: string;
  ko?: boolean;
  tour?: boolean;
  [k: string]: any;
}

/** A batter's line in an innings (newInn().bats[]). */
export interface BatterLine {
  i: number; // index into Team.xi
  r: number;
  b: number;
  f: number; // fours
  s: number; // sixes
  out: boolean;
  how: string;
  cf: number; // confidence 0–100
  ds?: number; // consecutive dots
  [k: string]: any;
}

/** A bowler's figures in an innings (Innings.bw[xiIndex]). */
export interface BowlerFig {
  b: number; // legal balls
  r: number;
  w: number;
  cf: number; // rhythm 0–100
  [k: string]: any;
}

export interface Innings {
  bat: 0 | 1; // batting team index
  bowl: 0 | 1;
  runs: number;
  wk: number;
  b: number; // legal balls
  ov: number | null;
  mw: number; // wickets that end the innings (10, or 2 in a Super Over)
  tg: number | null; // target
  sup: boolean; // Super Over
  bats: BatterLine[];
  rv: number; // DRS reviews left
  nx: number; // next batter slot
  st: number; // striker slot
  ns: number; // non-striker slot
  bw: Record<number, BowlerFig>;
  cur: number | null; // current bowler (xi index)
  prev: number | null; // previous over's bowler
  over: string[];
  last: string[];
  fow: string[];
  done: boolean;
  dec: boolean;
  six: number;
  ext?: { wd: number; nb: number; lb: number; b: number };
  [k: string]: any;
}

/** Ground conditions (randCond / conditions screen). */
export interface Conditions {
  v: number; // index into VEN
  pitch: string;
  dn: 'day' | 'night';
  wx: { condition: string; [k: string]: any };
  [k: string]: any;
}

export interface MatchResult {
  w: 0 | 1 | null; // winning team index, null = draw/tie
  txt: string;
  potm?: { s: number; n: string; t: string; d: string } | null;
}

export interface Match {
  t: [Team, Team];
  cfg: MatchCfg;
  inns: Innings[];
  res: MatchResult | null;
  tb: number; // total legal balls (Test time limit)
  comm: { t: string; k: string }[];
  pend: { k: 'fo'; team: 0 | 1; lead: number } | null;
  toss: 0 | 1 | null;
  timeUp: boolean;
  so: number; // tied Super Overs so far
  cond?: Conditions;
  [k: string]: any;
}

/** What resolve() decides for one ball, before bowlBall() applies it. */
export interface Outcome {
  face: number; // die face 1–6
  shot: 'def' | 'att' | 'loft' | string;
  field: string;
  dl: string; // delivery label
  ball: any;
  kind: 'runs' | 'dot' | 'out' | 'drop' | 'wd' | 'nb' | 'lb' | 'b' | 'fh' | string;
  runs: number;
  txt: string;
  how?: string;
  [k: string]: any;
}

/** The ball event bowlBall() returns to the UI. */
export interface BallEvent {
  face: number;
  kind: string;
  ball: string; // "over.ball"
  runs: number;
  out: boolean;
  rep: boolean; // overturned on review
  bat: string;
  bowl: string;
  [k: string]: any;
}
