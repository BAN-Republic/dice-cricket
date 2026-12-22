/**
 * Full lookups through the Worker with a fake Anthropic API: validation, cache, limits,
 * and every upstream failure mode the client has to cope with.
 */
import { describe, expect, it, vi } from 'vitest';
import { handle } from '../../worker/app';
import { cite, fakeAnthropic, hang, message, status, text, type Reply } from './fake-anthropic';
import { fakeCtx, fakeEnv, fakeRateLimit, post } from './fake-env';

const statsReq = {
  format: 't20i',
  teamA: 'India',
  teamB: 'Australia',
  playersA: ['Virat Kohli', 'Jasprit Bumrah'],
  playersB: ['Pat Cummins'],
};

const statsJson = {
  asOf: '20 December 2026',
  players: [
    { name: 'Virat Kohli', type: 'none', bat: { inns: 117, runs: 4188, avg: 48.7, sr: 137 } },
    { name: 'Pat Cummins', type: 'pace', bowl: { wkts: 55, avg: '24.1', econ: 7.9 } },
  ],
  h2h: { matches: 32, aWins: 20, bWins: 11 },
  sources: [{ title: 'Cricinfo', url: 'https://www.espncricinfo.com/x' }],
};

const playerJson = {
  role: 'Batter',
  battingStyle: 'Right-hand bat',
  bowlingStyle: 'Legbreak',
  formats: [{ format: 'Test', matches: 116, runs: 10200, batAvg: 56.1 }],
  notable: ['Fastest to 10,000 Test runs for Australia'],
  asOf: '20 December 2026',
  sources: [],
};

const answer = (json: unknown, citations: unknown[] | null = null) =>
  message({ content: [text('Here you go:\n' + JSON.stringify(json), citations)] });

async function lookup(path: string, body: unknown, env = fakeEnv(), ...replies: Reply[]) {
  const api = fakeAnthropic(...replies);
  const ctx = fakeCtx();
  const res = await handle(post(path, body, { 'CF-Connecting-IP': '198.51.100.9' }), env, ctx, {
    ask: { fetch: api.fetch, timeoutMs: 200 },
  });
  await Promise.all(ctx.pending);
  return { res, api, env, json: (await res.json()) as any };
}

describe('/api/stats', () => {
  it('looks up, validates and returns stats', async () => {
    const { res, api, json } = await lookup('/api/stats', statsReq, fakeEnv(), answer(statsJson));
    expect(res.status).toBe(200);
    expect(res.headers.get('X-Cache')).toBe('miss');
    expect(json.players).toHaveLength(2);
    expect(json.players[1].bowl).toEqual({ wkts: 55, avg: 24.1, econ: 7.9 });
    expect(json.players[1].bat).toBeNull();
    expect(json.h2h).toEqual({ matches: 32, aWins: 20, bWins: 11 });
    // The server wrote the prompt from the names; the client sent no prompt.
    const prompt = api.calls[0].body.messages[0].content as string;
    expect(prompt).toContain('T20I career statistics');
    expect(prompt).toContain('India: Virat Kohli; Jasprit Bumrah');
  });

  it('a repeat request is a cache hit and costs nothing', async () => {
    const env = fakeEnv();
    await lookup('/api/stats', statsReq, env, answer(statsJson));
    const again = await lookup('/api/stats', { ...statsReq, teamA: ' India ' }, env);
    expect(again.res.status).toBe(200);
    expect(again.res.headers.get('X-Cache')).toBe('hit');
    expect(again.api.calls).toHaveLength(0);
    expect(again.json.players).toHaveLength(2);
    // Cache hits don't count against the daily limit either.
    const counter = [...env.CACHE.data.entries()].find(([k]) => k.endsWith(':global'));
    expect(counter?.[1].value).toBe('1');
  });

  it('uses the cited pages when the JSON has no sources', async () => {
    const { json } = await lookup(
      '/api/stats',
      statsReq,
      fakeEnv(),
      answer({ ...statsJson, sources: [{ url: 'javascript:alert(1)' }] }, [
        cite('https://stats.example/a', 'A'),
        cite('http://insecure.example/b', 'B'),
      ]),
    );
    expect(json.sources).toEqual([{ title: 'A', url: 'https://stats.example/a' }]);
  });

  it('hostile text in the reply is passed on as data only (the client escapes it)', async () => {
    const { json } = await lookup(
      '/api/stats',
      statsReq,
      fakeEnv(),
      answer({ ...statsJson, asOf: '<img src=x onerror=alert(1)>', players: [] }),
    );
    expect(json.asOf).toBe('<img src=x onerror=alert(1)>');
    expect(json.players).toEqual([]);
  });
});

