/** In-memory stand-ins for the Worker's bindings (KV, Rate Limiting, assets). */

export class MemoryKV {
  data = new Map<string, { value: string; ttl?: number }>();
  gets = 0;
  puts = 0;

  async get(key: string, type?: 'text' | 'json'): Promise<any> {
    this.gets++;
    const e = this.data.get(key);
    if (!e) return null;
    return type === 'json' ? JSON.parse(e.value) : e.value;
  }

  async put(key: string, value: string, opts?: { expirationTtl?: number }) {
    this.puts++;
    if (opts?.expirationTtl !== undefined && opts.expirationTtl < 60) {
      throw new Error('KV expirationTtl must be at least 60');
    }
    this.data.set(key, { value, ttl: opts?.expirationTtl });
  }
}

/** A Rate Limiting binding that allows `limit` calls per key (no time window in tests). */
export function fakeRateLimit(limit: number) {
  const seen = new Map<string, number>();
  return {
    seen,
    async limit({ key }: { key: string }) {
      const n = (seen.get(key) ?? 0) + 1;
      seen.set(key, n);
      return { success: n <= limit };
    },
  };
}

export function fakeAssets() {
  const calls: string[] = [];
  return {
    calls,
    async fetch(req: Request) {
      calls.push(new URL(req.url).pathname);
      return new Response('<!doctype html><title>Dice Cricket</title>', {
        headers: { 'content-type': 'text/html' },
      });
    },
  };
}

export function fakeEnv(over: Record<string, unknown> = {}) {
  const CACHE = new MemoryKV();
  const RL = fakeRateLimit(1000);
  const ASSETS = fakeAssets();
  return {
    CACHE,
    RL,
    ASSETS,
    ANTHROPIC_API_KEY: 'sk-test',
    DAILY_LIMIT: '20',
    GLOBAL_DAILY_LIMIT: '500',
    ...over,
  } as any;
}

export const ORIGIN = 'https://dicecricket.example';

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
