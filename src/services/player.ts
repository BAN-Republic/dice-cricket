/**
 * A player's real-world career record: POST /api/player {name, team} → the Worker
 * looks it up server-side. Cached 72 h per player in `dc_live` (legacy key `pc2:<name>`).
 */
import { ApiError, apiPost } from './api';
import { lcGet, lcSet } from './cache';
import type { StatsSource } from './stats';

export interface FormatRecord {
  format: string;
  matches?: number | null;
  runs?: number | null;
  batAvg?: number | null;
  strikeRate?: number | null;
  highest?: string | null;
  hundreds?: number | null;
  fifties?: number | null;
  wickets?: number | null;
  bowlAvg?: number | null;
  economy?: number | null;
  bestBowling?: string | null;
}
export interface PlayerRecord {
  role?: string | null;
  battingStyle?: string | null;
  bowlingStyle?: string | null;
  formats: FormatRecord[];
  notable?: string[];
  asOf?: string | null;
  sources?: StatsSource[];
}

const key = (name: string) => 'pc2:' + name;

/** The cached record, if fresh (≤ 72 h). */
export function cachedPlayer(name: string): PlayerRecord | null {
  return lcGet<PlayerRecord>(key(name), 72);
}

export async function loadPlayer(
  name: string,
  team: string,
  sig?: AbortSignal,
): Promise<PlayerRecord> {
  const d = await apiPost<PlayerRecord>('/api/player', { name, team }, sig);
  if (!d || !Array.isArray(d.formats)) throw new ApiError('bad', 'Unexpected player reply');
  lcSet(key(name), d);
  return d;
}
