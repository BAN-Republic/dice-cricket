/**
 * localStorage helpers.
 *
 * store.get/set: JSON values; a missing or corrupt value reads as the default (legacy).
 * safeSet: every write goes through it. If storage is full, it drops the live-data cache
 * (`dc_live`: looked-up stats and weather, all re-fetchable) and tries once more, so
 * settings, records and tournament progress win over cached lookups. It never throws.
 */
export const LIVE_KEY = 'dc_live';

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
