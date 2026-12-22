import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_MODEL, UpstreamError, askClaude, extractJson } from '../../worker/anthropic';
import { cite, fakeAnthropic, hang, message, status, text } from './fake-anthropic';

const env = { ANTHROPIC_API_KEY: 'sk-test' };

async function kindOf(p: Promise<unknown>): Promise<string> {
  try {
    await p;
    return 'ok';
  } catch (e) {
    expect(e).toBeInstanceOf(UpstreamError);
    return (e as UpstreamError).kind;
  }
}

afterEach(() => vi.restoreAllMocks());

describe('askClaude', () => {
  it('sends one web-search request with fallbacks and returns text + cited sources', async () => {
    const api = fakeAnthropic(
      message({
        content: [
          text('Here: {"players":[', [
            cite('https://a.example/1', 'A'),
            cite('https://a.example/1'),
          ]),
          text(']}', [cite('https://b.example/2', '')]),
        ],
      }),
    );
    const r = await askClaude(env, 'PROMPT', { fetch: api.fetch });
    expect(r.text).toBe('Here: {"players":[]}');
    expect(r.sources).toEqual([
      { title: 'A', url: 'https://a.example/1' },
      { title: 'source', url: 'https://b.example/2' },
    ]);

    const [c] = api.calls;
    expect(new URL(c.url).pathname).toBe('/v1/messages');
    // SDK 1.x sends the key as a bearer token.
    expect(c.headers.get('authorization')).toBe('Bearer sk-test');
    expect(c.headers.get('anthropic-beta')).toContain('server-side-fallback-2026-07-01');
    expect(c.body).toMatchObject({
      model: DEFAULT_MODEL,
      fallbacks: 'default',
      messages: [{ role: 'user', content: 'PROMPT' }],
      tools: [{ type: 'web_search_20260318', name: 'web_search', max_uses: 6 }],
      output_config: { effort: 'medium' },
    });
    expect(c.body).not.toHaveProperty('thinking');
    expect(c.body).not.toHaveProperty('container');
  });

  it('uses MODEL from env and skips fallbacks for models without them', async () => {
    const api = fakeAnthropic(message());
    await askClaude({ ...env, MODEL: 'claude-haiku-5-5' }, 'P', { fetch: api.fetch });
    expect(api.calls[0].body.model).toBe('claude-haiku-5-5');
    expect(api.calls[0].body).not.toHaveProperty('fallbacks');
    expect(api.calls[0].headers.get('anthropic-beta')).toBeNull();
  });

  it('resumes pause_turn with the paused content unchanged and the container id', async () => {
    const paused = [
      { type: 'server_tool_use', id: 'srv_1', name: 'web_search', input: { query: 'q' } },
    ];
    const api = fakeAnthropic(
      message({
        stop_reason: 'pause_turn',
        content: paused,
        container: { id: 'ctr_1', expires_at: 'x' },
      }),
      message({ stop_reason: 'pause_turn', content: paused, container: null }),
      message({ content: [text('{"done":1}', [cite('https://c.example/')])] }),
    );
    const r = await askClaude(env, 'P', { fetch: api.fetch });
    expect(r.text).toBe('{"done":1}');
    expect(api.calls).toHaveLength(3);
    expect(api.calls[0].body).not.toHaveProperty('container');
    expect(api.calls[1].body.container).toBe('ctr_1');
    // A later response without a container keeps the id we have.
    expect(api.calls[2].body.container).toBe('ctr_1');
    expect(api.calls[2].body.messages).toEqual([
      { role: 'user', content: 'P' },
      { role: 'assistant', content: paused },
      { role: 'assistant', content: paused },
    ]);
  });

  it('gives up after 3 resumes', async () => {
    const p = message({ stop_reason: 'pause_turn', content: [] });
    const api = fakeAnthropic(p, p, p, p, p);
    expect(await kindOf(askClaude(env, 'P', { fetch: api.fetch }))).toBe('unavailable');
    expect(api.calls).toHaveLength(4);
  });

  it('reports a refusal that the fallback chain did not rescue', async () => {
    const api = fakeAnthropic(
      message({
        stop_reason: 'refusal',
        stop_details: { type: 'refusal', category: 'cyber' },
        content: [],
      }),
    );
    expect(await kindOf(askClaude(env, 'P', { fetch: api.fetch }))).toBe('refused');
  });

  it('times out', async () => {
    const api = fakeAnthropic(hang);
    expect(await kindOf(askClaude(env, 'P', { fetch: api.fetch, timeoutMs: 50 }))).toBe('timeout');
  });

  it('maps API errors to unavailable after one retry, without leaking details', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const api = fakeAnthropic(status(529), status(529));
    expect(await kindOf(askClaude(env, 'P', { fetch: api.fetch }))).toBe('unavailable');
    expect(api.calls).toHaveLength(2);
    expect(JSON.stringify(log.mock.calls)).not.toContain('sk-test');
  });

  it('does not retry a bad request', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const api = fakeAnthropic(status(400));
    expect(await kindOf(askClaude(env, 'P', { fetch: api.fetch }))).toBe('unavailable');
    expect(api.calls).toHaveLength(1);
  });

  it('needs a key', async () => {
    const api = fakeAnthropic();
    expect(await kindOf(askClaude({}, 'P', { fetch: api.fetch }))).toBe('unavailable');
    expect(api.calls).toHaveLength(0);
  });
});

describe('extractJson', () => {
  it('finds the object between the first { and the last }', () => {
    expect(extractJson('Sure! ```json\n{"a":{"b":1}}\n``` done')).toEqual({ a: { b: 1 } });
    expect(extractJson('no json here')).toBeNull();
    expect(extractJson('{"broken": }')).toBeNull();
    expect(extractJson('')).toBeNull();
  });
});
