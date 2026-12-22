/**
 * A fake Anthropic Messages API for Worker tests: queue replies, then inspect the requests.
 * No network, no key.
 */
export interface FakeCall {
  url: string;
  headers: Headers;
  body: any;
}

export type Reply = Record<string, unknown> | ((signal?: AbortSignal | null) => Promise<Response>);

export function message(over: Record<string, unknown> = {}) {
  return {
    id: 'msg_test',
    type: 'message',
    role: 'assistant',
    model: 'claude-sonnet-5-6',
    content: [{ type: 'text', text: '{"ok":true}', citations: null }],
    stop_reason: 'end_turn',
    stop_details: null,
    stop_sequence: null,
    container: null,
    usage: { input_tokens: 10, output_tokens: 10 },
    ...over,
  };
}

export const text = (t: string, citations: unknown[] | null = null) => ({
  type: 'text',
  text: t,
  citations,
});

export const cite = (url: string, title = 'Page') => ({
  type: 'web_search_result_location',
  url,
  title,
  cited_text: '…',
  encrypted_index: 'x',
});

/** Build a fake fetch that answers each call with the next queued reply. */
export function fakeAnthropic(...replies: Reply[]) {
  const calls: FakeCall[] = [];
  const queue = [...replies];
  const fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const req = new Request(input, init);
    calls.push({ url: req.url, headers: req.headers, body: await req.clone().json() });
    const next = queue.shift();
    if (!next) throw new Error('fake Anthropic: no reply queued');
    if (typeof next === 'function') return next(init?.signal);
    return Response.json(next, { headers: { 'request-id': 'req_test' } });
  }) as typeof globalThis.fetch;
  return { fetch, calls, pending: () => queue.length };
}

/** A reply that never comes (until the request is aborted). */
export const hang = (signal?: AbortSignal | null) =>
  new Promise<Response>((_, reject) => {
    signal?.addEventListener('abort', () => reject(signal.reason ?? new Error('aborted')));
  });

export const status =
  (code: number, body: unknown = { type: 'error', error: { type: 'x' } }) =>
  async () =>
    Response.json(body, { status: code, headers: { 'retry-after-ms': '1' } });
