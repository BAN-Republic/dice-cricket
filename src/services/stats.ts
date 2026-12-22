/**
 * Live player stats for a match: POST /api/stats → the Worker looks them up (Claude +
 * web search, server-side) and returns validated JSON. The client only ever sends a
 * format enum and team/player names — never a prompt.
 *
 * Cache key and lifetime are unchanged from legacy (`st4:…`, 24 h in `dc_live`), as is
 * applyStats(), which turns the figures into ratings via rateFrom().
 */
import { fmtKey, rateFrom } from '../engine/odds';
import { squadOf } from '../engine/teams';
import { ApiError, apiPost } from './api';
import { lcGet, lcSet } from './cache';

export type StatsFormat = 'test' | 'odi' | 't20i' | 't20';

export interface StatsSource {
  title?: string;
  url: string;
}
export interface PlayerStats {
  name: string;
  type?: 'pace' | 'spin' | 'none' | null;
  bat?: { inns: number | null; runs: number | null; avg: number | null; sr: number | null } | null;
  bowl?: { wkts: number | null; avg: number | null; econ: number | null } | null;
}
export interface StatsReply {
  asOf?: string | null;
  players: PlayerStats[];
  h2h?: { matches: number | null; aWins: number | null; bWins: number | null } | null;
  sources?: StatsSource[];
}
export interface StatsRequest {
  format: StatsFormat;
  teamA: string;
  teamB: string;
  playersA: string[];
  playersB: string[];
}

export const today = () =>
  new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

/** Legacy label → enum: Test / ODI / T20I (internationals) / T20 (franchise careers). */
export function statsFormat(m: any): StatsFormat {
  const fk = fmtKey(m);
  return fk === 'test' ? 'test' : fk === 'odi' ? 'odi' : m.t[0].pool === 'intl' ? 't20i' : 't20';
}

/** A human side sends its whole squad (they may still change the XI); the AI side its XI. */
const playersOf = (t: any): string[] => (t.h ? squadOf(t) : t.xi).map((p: any) => p.n);

export function statsRequest(m: any): StatsRequest {
  return {
    format: statsFormat(m),
    teamA: m.t[0].n,
    teamB: m.t[1].n,
    playersA: playersOf(m.t[0]),
    playersB: playersOf(m.t[1]),
  };
}

export async function liveStats(m: any, sig?: AbortSignal): Promise<StatsReply> {
  const fk = fmtKey(m);
  const k = `st4:${fk}:${m.t[0].id}${m.t[0].h ? 's' : ''}:${m.t[1].id}${m.t[1].h ? 's' : ''}:${m.t[0].pool}`;
  const c = lcGet<StatsReply>(k, 24);
  if (c) return c;
  const r = await apiPost<StatsReply>('/api/stats', statsRequest(m), sig);
  if (!r || !Array.isArray(r.players)) throw new ApiError('bad', 'Unexpected stats reply');
  lcSet(k, r);
  return r;
}

/** Apply looked-up figures to the match's players; returns how many players matched. (Legacy, unchanged.) */
export function applyStats(m: any, r: StatsReply): number {
  const fk = fmtKey(m),
    by: Record<string, PlayerStats> = {};
  r.players.forEach((x) => {
    if (x && x.name) by[String(x.name).toLowerCase()] = x;
  });
  let n = 0;
  m.t.forEach((t: any) =>
    (t.h ? squadOf(t) : t.xi).forEach((p: any) => {
      const s = by[p.n.toLowerCase()];
      if (s) {
        rateFrom(p, s, fk);
        n++;
      }
    }),
  );
  if (r.h2h && r.h2h.aWins != null && r.h2h.bWins != null)
    m.h2h = { a: +r.h2h.aWins || 0, b: +r.h2h.bWins || 0, n: +(r.h2h.matches ?? 0) || 0 };
  m.live = { asOf: r.asOf || today(), n, src: r.sources || [] };
  return n;
}
