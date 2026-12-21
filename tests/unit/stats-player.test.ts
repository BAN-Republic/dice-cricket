import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { 'content-type': 'application/json' } });

async function load() {
  vi.resetModules(); // dc_live is read once at import
  const stats = await import('../../src/services/stats');
  const player = await import('../../src/services/player');
  const { teamObj } = await import('../../src/engine/teams');
  const { mkMatch } = await import('../../src/engine/match');
  const { S } = await import('../../src/state');
  return { ...stats, ...player, teamObj, mkMatch, S };
}

beforeEach(() => localStorage.clear());
afterEach(() => vi.unstubAllGlobals());

describe('stats service', () => {
  it('sends only a format enum and names (no prompt), and caches 24 h', async () => {
    const { liveStats, teamObj, mkMatch } = await load();
    const m = mkMatch(teamObj('intl', 'IND', 't20', 1), teamObj('intl', 'AUS', 't20', 0), {
      ov: 5,
      test: false,
      pro: false,
      diff: 'med',
      label: '',
    });
    const reply = { asOf: '21 December 2026', players: [{ name: 'Travis Head' }], sources: [] };
    const f = vi.fn(() => json(reply));
    vi.stubGlobal('fetch', f);
    await expect(liveStats(m)).resolves.toEqual(reply);
    await liveStats(m); // cached
    expect(f).toHaveBeenCalledTimes(1);
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/stats');
    const body = JSON.parse(init.body as string);
    expect(Object.keys(body).sort()).toEqual(['format', 'playersA', 'playersB', 'teamA', 'teamB']);
    expect(body.format).toBe('t20i');
    expect(body.teamA).toBe('India');
    expect(body.playersA.length).toBeGreaterThan(11); // human side sends the whole squad
    expect(body.playersB).toHaveLength(11); // AI side sends its XI
  });

  it.each([
    ['intl', 'IND', 'AUS', 'test', true, 'test'],
    ['intl', 'IND', 'AUS', 'odi', false, 'odi'], // ODI tournament
    ['intl', 'IND', 'AUS', 't20', false, 't20i'],
    ['ipl', 'CSK', 'MI', 't20', false, 't20'],
  ])('format for %s %s v %s (%s) is %s', async (pool, a, b, xk, test, want) => {
    const { statsFormat, teamObj, mkMatch, S } = await load();
    // fmtKey: 'odi' only inside an ODI-squad tournament (S.ctx === 'tour', S.T.xk === 'odi')
    if (xk === 'odi') Object.assign(S, { ctx: 'tour', T: { xk: 'odi' } });
    const m = mkMatch(teamObj(pool, a, xk, 0), teamObj(pool, b, xk, 0), {
      ov: test ? null : 5,
      test,
      pro: false,
      diff: 'med',
      label: '',
    });
    expect(statsFormat(m)).toBe(want);
  });

  it('rejects a reply without players[] as "bad" and does not cache it', async () => {
    const { liveStats, teamObj, mkMatch } = await load();
    const m = mkMatch(teamObj('intl', 'IND', 't20', 0), teamObj('intl', 'AUS', 't20', 0), {
      ov: 5,
      test: false,
      pro: false,
      diff: 'med',
      label: '',
    });
    vi.stubGlobal(
      'fetch',
      vi.fn(() => json({ nope: 1 })),
    );
    await expect(liveStats(m)).rejects.toMatchObject({ code: 'bad' });
    expect(localStorage.getItem('dc_live')).toBeNull();
  });
});

describe('player service', () => {
  it('posts {name, team} and caches the record under pc2:<name>', async () => {
    const { loadPlayer, cachedPlayer } = await load();
    const rec = { formats: [{ format: 'Test', matches: 10 }], sources: [] };
    const f = vi.fn(() => json(rec));
    vi.stubGlobal('fetch', f);
    expect(cachedPlayer('Joe Root')).toBeNull();
    await loadPlayer('Joe Root', 'England');
    expect(JSON.parse((f.mock.calls[0] as any)[1].body)).toEqual({
      name: 'Joe Root',
      team: 'England',
    });
    expect(cachedPlayer('Joe Root')).toEqual(rec);
  });

  it('passes rate limiting through as code rate_limited', async () => {
    const { loadPlayer } = await load();
    vi.stubGlobal(
      'fetch',
      vi.fn(() => json({ error: 'slow down' }, 429)),
    );
    await expect(loadPlayer('Joe Root', 'England')).rejects.toMatchObject({ code: 'rate_limited' });
  });
});

describe('srcLinks', () => {
  it('renders only https links, escaped, with rel=noopener', async () => {
    const { srcLinks } = await import('../../src/ui/sources');
    const html = srcLinks([
      { title: '<b>x</b>', url: 'https://a.example/1' },
      { title: 'js', url: 'javascript:alert(1)' },
      { title: 'http', url: 'http://plain.example' },
    ]);
    expect(html).toBe(
      '<a href="https://a.example/1" target="_blank" rel="noopener">&lt;b&gt;x&lt;/b&gt;</a>',
    );
  });
});
