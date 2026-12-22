import { beforeEach, describe, expect, it } from 'vitest';
import { seed } from '../../src/core/rng';
import { COMPS } from '../../src/data/comps';
import { newTour, nextFx, simFx } from '../../src/engine/tournament';
import { TOUR_KEY, TOUR_VERSION, loadTour, saveTour } from '../../src/services/tour-save';

const comp = (id: string) => COMPS.find((c: any) => c.id === id);

function ipl() {
  return newTour(comp('ipl'), { ov: 2, test: false, mine: ['MI'] });
}

beforeEach(() => {
  localStorage.clear();
  saveTour(null);
});

describe('tournament save', () => {
  it('round-trips a tournament in progress', () => {
    seed(7);
    const T = ipl();
    simFx(T, nextFx(T));
    simFx(T, nextFx(T));
    saveTour(T);
    const raw = JSON.parse(localStorage.getItem(TOUR_KEY)!);
    expect(raw.v).toBe(TOUR_VERSION);
    const back = loadTour();
    expect(back).toEqual(JSON.parse(JSON.stringify(T)));
    expect(back.fx.filter((f: any) => f.res)).toHaveLength(2);
  });

  it('a loaded tournament plays on to a champion', () => {
    seed(11);
    saveTour(newTour(comp('ct'), { ov: 1, test: false, mine: [] }));
    const T = loadTour();
    let f;
    let n = 0;
    while ((f = nextFx(T)) && n++ < 200) simFx(T, f);
    expect(T.stage).toBe('done');
    expect(typeof T.champ === 'string' || T.champ === null).toBe(true);
  });

  it('clears the save when the tournament ends or is quit', () => {
    saveTour(ipl());
    expect(localStorage.getItem(TOUR_KEY)).not.toBeNull();
    saveTour(null);
    expect(localStorage.getItem(TOUR_KEY)).toBeNull();
  });

  it.each([
    ['broken JSON', '{"v":1,"T":'],
    ['an older version', JSON.stringify({ v: 0, T: {} })],
    ['an unknown competition', JSON.stringify({ v: 1, T: { cid: 'nope', fx: [], ids: [] } })],
    ['not an object', '"hello"'],
  ])('drops %s instead of crashing', (_label, raw) => {
    localStorage.setItem(TOUR_KEY, raw);
    expect(loadTour()).toBeNull();
    expect(localStorage.getItem(TOUR_KEY)).toBeNull();
  });

  it('never throws when storage is full', () => {
    const T = ipl();
    const orig = Storage.prototype.setItem;
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError');
    };
    try {
      expect(() => saveTour(T)).not.toThrow();
    } finally {
      Storage.prototype.setItem = orig;
    }
  });
});
