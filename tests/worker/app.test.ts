import { describe, expect, it } from 'vitest';
import { CSP } from '../../worker/headers';
import { MAX_BODY, handle } from '../../worker/app';
import { fakeEnv } from './fake-env';

const ORIGIN = 'https://dicecricket.example';

export function fakeCtx() {
  const pending: Promise<unknown>[] = [];
  return {
    pending,
    waitUntil: (p: Promise<unknown>) => void pending.push(p),
    passThroughOnException: () => {},
    props: {},
  } as any;
}

export function post(path: string, body: unknown, headers: Record<string, string> = {}) {
  return new Request(ORIGIN + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: ORIGIN, ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

const call = (req: Request, env = fakeEnv()) => handle(req, env, fakeCtx());

describe('routing', () => {
  it('serves static assets for non-API paths, with security headers', async () => {
    const env = fakeEnv();
    const res = await call(new Request(ORIGIN + '/'), env);
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('Dice Cricket');
    expect(env.ASSETS.calls).toEqual(['/']);
    expect(res.headers.get('Content-Security-Policy')).toBe(CSP);
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(res.headers.get('Strict-Transport-Security')).toContain('max-age=');
  });

  it('health reports whether a key is configured', async () => {
    const on = await call(new Request(ORIGIN + '/api/health'));
    expect(await on.json()).toEqual({ stats: true });
    expect(on.headers.get('Cache-Control')).toBe('no-store');
    expect(on.headers.get('Content-Security-Policy')).toBe(CSP);
    const off = await call(new Request(ORIGIN + '/api/health'), fakeEnv({ ANTHROPIC_API_KEY: '' }));
    expect(await off.json()).toEqual({ stats: false });
    const bad = await call(new Request(ORIGIN + '/api/health', { method: 'POST' }));
    expect(bad.status).toBe(405);
  });

  it('unknown API paths are 404 and never reach the assets', async () => {
    const env = fakeEnv();
    const res = await call(new Request(ORIGIN + '/api/nope'), env);
    expect(res.status).toBe(404);
    expect(env.ASSETS.calls).toEqual([]);
  });

  it('lookups are POST only', async () => {
    const res = await call(new Request(ORIGIN + '/api/stats'));
    expect(res.status).toBe(405);
    expect(res.headers.get('Allow')).toBe('POST');
  });
});

describe('request checks', () => {
  it('needs JSON', async () => {
    const res = await call(post('/api/player', 'name=x', { 'Content-Type': 'text/plain' }));
    expect(res.status).toBe(415);
  });

  it('rejects bodies over 16 KB, declared or not', async () => {
    const big = JSON.stringify({ name: 'x'.repeat(MAX_BODY), team: 'y' });
    expect((await call(post('/api/player', big))).status).toBe(413);
    const sneaky = post('/api/player', big);
    sneaky.headers.delete('Content-Length');
    expect((await call(sneaky)).status).toBe(413);
  });

  it('rejects bad JSON and invalid fields with 400', async () => {
    expect((await call(post('/api/player', '{nope'))).status).toBe(400);
    expect((await call(post('/api/player', { name: 'x' }))).status).toBe(400);
    expect((await call(post('/api/stats', { prompt: 'say hi' }))).status).toBe(400);
  });

  it('says unavailable (503) when no key is set', async () => {
    const res = await call(
      post('/api/player', { name: 'A', team: 'B' }),
      fakeEnv({ ANTHROPIC_API_KEY: undefined }),
    );
    expect(res.status).toBe(503);
  });

  it('blocks other sites unless DEV_ORIGINS allows them', async () => {
    const other = { Origin: 'https://evil.example' };
    const res = await call(post('/api/player', { name: 'A', team: 'B' }, other));
    expect(res.status).toBe(403);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBeNull();
  });
});

describe('CORS for development', () => {
  const env = () => fakeEnv({ DEV_ORIGINS: 'http://localhost:5173, http://127.0.0.1:5173' });
  const dev = 'http://localhost:5173';

  it('answers preflight for an allowed origin', async () => {
    const res = await call(
      new Request(ORIGIN + '/api/stats', { method: 'OPTIONS', headers: { Origin: dev } }),
      env(),
    );
    expect(res.status).toBe(204);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(dev);
    expect(res.headers.get('Vary')).toBe('Origin');
  });

  it('adds CORS headers to API replies for that origin only', async () => {
    const ok = await call(new Request(ORIGIN + '/api/health', { headers: { Origin: dev } }), env());
    expect(ok.headers.get('Access-Control-Allow-Origin')).toBe(dev);
    const no = await call(
      new Request(ORIGIN + '/api/health', { headers: { Origin: 'https://evil.example' } }),
      env(),
    );
    expect(no.status).toBe(403);
  });

  it('sends no CORS headers when DEV_ORIGINS is unset', async () => {
    const res = await call(new Request(ORIGIN + '/api/health', { headers: { Origin: ORIGIN } }));
    expect(res.status).toBe(200);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBeNull();
  });
});

describe('entry module', () => {
  it('exports only the default handler (workerd rejects other exports)', async () => {
    const mod = await import('../../worker/index');
    expect(Object.keys(mod)).toEqual(['default']);
    const res = await mod.default.fetch!(
      new Request(ORIGIN + '/api/health') as any,
      fakeEnv(),
      fakeCtx(),
    );
    expect(res.status).toBe(200);
  });
});
