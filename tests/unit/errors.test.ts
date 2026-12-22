/**
 * Phase 6.6: corrupt saved data never stops the game loading, and an unexpected error
 * shows a toast (or, before anything is on screen, a recovery panel) — never a blank page.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { store } from '../../src/core/storage';
import { fixRec } from '../../src/state';
import { installErrorHandlers, safeBoot, showErrorToast } from '../../src/ui/errors';

beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = '<main id="app"></main>';
});
afterEach(() => vi.restoreAllMocks());

describe('corrupt saved data', () => {
  it('store.obj reads anything but a plain object as {}', () => {
    for (const bad of ['null', '5', '"str"', '[1,2]', '{broken', 'true']) {
      localStorage.setItem('dc_x', bad);
      expect(store.obj('dc_x'), bad).toEqual({});
    }
    localStorage.setItem('dc_x', '{"a":1}');
    expect(store.obj('dc_x')).toEqual({ a: 1 });
  });

  it('fixRec resets wrongly typed record fields and keeps good ones', () => {
    const r: Record<string, any> = {
      played: '7',
      wins: 3,
      losses: null,
      trophies: 'x',
      tot: 5,
      bat: { v: 120, d: 'x' },
      pl: [],
    };
    fixRec(r);
    expect(r).toEqual({
      played: 0,
      wins: 3,
      losses: 0,
      trophies: [],
      tot: null,
      bat: { v: 120, d: 'x' },
    });
  });

  it('the game modules load with garbage in every saved key', async () => {
    for (const k of ['dc_set', 'dc_rec', 'dc_live', 'dc_tour']) localStorage.setItem(k, 'null');
    vi.resetModules();
    const st = await import('../../src/state');
    const cache = await import('../../src/services/cache');
    const tour = await import('../../src/services/tour-save');
    expect(st.REC.trophies).toEqual([]);
    expect(st.SET.snd).toBe(true);
    expect(cache.lcGet('anything', 1)).toBeNull();
    expect(tour.loadTour()).toBeNull();
  });
});

describe('error UI', () => {
  it('shows one toast at a time, with Reload and Dismiss', () => {
    document.querySelector('#app')!.innerHTML = '<p>game</p>';
    showErrorToast();
    showErrorToast();
    const t = document.querySelectorAll('.errtoast');
    expect(t).toHaveLength(1);
    expect(t[0].getAttribute('role')).toBe('alert');
    (t[0].querySelector('[data-a="close"]') as HTMLButtonElement).click();
    expect(document.querySelector('.errtoast')).toBeNull();
    showErrorToast();
    expect(document.querySelector('.errtoast')).not.toBeNull();
  });

  it('an error after the game is on screen shows the toast; benign noise does not', () => {
    installErrorHandlers();
    document.querySelector('#app')!.innerHTML = '<p>game</p>';
    window.dispatchEvent(
      new ErrorEvent('error', { message: 'ResizeObserver loop limit exceeded' }),
    );
    expect(document.querySelector('.errtoast')).toBeNull();
    window.dispatchEvent(new ErrorEvent('error', { message: 'x is undefined' }));
    expect(document.querySelector('.errtoast')).not.toBeNull();
    expect(document.querySelector('#app p')!.textContent).toBe('game');
  });

  it('an error before anything rendered shows the recovery panel', () => {
    window.dispatchEvent(new ErrorEvent('error', { message: 'module failed' }));
    expect(document.querySelector('#app .bootfail')).not.toBeNull();
  });

  it('safeBoot: a failing first render shows the panel; Start fresh keeps settings and records', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const reload = vi.fn();
    vi.stubGlobal('location', { ...location, reload });
    for (const k of ['dc_set', 'dc_rec', 'dc_live', 'dc_tour']) localStorage.setItem(k, '{}');
    safeBoot(() => {
      throw new Error('boom');
    });
    const fresh = document.querySelector('#app [data-a="fresh"]') as HTMLButtonElement;
    expect(fresh).not.toBeNull();
    fresh.click();
    expect(reload).toHaveBeenCalledOnce();
    expect(Object.keys(localStorage).sort()).toEqual(['dc_rec', 'dc_set']);
    vi.unstubAllGlobals();
  });
});
