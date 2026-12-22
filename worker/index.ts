/**
 * The Dice Cricket Worker: the game's static files and its small API on one origin.
 *
 *   GET  /api/health  → { stats: boolean }  (is a Claude key configured?)
 *   POST /api/stats   → live career stats + head-to-head for a match   (StatsReq → StatsOut)
 *   POST /api/player  → one player's career record                    (PlayerReq → PlayerOut)
 *   anything else     → static assets (dist/)
 *
 * A lookup: validate → burst limit → KV cache (hit = free) → daily limits → Claude with web
 * search → extract + validate the JSON → cache → reply. The client never sends a prompt.
 * CORS only when DEV_ORIGINS is set (local development against another port).
 */
import { UpstreamError, askClaude, extractJson, type AskOptions } from './anthropic';
import { secure } from './headers';
import { type Kind, burstOk, cacheGet, cacheKey, cachePut, takeDaily } from './limits';
import { playerPrompt, statsPrompt } from './prompts';
import { PlayerOut, PlayerReq, Sources, StatsOut, StatsReq } from './schemas';

export interface Env {
  ASSETS: Fetcher;
  CACHE: KVNamespace;
  RL?: RateLimit;
  ANTHROPIC_API_KEY?: string;
  MODEL?: string;
  DAILY_LIMIT?: string;
  GLOBAL_DAILY_LIMIT?: string;
  /** Comma-separated origins allowed to call /api cross-origin (development only). */
  DEV_ORIGINS?: string;
}

export const MAX_BODY = 16 * 1024;

type Json = Record<string, unknown>;

/** Dependencies tests can replace (the fetch the Anthropic SDK uses). */
export interface Deps {
  ask?: AskOptions;
}

export default {
  fetch: (req: Request, env: Env, ctx: ExecutionContext) => handle(req, env, ctx),
} satisfies ExportedHandler<Env>;

export async function handle(req: Request, env: Env, ctx: ExecutionContext, deps: Deps = {}) {
  const url = new URL(req.url);
  if (!url.pathname.startsWith('/api/')) return secure(await env.ASSETS.fetch(req));

  const cors = corsHeaders(req, env);
  const reply = (body: Json, status = 200, extra: Record<string, string> = {}) =>
    secure(Response.json(body, { status }), {
      'Cache-Control': 'no-store',
      ...cors,
      ...extra,
    });

  // A browser on another site may not use the API (unless allowed for development).
  const origin = req.headers.get('Origin');
  if (origin && origin !== url.origin && !cors['Access-Control-Allow-Origin']) {
    return reply({ error: 'forbidden' }, 403);
  }
  if (req.method === 'OPTIONS' && cors['Access-Control-Allow-Origin']) {
    return secure(new Response(null, { status: 204 }), cors);
  }

  if (url.pathname === '/api/health') {
    if (req.method !== 'GET' && req.method !== 'HEAD')
      return reply({ error: 'GET only' }, 405, { Allow: 'GET, HEAD' });
    return reply({ stats: Boolean(env.ANTHROPIC_API_KEY) });
  }

  const kind: Kind | null =
    url.pathname === '/api/stats' ? 'stats' : url.pathname === '/api/player' ? 'player' : null;
  if (!kind) return reply({ error: 'not found' }, 404);
  if (req.method !== 'POST') return reply({ error: 'POST only' }, 405, { Allow: 'POST' });
  if (!/^application\/json\b/i.test(req.headers.get('Content-Type') ?? '')) {
    return reply({ error: 'JSON only' }, 415);
  }
  const raw = await readBody(req, MAX_BODY);
  if (raw === null) return reply({ error: 'request too large' }, 413);
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return reply({ error: 'bad JSON' }, 400);
  }

  const parsed = (kind === 'stats' ? StatsReq : PlayerReq).safeParse(body);
  if (!parsed.success) return reply({ error: 'invalid request' }, 400);
  if (!env.ANTHROPIC_API_KEY) return reply({ error: 'live data is not configured' }, 503);

  const ip = req.headers.get('CF-Connecting-IP') ?? 'anon';
  if (!(await burstOk(env, ip)))
    return reply({ error: 'too many requests' }, 429, { 'Retry-After': '60' });

  const key = await cacheKey(kind, parsed.data);
  const hit = await cacheGet<Json>(env, key);
  if (hit) return reply(hit, 200, { 'X-Cache': 'hit' });

  const daily = await takeDaily(env, ip);
  if (!daily.ok) {
    return reply(
      {
        error:
          daily.scope === 'visitor' ? 'daily limit reached' : 'live data is resting until tomorrow',
      },
      429,
      { 'Retry-After': String(secondsToMidnightUtc()) },
    );
  }

  const prompt =
    kind === 'stats'
      ? statsPrompt(parsed.data as StatsReq)
      : playerPrompt(parsed.data as PlayerReq);
  try {
    const out = await askClaude(env, prompt, deps.ask);
    const json = extractJson(out.text);
    const valid = (kind === 'stats' ? StatsOut : PlayerOut).safeParse(json);
    if (!valid.success) return reply({ error: 'could not read the answer' }, 502);
    const data: Json = { ...valid.data };
    // No usable sources in the JSON → use the pages Claude cited (legacy behaviour).
    if (!(data.sources as unknown[]).length) data.sources = Sources.parse(out.sources).slice(0, 4);
    ctx.waitUntil(cachePut(env, key, data, kind));
    return reply(data, 200, { 'X-Cache': 'miss' });
  } catch (e) {
    if (e instanceof UpstreamError) {
      if (e.kind === 'timeout') return reply({ error: 'lookup timed out' }, 504);
      if (e.kind === 'unavailable') return reply({ error: 'lookup unavailable' }, 503);
      return reply({ error: 'could not read the answer' }, 502);
    }
    console.error('lookup failed', e instanceof Error ? e.name : typeof e);
    return reply({ error: 'lookup failed' }, 500);
  }
}

function corsHeaders(req: Request, env: Env): Record<string, string> {
  const allowed = (env.DEV_ORIGINS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const origin = req.headers.get('Origin') ?? '';
  if (!allowed.length || !allowed.includes(origin)) return {};
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'content-type',
    'Access-Control-Max-Age': '600',
    Vary: 'Origin',
  };
}

/** The body as text, or null if it is larger than `max` bytes (checked while reading). */
async function readBody(req: Request, max: number): Promise<string | null> {
  const declared = Number(req.headers.get('Content-Length'));
  if (Number.isFinite(declared) && declared > max) return null;
  if (!req.body) return '';
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) {
    all.set(c, at);
    at += c.byteLength;
  }
  return new TextDecoder().decode(all);
}

function secondsToMidnightUtc(now = new Date()): number {
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  return Math.max(60, Math.ceil((next - now.getTime()) / 1000));
}
