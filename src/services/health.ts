/**
 * Is the live-stats backend available? Asked once (GET /api/health → {stats: boolean})
 * at boot and remembered for the session. Replaces the legacy canStats() check and the
 * pasted-in stats-helper URL.
 *
 * Never throws: no backend, a static host, a timeout or `stats: false` all mean
 * "use the built-in ratings", and the game works fully either way.
 */
import { apiGet } from './api';

const TIMEOUT_MS = 5_000;
let known: boolean | null = null;
let pending: Promise<boolean> | null = null;

export function checkHealth(): Promise<boolean> {
  if (!pending) {
    pending = apiGet<{ stats?: unknown }>('/api/health', { timeoutMs: TIMEOUT_MS })
      .then((r) => r?.stats === true)
      .catch(() => false)
      .then((ok) => (known = ok));
  }
  return pending;
}

/** Synchronous answer for rendering: false until the health check has said yes. */
export const statsAvailable = (): boolean => known === true;
