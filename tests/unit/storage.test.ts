import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LIVE_KEY, safeSet, store } from '../../src/core/storage';
import { MAX_PLAYERS, capPlayers } from '../../src/engine/records';

/** Simulate a small storage quota (in characters) on top of jsdom's localStorage. */
function withQuota(limit: number) {
  const orig = Storage.prototype.setItem;
  Storage.prototype.setItem = function (this: Storage, k: string, v: string) {
    let used = 0;
    for (let i = 0; i < this.length; i++) {
      const key = this.key(i)!;
      if (key !== k) used += key.length + (this.getItem(key) ?? '').length;
    }
    if (used + k.length + v.length > limit) throw new DOMException('full', 'QuotaExceededError');
    orig.call(this, k, v);
  };
  return () => (Storage.prototype.setItem = orig);
}

let restore: (() => void) | null = null;
beforeEach(() => localStorage.clear());
afterEach(() => {
  restore?.();
  restore = null;
});

describe('quota-safe storage', () => {
  it('reads defaults for missing or corrupt values', () => {
    expect(store.get('dc_x', 5)).toBe(5);
    localStorage.setItem('dc_x', '{broken');
    expect(store.get('dc_x', 'd')).toBe('d');
  });

  it('when full, drops the live-data cache to save records', () => {
    localStorage.setItem(LIVE_KEY, 'x'.repeat(800));
    restore = withQuota(1000);
    expect(store.set('dc_rec', { big: 'y'.repeat(500) })).toBe(true);
    expect(localStorage.getItem(LIVE_KEY)).toBeNull();
    expect(store.get('dc_rec').big).toHaveLength(500);
  });

  it('never drops anything else, and never throws', () => {
    localStorage.setItem('dc_set', 's'.repeat(900));
    restore = withQuota(1000);
    expect(safeSet('dc_rec', 'r'.repeat(500))).toBe(false);
    expect(localStorage.getItem('dc_set')).toHaveLength(900);
    // A cache write that doesn't fit just fails; it never evicts other keys.
    expect(safeSet(LIVE_KEY, 'l'.repeat(500))).toBe(false);
    expect(localStorage.getItem('dc_set')).toHaveLength(900);
  });
});

describe('player records cap', () => {
  it('keeps the most recently played players', () => {
    const pl: Record<string, any> = {};
    for (let i = 0; i < MAX_PLAYERS + 40; i++) pl[`P${i}`] = { m: 1, lp: i };
    pl.Legacy = { m: 9 }; // a record from before the cap (no lp) goes first
    capPlayers(pl, MAX_PLAYERS);
    expect(Object.keys(pl)).toHaveLength(MAX_PLAYERS);
    expect(pl.Legacy).toBeUndefined();
    expect(pl.P39).toBeUndefined();
    expect(pl.P40).toBeDefined();
    expect(pl[`P${MAX_PLAYERS + 39}`]).toBeDefined();
  });

  it('leaves a small list alone', () => {
    const pl = { A: { lp: 1 }, B: {} };
    capPlayers(pl, MAX_PLAYERS);
    expect(Object.keys(pl)).toEqual(['A', 'B']);
  });
});
