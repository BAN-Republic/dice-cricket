/**
 * Caching and limits for the paid lookups.
 *
 * - Cache (KV `CACHE`): a validated reply is kept 24 h (stats) / 72 h (player) under a key
 *   that is the sha256 of the cleaned request, so a repeat request costs nothing.
 * - Burst limit (Rate Limiting binding `RL`): per IP, per minute. The binding only supports
 *   10 s or 60 s windows, so it can't express a daily limit by itself.
 * - Daily limits (KV counters with a TTL): per visitor (`DAILY_LIMIT`, default 20) and for
 *   everyone together (`GLOBAL_DAILY_LIMIT`, default 500) as a spend guard. Only lookups
 *   that reach Claude count. KV is eventually consistent, so under a burst from many
 *   locations a counter can overshoot by a few; the burst limit and the global cap bound it.
 *
 * IPs are never stored: counters are keyed by sha256(day + IP).
 */
export interface LimitEnv {
  CACHE: KVNamespace;
  RL?: RateLimit;
  DAILY_LIMIT?: string;
  GLOBAL_DAILY_LIMIT?: string;
}

export const CACHE_TTL = { stats: 24 * 3600, player: 72 * 3600 } as const;
export type Kind = keyof typeof CACHE_TTL;

const DEFAULT_DAILY = 20;
const DEFAULT_GLOBAL = 500;
/** Counters outlive their day a little so a late write can't resurrect a fresh counter. */
const COUNTER_TTL = 2 * 24 * 3600;
const CACHE_VERSION = 'v1';

export async function sha256(s: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((x) => x.toString(16).padStart(2, '0')).join('');
}

/** Same JSON for the same request whatever order its keys arrived in. */
function stable(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stable).join(',')}]`;
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    return `{${Object.keys(o)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stable(o[k])}`)
      .join(',')}}`;
  }
  return JSON.stringify(v);
}

export async function cacheKey(kind: Kind, req: unknown): Promise<string> {
  return `${CACHE_VERSION}:${kind}:${await sha256(stable(req))}`;
}

export async function cacheGet<T>(env: LimitEnv, key: string): Promise<T | null> {
  try {
    return await env.CACHE.get<T>(key, 'json');
  } catch {
    return null; // a corrupt or unreadable entry is just a miss
  }
}

export async function cachePut(env: LimitEnv, key: string, value: unknown, kind: Kind) {
  await env.CACHE.put(key, JSON.stringify(value), { expirationTtl: CACHE_TTL[kind] });
}

/** Per-IP burst limit. Without the binding (local dev without it) everything passes. */
export async function burstOk(env: LimitEnv, ip: string): Promise<boolean> {
  if (!env.RL) return true;
  const { success } = await env.RL.limit({ key: ip });
  return success;
}

const limitOf = (v: string | undefined, d: number) => {
  const n = Number.parseInt(v ?? '', 10);
  return Number.isFinite(n) && n >= 0 ? n : d;
};

export type DailyResult = { ok: true } | { ok: false; scope: 'visitor' | 'global' };

/**
 * Check and count one paid lookup against the visitor's and the global daily limit.
 * Call only on a cache miss, just before asking Claude.
 */
export async function takeDaily(env: LimitEnv, ip: string, now = new Date()): Promise<DailyResult> {
  const day = now.toISOString().slice(0, 10);
  const ipKey = `rl:${day}:${await sha256(`${day}|${ip}`)}`;
  const globalKey = `rl:${day}:global`;
  const [mine, all] = await Promise.all([env.CACHE.get(ipKey), env.CACHE.get(globalKey)]);
  const used = Number.parseInt(mine ?? '0', 10) || 0;
  const usedAll = Number.parseInt(all ?? '0', 10) || 0;
  if (usedAll >= limitOf(env.GLOBAL_DAILY_LIMIT, DEFAULT_GLOBAL))
    return { ok: false, scope: 'global' };
  if (used >= limitOf(env.DAILY_LIMIT, DEFAULT_DAILY)) return { ok: false, scope: 'visitor' };
  await Promise.all([
    env.CACHE.put(ipKey, String(used + 1), { expirationTtl: COUNTER_TTL }),
    env.CACHE.put(globalKey, String(usedAll + 1), { expirationTtl: COUNTER_TTL }),
  ]);
  return { ok: true };
}
