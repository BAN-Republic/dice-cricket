/**
 * Client-side cache for live lookups, persisted in localStorage under `dc_live`
 * (legacy key, kept so returning players keep their cache). Entries expire by age
 * (hours, per call site: weather 1 h, match stats 24 h, player records 72 h) and the
 * store keeps at most 80 entries, oldest first out — exactly as in legacy.
 */
import { store } from '../core/storage';

interface Entry {
  t: number; // saved at (ms)
  v: unknown;
}

const KEY = 'dc_live';
const MAX = 80;
const LC: Record<string, Entry> = store.get(KEY, {});

export function lcGet<T = any>(k: string, hours: number): T | null {
  const e = LC[k];
  return e && Date.now() - e.t < hours * 3600e3 ? (e.v as T) : null;
}

export function lcSet(k: string, v: unknown): void {
  LC[k] = { t: Date.now(), v };
  const ks = Object.keys(LC);
  while (ks.length > MAX) delete LC[ks.shift()!];
  store.set(KEY, LC);
}
