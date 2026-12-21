import { afterEach, describe, expect, it, vi } from 'vitest';

async function load() {
  vi.resetModules(); // the answer is memoised per page load
  return import('../../src/services/health');
}
const reply = (body: string, type = 'application/json', status = 200) =>
  new Response(body, { status, headers: { 'content-type': type } });

afterEach(() => vi.unstubAllGlobals());

describe('health', () => {
  it('is available only when the API says {stats: true}', async () => {
    const { checkHealth, statsAvailable } = await load();
    vi.stubGlobal(
      'fetch',
      vi.fn(() => reply('{"stats":true}')),
    );
    expect(statsAvailable()).toBe(false); // unknown until answered
    await expect(checkHealth()).resolves.toBe(true);
    expect(statsAvailable()).toBe(true);
  });

  it.each([
    ['stats false', () => reply('{"stats":false}')],
    ['stats as a string', () => reply('{"stats":"yes"}')],
    ['static host 404', () => reply('not found', 'text/plain', 404)],
    ['SPA fallback page', () => reply('<!doctype html>', 'text/html')],
    ['server error', () => reply('{}', 'application/json', 500)],
    ['network down', () => Promise.reject(new TypeError('Failed to fetch'))],
  ])('falls back to built-in ratings on %s (never throws)', async (_n, impl) => {
    const { checkHealth, statsAvailable } = await load();
    vi.stubGlobal('fetch', vi.fn(impl));
    await expect(checkHealth()).resolves.toBe(false);
    expect(statsAvailable()).toBe(false);
  });

  it('asks only once per page load', async () => {
    const { checkHealth } = await load();
    const f = vi.fn(() => reply('{"stats":true}'));
    vi.stubGlobal('fetch', f);
    await Promise.all([checkHealth(), checkHealth()]);
    await checkHealth();
    expect(f).toHaveBeenCalledTimes(1);
    expect((f.mock.calls[0] as unknown as [string])[0]).toBe('/api/health');
  });
});
