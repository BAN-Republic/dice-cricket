/**
 * Talks to the game's own backend (`/api/*`, served by the same Cloudflare Worker as the
 * site, so no CORS and no URL to configure). `VITE_API_BASE` can point elsewhere in dev.
 *
 * Every failure becomes an `ApiError` whose `code` is one of:
 *   - `rate_limited` — the server said 429 (per-IP or global daily cap reached);
 *   - `unavailable`  — network error, timeout, 5xx, or no backend at all;
 *   - `bad`          — the request was rejected (4xx) or the reply wasn't the JSON we expect.
 * The UI only needs `code` (legacy code already branches on `e.code === 'rate_limited'`).
 * If the caller's own AbortSignal fires, the AbortError is re-thrown unchanged.
 */

export type ApiErrorCode = 'rate_limited' | 'unavailable' | 'bad';

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status?: number;
  constructor(code: ApiErrorCode, message: string, status?: number) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

const BASE: string = import.meta.env.VITE_API_BASE ?? '';
/** Live lookups use web search server-side and can take a while; the Worker itself stops at 60 s. */
export const DEFAULT_TIMEOUT_MS = 75_000;

interface CallOpts {
  signal?: AbortSignal;
  timeoutMs?: number;
}

/** One signal that fires on the caller's abort or on the timeout, whichever comes first. */
function withTimeout(signal: AbortSignal | undefined, ms: number) {
  const ctl = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    ctl.abort();
  }, ms);
  const onAbort = () => ctl.abort(signal?.reason);
  if (signal) {
    if (signal.aborted) ctl.abort(signal.reason);
    else signal.addEventListener('abort', onAbort, { once: true });
  }
  return {
    signal: ctl.signal,
    timedOut: () => timedOut,
    done: () => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
    },
  };
}

async function call<T>(
  method: 'GET' | 'POST',
  path: string,
  body: unknown,
  opts: CallOpts,
): Promise<T> {
  const t = withTimeout(opts.signal, opts.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(BASE + path, {
      method,
      headers:
        method === 'POST'
          ? { 'content-type': 'application/json', accept: 'application/json' }
          : { accept: 'application/json' },
      body: method === 'POST' ? JSON.stringify(body) : undefined,
      signal: t.signal,
      credentials: 'same-origin',
    });
  } catch (e) {
    t.done();
    if (opts.signal?.aborted) throw e; // the caller cancelled: not an API failure
    throw new ApiError('unavailable', t.timedOut() ? 'Request timed out' : 'Network error');
  }
  try {
    if (res.status === 429) throw new ApiError('rate_limited', 'Rate limited', 429);
    if (res.status >= 500)
      throw new ApiError('unavailable', `Server error ${res.status}`, res.status);
    // A static host with no backend answers 404 (or the SPA page): treat as "no API here".
    if (res.status === 404) throw new ApiError('unavailable', 'No API at this address', 404);
    if (!res.ok) throw new ApiError('bad', `Request rejected (${res.status})`, res.status);
    if (!/^application\/json\b/i.test(res.headers.get('content-type') ?? '')) {
      throw new ApiError('unavailable', 'Reply was not JSON (no API at this address?)', res.status);
    }
    try {
      return (await res.json()) as T;
    } catch {
      throw new ApiError('bad', 'Reply was not valid JSON', res.status);
    }
  } catch (e) {
    if (opts.signal?.aborted && !(e instanceof ApiError)) throw e;
    if (e instanceof ApiError) throw e;
    throw new ApiError(
      t.timedOut() ? 'unavailable' : 'bad',
      t.timedOut() ? 'Request timed out' : 'Unreadable reply',
    );
  } finally {
    t.done();
  }
}

export function apiGet<T>(path: string, opts: CallOpts = {}): Promise<T> {
  return call<T>('GET', path, undefined, opts);
}

export function apiPost<T>(
  path: string,
  body: unknown,
  signal?: AbortSignal,
  timeoutMs?: number,
): Promise<T> {
  return call<T>('POST', path, body, { signal, timeoutMs });
}
