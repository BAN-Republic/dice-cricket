/**
 * Tournament progress survives a refresh: the tournament state (S.T: fixtures, results,
 * table, form, chosen XIs) is plain data, saved to localStorage under `dc_tour` with a
 * schema version. Saved on every screen render, every hub render and after each played
 * fixture; cleared when the player quits or starts a new tournament (S.T becomes null).
 *
 * A saved tournament that doesn't look right (old version, unknown competition, broken
 * JSON) is dropped rather than crashing the game.
 */
import { COMPS } from '../data/comps';
import { POOLS } from '../data/pools';
import { safeSet } from '../core/storage';

export const TOUR_KEY = 'dc_tour';
export const TOUR_VERSION = 1;

let last = '';

/** Save the tournament, or clear the save when there is none. Never throws. */
export function saveTour(T: any): void {
  try {
    if (!T) {
      if (last !== 'null') localStorage.removeItem(TOUR_KEY);
      last = 'null';
      return;
    }
    const json = JSON.stringify({ v: TOUR_VERSION, T });
    if (json === last) return; // nothing changed since the last save
    if (safeSet(TOUR_KEY, json)) last = json;
  } catch {
    // Storage full or unavailable: the game carries on; progress just isn't kept.
  }
}

function looksValid(T: any): boolean {
  return (
    !!T &&
    typeof T === 'object' &&
    COMPS.some((c: any) => c.id === T.cid) &&
    Object.prototype.hasOwnProperty.call(POOLS, T.pool) &&
    Array.isArray(T.fx) &&
    Array.isArray(T.ids) &&
    Array.isArray(T.groups) &&
    T.human != null &&
    typeof T.human === 'object' &&
    T.tab != null &&
    typeof T.tab === 'object' &&
    T.fx.every((f: any) => f && typeof f.a === 'string' && typeof f.b === 'string')
  );
}

/** The saved tournament, or null (and the bad save removed) if there is none usable. */
export function loadTour(): any | null {
  let raw: string | null;
  try {
    raw = localStorage.getItem(TOUR_KEY);
  } catch {
    return null;
  }
  if (!raw) return null;
  try {
    const d = JSON.parse(raw);
    if (d && d.v === TOUR_VERSION && looksValid(d.T)) {
      last = raw;
      return d.T;
    }
  } catch {
    // fall through: corrupt save
  }
  try {
    localStorage.removeItem(TOUR_KEY);
  } catch {
    // ignore
  }
  return null;
}
