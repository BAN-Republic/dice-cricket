/**
 * localStorage helpers.
 *
 * store.get/set: JSON values; a missing or corrupt value reads as the default (legacy).
 * store.obj: for keys that must hold an object (settings, records, caches): anything
 *   else — `null`, a number, an array, broken JSON — reads as {} instead of crashing.
 * safeSet: every write goes through it. If storage is full, it drops the live-data cache
 * (`dc_live`: looked-up stats and weather, all re-fetchable) and tries once more, so
 * settings, records and tournament progress win over cached lookups. It never throws.
 */
export const LIVE_KEY = 'dc_live';
/** Tournament in progress (Phase 5.3, services/tour-save.ts). */
export const TOUR_KEY = 'dc_tour';

export function safeSet(k: string, s: string): boolean {
  try {
    localStorage.setItem(k, s);
    return true;
  } catch {
    if (k === LIVE_KEY) return false;
    try {
      localStorage.removeItem(LIVE_KEY);
      localStorage.setItem(k, s);
      return true;
    } catch {
      return false;
    }
  }
}

const store = {
  get(k: string, d?: any): any {
    try {
      const v = localStorage.getItem(k);
      return v ? JSON.parse(v) : d;
    } catch {
      return d;
    }
  },
  obj(k: string): Record<string, any> {
    const v = store.get(k);
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  },
  set(k: string, v: unknown): boolean {
    let s: string;
    try {
      s = JSON.stringify(v);
    } catch {
      return false;
    }
    return safeSet(k, s);
  },
};

export { store };
