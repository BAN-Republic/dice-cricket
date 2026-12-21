import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, apiGet, apiPost } from '../../src/services/api';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

function mockFetch(impl: (url: string, init: RequestInit) => Promise<Response> | Response) {
  const f = vi.fn(impl);
  vi.stubGlobal('fetch', f);
  return f;
}

async function codeOf(p: Promise<unknown>) {
  try {
    await p;
  } catch (e) {
    return e instanceof ApiError ? e.code : `not ApiError: ${(e as Error).name}`;
  }
  return 'resolved';
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('apiPost', () => {
  it('posts JSON to the same origin and returns the parsed reply', async () => {
    const f = mockFetch(() => json({ ok: 1 }));
    await expect(apiPost('/api/stats', { a: 1 })).resolves.toEqual({ ok: 1 });
    const [url, init] = f.mock.calls[0];
    expect(url).toBe('/api/stats');
    expect(init.method).toBe('POST');
    expect(init.body).toBe('{"a":1}');
    expect((init.headers as Record<string, string>)['content-type']).toBe('application/json');
  });

  it.each([
    [429, 'rate_limited'],
    [500, 'unavailable'],
    [502, 'unavailable'],
    [504, 'unavailable'],
    [404, 'unavailable'],
    [400, 'bad'],
    [413, 'bad'],
  ])('maps HTTP %i to %s', async (status, code) => {
    mockFetch(() => json({ error: 'x' }, status));
    expect(await codeOf(apiPost('/api/x', {}))).toBe(code);
  });

  it('treats a non-JSON reply (static host / SPA fallback) as unavailable', async () => {
    mockFetch(
      () =>
        new Response('<!doctype html>', { status: 200, headers: { 'content-type': 'text/html' } }),
    );
    expect(await codeOf(apiPost('/api/x', {}))).toBe('unavailable');
  });

  it('treats malformed JSON as bad', async () => {
    mockFetch(
      () => new Response('{nope', { status: 200, headers: { 'content-type': 'application/json' } }),
    );
    expect(await codeOf(apiPost('/api/x', {}))).toBe('bad');
  });

  it('treats a network failure as unavailable', async () => {
    mockFetch(() => Promise.reject(new TypeError('Failed to fetch')));
    expect(await codeOf(apiPost('/api/x', {}))).toBe('unavailable');
  });

  it('times out as unavailable', async () => {
    mockFetch(
      (_u, init) =>
        new Promise((_ok, bad) =>
          init.signal!.addEventListener('abort', () =>
            bad(new DOMException('aborted', 'AbortError')),
          ),
        ),
    );
    expect(await codeOf(apiPost('/api/x', {}, undefined, 20))).toBe('unavailable');
  });

  it("re-throws the caller's own abort unchanged", async () => {
    mockFetch(
      (_u, init) =>
        new Promise((_ok, bad) =>
          init.signal!.addEventListener('abort', () =>
            bad(new DOMException('aborted', 'AbortError')),
          ),
        ),
    );
    const ctl = new AbortController();
    const p = apiPost('/api/x', {}, ctl.signal, 10_000);
    ctl.abort();
    expect(await codeOf(p)).toBe('not ApiError: AbortError');
  });
});

describe('apiGet', () => {
  it('GETs without a body', async () => {
    const f = mockFetch(() => json({ stats: true }));
    await expect(apiGet('/api/health')).resolves.toEqual({ stats: true });
    expect(f.mock.calls[0][1].method).toBe('GET');
    expect(f.mock.calls[0][1].body).toBeUndefined();
  });
});
