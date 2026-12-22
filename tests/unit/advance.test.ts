/**
 * advance(): what happens when an innings ends, in limited-overs and Test matches.
 * Innings are closed at chosen scores (no balls bowled), so every branch is reached
 * deterministically.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { FOLLOW_ON } from '../../src/data/comps';
import { cur, decideFO, startInn } from '../../src/engine/match';
import { close, mk } from './engine-helpers';

beforeEach(() => localStorage.clear());

const limited = (ov = 5) => {
  const m = mk({ ov });
  startInn(m, 0, { ov });
  return m;
};

describe('limited overs', () => {
  it('sets the chase target and overs for the second innings', () => {
    const m = limited();
    close(m, 150, 4);
    const I = cur(m);
    expect([I.bat, I.tg, I.ov, I.sup]).toEqual([1, 151, 5, false]);
  });

  it('chasing side wins by wickets, with balls left', () => {
    const m = limited();
    close(m, 150, 4);
    expect(close(m, 151, 3, 27)).toBe('end');
    expect(m.res.w).toBe(1);
    expect(m.res.txt).toBe(`${m.t[1].n} won by 7 wickets (3 balls left)`);
  });

  it('chasing side wins off the last ball: no "balls left"', () => {
    const m = limited();
    close(m, 150, 4);
    close(m, 152, 9, 30);
    expect(m.res.txt).toBe(`${m.t[1].n} won by 1 wicket`);
  });

  it('defending side wins by runs', () => {
    const m = limited();
    close(m, 150, 4);
    close(m, 120, 10, 28);
    expect(m.res.w).toBe(0);
    expect(m.res.txt).toBe(`${m.t[0].n} won by 30 runs`);
    expect(m.res.potm).toBeDefined();
  });

  it('a tie goes to a Super Over: 1 over, 2 wickets, chasing side bats first', () => {
    const m = limited();
    close(m, 150, 4);
    expect(close(m, 150, 6)).toBeUndefined();
    expect(m.res).toBeNull();
    const I = cur(m);
    expect([I.sup, I.ov, I.mw, I.bat, I.rv]).toEqual([true, 1, 2, 1, 1]);
    expect(I.bats).toHaveLength(3); // best three batters only
    close(m, 12, 1, 6);
    expect([cur(m).bat, cur(m).tg]).toEqual([0, 13]);
  });

  it('Super Over: reaching the target wins it; falling short loses it', () => {
    const won = limited();
    close(won, 150);
    close(won, 150);
    close(won, 12, 1, 6);
    close(won, 13, 0, 4);
    expect(won.res.w).toBe(0);
    expect(won.res.txt).toBe(`${won.t[0].n} won the Super Over`);

    const lost = limited();
    close(lost, 150);
    close(lost, 150);
    close(lost, 12, 1, 6);
    close(lost, 9, 2, 5);
    expect(lost.res.w).toBe(1);
    expect(lost.res.txt).toBe(`${lost.t[1].n} won the Super Over`);
  });

  it('a tied Super Over means another; three tied Super Overs go to a bowl-out', () => {
    const m = limited();
    close(m, 150);
    close(m, 150);
    for (let so = 1; so <= 3; so++) {
      expect(m.res, `after ${so - 1} tied super overs`).toBeNull();
      const first = cur(m).bat;
      close(m, 10, 1, 6);
      close(m, 10, 1, 6);
      if (so < 3) {
        expect(m.so).toBe(so);
        // the side that batted second in the tied Super Over bats first in the next one
        expect(cur(m).bat).toBe(1 - first);
        expect(cur(m).sup).toBe(true);
      }
    }
    expect([0, 1]).toContain(m.res.w);
    expect(m.res.txt).toBe(`${m.t[m.res.w].n} won the bowl-out after three tied Super Overs!`);
  });
});

describe('Test matches', () => {
  const test = (h: [number, number] = [0, 0]) => {
    const m = mk({ test: true, h });
    startInn(m, 0, {});
    return m;
  };

  it('innings 2 follows innings 1 with no target', () => {
    const m = test();
    close(m, 400, 10);
    expect([cur(m).bat, cur(m).tg, cur(m).ov]).toEqual([1, null, null]);
  });

  it(`follow-on (lead ≥ ${FOLLOW_ON}): the AI enforces it`, () => {
    const m = test();
    close(m, 400, 10);
    close(m, 400 - FOLLOW_ON, 10);
    expect(m.inns).toHaveLength(3);
    expect(cur(m).bat).toBe(1);
    expect(m.foDone).toBe(true);
    expect(m.comm.some((c: any) => /enforce the follow-on/.test(c.t))).toBe(true);
  });

  it('follow-on: a human captain is asked, and may decline', () => {
    const m = test([1, 0]);
    close(m, 400, 10);
    expect(close(m, 250, 10)).toBe('fo');
    expect(m.pend).toEqual({ k: 'fo', team: 0, lead: 150 });
    decideFO(m, false);
    expect([m.pend, m.inns.length, cur(m).bat]).toEqual([null, 3, 0]);
  });

  it('no follow-on below the margin: the side that batted first bats again', () => {
    const m = test();
    close(m, 400, 10);
    close(m, 401 - FOLLOW_ON, 10);
    expect(cur(m).bat).toBe(0);
    expect(m.pend).toBeNull();
  });

  it('innings victory after the follow-on', () => {
    const m = test();
    close(m, 400, 10);
    close(m, 150, 10);
    close(m, 100, 10);
    expect(m.res.w).toBe(0);
    expect(m.res.txt).toBe(`${m.t[0].n} won by an innings and 150 runs`);
  });

  it('fourth innings: target, win by wickets, win by runs, tied Test', () => {
    const setup = () => {
      const m = test();
      close(m, 300, 10);
      close(m, 250, 10); // lead 50: no follow-on
      close(m, 200, 10); // set 251
      expect([cur(m).bat, cur(m).tg]).toEqual([1, 251]);
      return m;
    };
    const chased = setup();
    close(chased, 251, 6);
    expect(chased.res.txt).toBe(`${chased.t[1].n} won by 4 wickets`);

    const defended = setup();
    close(defended, 200, 10);
    expect(defended.res.txt).toBe(`${defended.t[0].n} won by 50 runs`);

    const tied = setup();
    close(tied, 250, 10);
    expect(tied.res.w).toBeNull();
    expect(tied.res.txt).toBe('Match TIED — only the third tied Test ever!');
  });

  it('a declared fourth innings one short of the target is a loss, not a tie', () => {
    const m = test();
    close(m, 300, 10);
    close(m, 250, 10);
    close(m, 200, 10);
    close(m, 250, 5, 300, { dec: true });
    expect(m.res.w).toBe(0);
  });

  it('time running out on day 5 is a draw', () => {
    const m = test();
    close(m, 500, 10);
    m.timeUp = true;
    close(m, 300, 4);
    expect(m.res.w).toBeNull();
    expect(m.res.txt).toBe('Match drawn — time ran out on day 5');
  });
});
