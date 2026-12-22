/**
 * zod schemas for the Worker: what the game may send, and what we accept back from the model.
 *
 * Requests: only names and a format enum (the Worker writes every prompt itself). Names are
 * cleaned exactly like legacy/worker.js — letters, digits, space and . , ' ’ ( ) & - only,
 * 40 characters max, 30 players per side max (extra players are dropped, as in legacy).
 *
 * Model output: the model is asked for JSON, but anything can come back. Numbers are coerced
 * ("41.2" → 41.2, "1,234" → 1234) and range-checked; anything missing, non-numeric or out of
 * range becomes null ("unknown") instead of reaching the game. Source links must be https.
 */
import { z } from 'zod';

// ── requests ──────────────────────────────────────────────────────────────────

/** Characters legacy allowed in a team/player name; everything else is stripped. */
const NAME_STRIP = /[^\p{L}\p{N} .,'’()&-]/gu;
export const MAX_NAME = 40;
export const MAX_PLAYERS = 30;

export const cleanName = (s: string): string => s.replace(NAME_STRIP, '').trim().slice(0, MAX_NAME);

/** A raw string is bounded before cleaning so a huge value can't cost CPU. */
const Name = z.string().max(200).transform(cleanName).pipe(z.string().min(1, 'empty name'));

const Players = z
  .array(z.string().max(200))
  .max(100)
  .transform((a) => a.map(cleanName).filter(Boolean).slice(0, MAX_PLAYERS))
  .pipe(z.array(z.string()).min(1, 'no players'));

export const STATS_FORMATS = ['test', 'odi', 't20i', 't20'] as const;
export type StatsFormat = (typeof STATS_FORMATS)[number];

export const StatsReq = z.object({
  format: z.enum(STATS_FORMATS),
  teamA: Name,
  teamB: Name,
  playersA: Players,
  playersB: Players,
});
export type StatsReq = z.infer<typeof StatsReq>;

export const PlayerReq = z.object({
  name: Name,
  team: Name,
});
export type PlayerReq = z.infer<typeof PlayerReq>;

// ── model output ──────────────────────────────────────────────────────────────

/** A number in [min, max], coerced from a numeric string; anything else → null. */
export function num(min: number, max: number, int = false) {
  return z
    .unknown()
    .optional()
    .transform((v): number | null => {
      const n =
        typeof v === 'number'
          ? v
          : typeof v === 'string' && v.trim() !== ''
            ? Number(v.trim().replace(/,/g, ''))
            : NaN;
      if (!Number.isFinite(n) || n < min || n > max) return null;
      return int ? Math.round(n) : n;
    });
}
/** Counts (innings, runs, wickets, matches …): whole numbers ≥ 0, with a sanity ceiling. */
const count = num(0, 100_000, true);
const avg = num(0, 200);
const sr = num(0, 400);
const econ = num(0, 36);

/** A short string, or null. */
const text = (max: number) =>
  z
    .unknown()
    .optional()
    .transform((v): string | null => {
      if (typeof v === 'number' && Number.isFinite(v)) v = String(v);
      if (typeof v !== 'string') return null;
      const s = v.trim().slice(0, max);
      return s ? s : null;
    });

/** Keep only https:// links (same rule as the client's safeUrl). */
export function httpsUrl(v: unknown): string | null {
  if (typeof v !== 'string' || v.length > 2000) return null;
  try {
    const u = new URL(v);
    return u.protocol === 'https:' ? u.href : null;
  } catch {
    return null;
  }
}

const Source = z.object({ title: z.unknown().optional(), url: z.unknown() }).transform((s) => {
  const url = httpsUrl(s.url);
  return url ? { title: text(120).parse(s.title) ?? 'source', url } : null;
});

/**
 * A list where bad items are dropped rather than failing the whole reply.
 * (zod 4 rejects a missing key unless the schema is `.optional()` first, hence the
 * `.optional().transform(...)` pattern throughout — a missing field still becomes null.)
 */
function lenient<T extends z.ZodType>(item: T, max: number) {
  return z
    .unknown()
    .optional()
    .transform((v) => (Array.isArray(v) ? v : []))
    .transform((a) =>
      a
        .map((x) => item.safeParse(x))
        .flatMap((r) => (r.success && r.data != null ? [r.data as NonNullable<z.output<T>>] : []))
        .slice(0, max),
    );
}
export const Sources = lenient(Source, 8);

/** An object field that becomes null if it's missing or the wrong shape. */
const objOrNull = <T extends z.ZodType>(s: T) =>
  z
    .unknown()
    .optional()
    .transform((v) => {
      if (v == null || typeof v !== 'object' || Array.isArray(v)) return null;
      const r = s.safeParse(v);
      return r.success ? (r.data as z.output<T>) : null;
    });

const BowlType = z
  .unknown()
  .optional()
  .transform((v) => (v === 'pace' || v === 'spin' || v === 'none' ? v : null));

const PlayerStats = z.object({
  name: z.string().trim().min(1).max(80),
  type: BowlType,
  bat: objOrNull(z.object({ inns: count, runs: count, avg, sr })),
  bowl: objOrNull(z.object({ wkts: count, avg, econ })),
});

/** What /api/stats returns (shape the client's StatsReply expects). */
export const StatsOut = z.object({
  asOf: text(40),
  players: z.array(z.unknown()).transform((a) =>
    a
      .map((x) => PlayerStats.safeParse(x))
      .flatMap((r) => (r.success ? [r.data] : []))
      .slice(0, 2 * MAX_PLAYERS),
  ),
  h2h: objOrNull(z.object({ matches: count, aWins: count, bWins: count })),
  sources: Sources,
});
export type StatsOut = z.output<typeof StatsOut>;

const FormatRecord = z.object({
  format: z.string().trim().min(1).max(20),
  matches: count,
  runs: count,
  batAvg: avg,
  strikeRate: sr,
  highest: text(12),
  hundreds: count,
  fifties: count,
  wickets: count,
  bowlAvg: avg,
  economy: econ,
  bestBowling: text(12),
});

/** What /api/player returns (shape the client's PlayerRecord expects). */
export const PlayerOut = z.object({
  role: text(60),
  battingStyle: text(60),
  bowlingStyle: text(60),
  formats: z.array(z.unknown()).transform((a) =>
    a
      .map((x) => FormatRecord.safeParse(x))
      .flatMap((r) => (r.success ? [r.data] : []))
      .slice(0, 8),
  ),
  notable: lenient(text(200), 3),
  asOf: text(40),
  sources: Sources,
});
export type PlayerOut = z.output<typeof PlayerOut>;
