import { describe, expect, it } from 'vitest';
import { CACHE_TTL, burstOk, cacheGet, cacheKey, cachePut, takeDaily } from '../../worker/limits';
import { fakeEnv, fakeRateLimit } from './fake-env';

describe('cache', () => {
  it('keys on the request, whatever the key order', async () => {
    const a = await cacheKey('stats', { format: 'odi', teamA: 'A', playersA: ['x', 'y'] });
    const b = await cacheKey('stats', { playersA: ['x', 'y'], teamA: 'A', format: 'odi' });
    const c = await cacheKey('stats', { format: 'odi', teamA: 'A', playersA: ['y', 'x'] });
    expect(a).toBe(b);
    expect(a).not.toBe(c);
    expect(a).toMatch(/^v1:stats:[0-9a-f]{64}$/);
    expect(await cacheKey('player', { name: 'A' })).toMatch(/^v1:player:/);
  });

  it('stores with the right TTL and reads back', async () => {
    const env = fakeEnv();
    await cachePut(env, 'k1', { players: [] }, 'stats');
    await cachePut(env, 'k2', { formats: [] }, 'player');
    expect(env.CACHE.data.get('k1').ttl).toBe(CACHE_TTL.stats);
    expect(env.CACHE.data.get('k2').ttl).toBe(72 * 3600);
    expect(await cacheGet(env, 'k1')).toEqual({ players: [] });
    expect(await cacheGet(env, 'nope')).toBeNull();
  });

  it('treats a corrupt entry as a miss', async () => {
    const env = fakeEnv();
    env.CACHE.data.set('bad', { value: '{not json' });
    expect(await cacheGet(env, 'bad')).toBeNull();
  });
});

describe('burst limit', () => {
  it('uses the Rate Limiting binding per IP', async () => {
    const env = fakeEnv({ RL: fakeRateLimit(2) });
    expect(await burstOk(env, '1.1.1.1')).toBe(true);
    expect(await burstOk(env, '1.1.1.1')).toBe(true);
    expect(await burstOk(env, '1.1.1.1')).toBe(false);
    expect(await burstOk(env, '2.2.2.2')).toBe(true);
  });

  it('passes everything when the binding is absent', async () => {
    expect(await burstOk(fakeEnv({ RL: undefined }), 'x')).toBe(true);
  });
});

describe('daily limits', () => {
  const day = new Date('2026-12-22T10:00:00Z');

  it('allows DAILY_LIMIT lookups per visitor per day', async () => {
    const env = fakeEnv({ DAILY_LIMIT: '3' });
    for (let i = 0; i < 3; i++) expect(await takeDaily(env, '1.1.1.1', day)).toEqual({ ok: true });
    expect(await takeDaily(env, '1.1.1.1', day)).toEqual({ ok: false, scope: 'visitor' });
    expect(await takeDaily(env, '2.2.2.2', day)).toEqual({ ok: true });
    // A new day starts fresh.
    expect(await takeDaily(env, '1.1.1.1', new Date('2026-12-23T00:00:01Z'))).toEqual({ ok: true });
  });

  it('stops everyone at GLOBAL_DAILY_LIMIT', async () => {
    const env = fakeEnv({ DAILY_LIMIT: '100', GLOBAL_DAILY_LIMIT: '2' });
    expect((await takeDaily(env, 'a', day)).ok).toBe(true);
    expect((await takeDaily(env, 'b', day)).ok).toBe(true);
    expect(await takeDaily(env, 'c', day)).toEqual({ ok: false, scope: 'global' });
  });

  it('a limit of 0 turns lookups off; a bad value falls back to the default', async () => {
    expect((await takeDaily(fakeEnv({ GLOBAL_DAILY_LIMIT: '0' }), 'a', day)).ok).toBe(false);
    const env = fakeEnv({ DAILY_LIMIT: 'lots' });
    for (let i = 0; i < 20; i++) expect((await takeDaily(env, 'a', day)).ok).toBe(true);
    expect((await takeDaily(env, 'a', day)).ok).toBe(false);
  });

  it('never stores the IP itself', async () => {
    const env = fakeEnv();
    await takeDaily(env, '203.0.113.7', day);
    const keys = [...env.CACHE.data.keys()].join(' ');
    expect(keys).not.toContain('203.0.113.7');
    expect(keys).toContain('rl:2026-12-22:global');
    for (const v of env.CACHE.data.values()) expect(v.ttl).toBe(2 * 24 * 3600);
  });
});