describe('/api/player', () => {
  it('looks up a player record', async () => {
    const { res, api, json } = await lookup(
      '/api/player',
      { name: 'Steve Smith', team: 'Australia' },
      fakeEnv(),
      answer(playerJson, [cite('https://p.example/smith', 'Profile')]),
    );
    expect(res.status).toBe(200);
    expect(json.formats[0]).toMatchObject({ format: 'Test', runs: 10200, wickets: null });
    expect(json.sources).toEqual([{ title: 'Profile', url: 'https://p.example/smith' }]);
    expect(api.calls[0].body.messages[0].content).toContain(
      'career statistics of Steve Smith, the Australia cricketer',
    );
  });
});

describe('limits', () => {
  it('returns 429 once the visitor has used the daily limit', async () => {
    const env = fakeEnv({ DAILY_LIMIT: '1' });
    expect((await lookup('/api/stats', statsReq, env, answer(statsJson))).res.status).toBe(200);
    const second = await lookup('/api/player', { name: 'A', team: 'B' }, env);
    expect(second.res.status).toBe(429);
    expect(second.json.error).toBe('daily limit reached');
    expect(Number(second.res.headers.get('Retry-After'))).toBeGreaterThan(0);
    expect(second.api.calls).toHaveLength(0);
  });

  it('returns 429 when the global daily cap is reached', async () => {
    const env = fakeEnv({ GLOBAL_DAILY_LIMIT: '0' });
    const r = await lookup('/api/stats', statsReq, env);
    expect(r.res.status).toBe(429);
    expect(r.api.calls).toHaveLength(0);
  });

  it('returns 429 on a burst, before touching the cache', async () => {
    const env = fakeEnv({ RL: fakeRateLimit(0) });
    const r = await lookup('/api/stats', statsReq, env);
    expect(r.res.status).toBe(429);
    expect(r.res.headers.get('Retry-After')).toBe('60');
    expect(env.CACHE.gets).toBe(0);
  });
});

describe('upstream failures', () => {
  const quiet = () => vi.spyOn(console, 'error').mockImplementation(() => {});

  it.each([
    ['no JSON in the reply', message({ content: [text('Sorry, I could not find that.')] })],
    ['JSON without players', answer({ asOf: 'today' })],
    ['broken JSON', message({ content: [text('{"players": [ }')] })],
  ])('%s → 502, and nothing is cached', async (_label, reply) => {
    const env = fakeEnv();
    const { res } = await lookup('/api/stats', statsReq, env, reply);
    expect(res.status).toBe(502);
    expect([...env.CACHE.data.keys()].some((k) => k.startsWith('v1:'))).toBe(false);
  });

  it('a refusal → 502', async () => {
    const { res } = await lookup(
      '/api/stats',
      statsReq,
      fakeEnv(),
      message({ stop_reason: 'refusal', content: [] }),
    );
    expect(res.status).toBe(502);
  });

  it('a timeout → 504', async () => {
    const { res, json } = await lookup('/api/stats', statsReq, fakeEnv(), hang);
    expect(res.status).toBe(504);
    expect(json.error).toBe('lookup timed out');
  });

  it('Anthropic overloaded → 503, details not leaked', async () => {
    quiet();
    const { res, json } = await lookup('/api/stats', statsReq, fakeEnv(), status(529), status(529));
    expect(res.status).toBe(503);
    expect(JSON.stringify(json)).not.toMatch(/529|anthropic|sk-/i);
  });

  it('Anthropic rate-limits us → 503 (it is our quota, not the visitor’s)', async () => {
    quiet();
    const { res } = await lookup(
      '/api/player',
      { name: 'A', team: 'B' },
      fakeEnv(),
      status(429),
      status(429),
    );
    expect(res.status).toBe(503);
  });
});
