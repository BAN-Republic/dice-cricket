// @vitest-environment node
/**
 * The hand-written service worker (src/sw.js), run against an in-memory Cache Storage
 * and a fake network: which requests it handles, and from where.
 */
import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';

const ORIGIN = 'https://dc.example';
const SRC = readFileSync(new URL('../../src/sw.js', import.meta.url), 'utf8')
  .replace("'__SW_VERSION__'", '"v2"')
  .replace('__SW_PRECACHE__', '["/", "/assets/app.js"]');

function boot(net: (url: string) => Response | Promise<Response>) {
  const store = new Map<string, Map<string, Response>>();
  const key = (r: string | Request) => new URL(typeof r === 'string' ? r : r.url, ORIGIN).href;
  const open = async (name: string) => {
    if (!store.has(name)) store.set(name, new Map());
    const m = store.get(name)!;
    return {
      put: async (r: string | Request, res: Response) => void m.set(key(r), res),
      addAll: async (urls: string[]) => {
        for (const u of urls) m.set(key(u), await net(key(u)));
      },
      keys: async () => [...m.keys()],
    };
  };
  const caches = {
    open,
    keys: async () => [...store.keys()],
    delete: async (n: string) => store.delete(n),
    match: async (r: string | Request) => {
      for (const m of store.values()) {
        const hit = m.get(key(r));
        if (hit) return hit.clone();
      }
      return undefined;
    },
  };
  const handlers: Record<string, (e: any) => void> = {};
  const self = {
    location: new URL(ORIGIN),
    clients: { claim: vi.fn(async () => {}) },
    addEventListener: (t: string, fn: (e: any) => void) => (handlers[t] = fn),
  };
  const fetch = vi.fn(async (r: Request) => {
    const res = await net(r.url);
    // Cache-API rules: only same-origin "basic" responses are stored by the worker.
    Object.defineProperty(res, 'type', { value: 'basic' });
    return res;
  });
  new Function('self', 'caches', 'fetch', SRC)(self, caches, fetch);

  async function lifecycle(type: string) {
    let p: Promise<unknown> = Promise.resolve();
    handlers[type]({ waitUntil: (x: Promise<unknown>) => (p = x) });
    await p;
  }
  async function request(path: string, init: { method?: string; mode?: string } = {}) {
    let out: Promise<Response> | undefined;
    const req = {
      url: new URL(path, ORIGIN).href,
      method: init.method ?? 'GET',
      mode: init.mode ?? 'cors',
    };
    handlers.fetch({
      request: req,
      respondWith: (r: Promise<Response>) => (out = Promise.resolve(r)),
    });
    return out ? await out : 'not handled';
  }
  return { store, fetch, lifecycle, request };
}

const ok = (body: string) => new Response(body, { status: 200 });

describe('service worker', () => {
  it('precaches the shell on install and drops older versions on activate', async () => {
    const sw = boot((u) => ok('net:' + u));
    sw.store.set('dc-shell-v1', new Map());
    sw.store.set('other-cache', new Map());
    await sw.lifecycle('install');
    await sw.lifecycle('activate');
    expect([...sw.store.keys()].sort()).toEqual(['dc-shell-v2', 'other-cache']);
    expect([...sw.store.get('dc-shell-v2')!.keys()]).toEqual([
      ORIGIN + '/',
      ORIGIN + '/assets/app.js',
    ]);
  });

  it('never handles /api, POSTs or other origins', async () => {
    const sw = boot((u) => ok(u));
    expect(await sw.request('/api/health')).toBe('not handled');
    expect(await sw.request('/api/stats', { method: 'POST' })).toBe('not handled');
    expect(await sw.request('https://api.open-meteo.com/v1/forecast')).toBe('not handled');
    expect(sw.fetch).not.toHaveBeenCalled();
  });

  it('serves the cached shell for page loads when offline', async () => {
    let online = true;
    const sw = boot((u) => {
      if (!online) throw new TypeError('offline');
      return ok('page ' + u);
    });
    await sw.lifecycle('install');
    online = false;
    const res = await sw.request('/?seed=1', { mode: 'navigate' });
    expect(await (res as Response).text()).toBe(`page ${ORIGIN}/`);
  });

  it('only a load of "/" refreshes the cached shell', async () => {
    const sw = boot((u) => ok('body ' + u));
    await sw.request('/robots.txt', { mode: 'navigate' });
    expect(sw.store.get('dc-shell-v2')?.get(ORIGIN + '/')).toBeUndefined();
    await sw.request('/', { mode: 'navigate' });
    expect(
      await sw.store
        .get('dc-shell-v2')!
        .get(ORIGIN + '/')!
        .text(),
    ).toBe(`body ${ORIGIN}/`);
  });

  it('serves hashed assets and fonts cache-first', async () => {
    const sw = boot((u) => ok('net ' + u));
    await sw.lifecycle('install');
    sw.fetch.mockClear();
    const res = (await sw.request('/assets/app.js')) as Response;
    expect(await res.text()).toBe(`net ${ORIGIN}/assets/app.js`);
    expect(sw.fetch).not.toHaveBeenCalled();
    await sw.request('/fonts/inter-latin-ext-400-normal.woff2');
    expect(sw.fetch).toHaveBeenCalledTimes(1);
    await sw.request('/fonts/inter-latin-ext-400-normal.woff2');
    expect(sw.fetch).toHaveBeenCalledTimes(1);
  });
});
