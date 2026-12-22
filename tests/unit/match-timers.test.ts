/**
 * Regression (found by the Phase 7.3 e2e run; legacy had the same bug): the last ball
 * queues innBreak() 900 ms later. Tapping "See result" and then Rematch or New match
 * inside that window replaced S.m, and the late timer read `cur(S.m).done` on a match
 * with no innings ("Cannot read properties of undefined (reading 'done')").
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('late match timers after Rematch / New match', () => {
  it('innBreak and showResult are no-ops when the match was replaced or cleared', async () => {
    const html = readFileSync(resolve(__dirname, '../../index.html'), 'utf8');
    document.body.innerHTML = html.slice(html.indexOf('<body>') + 6, html.indexOf('</body>'));
    const { S } = await import('../../src/state');
    const { mkMatch } = await import('../../src/engine/match');
    const { teamObj } = await import('../../src/engine/teams');
    const { innBreak, showResult } = await import('../../src/ui/screens/match');

    S.m = mkMatch(teamObj('intl', 'IND', 't20', 1), teamObj('intl', 'AUS', 't20', 0), {
      ov: 1,
      test: false,
    }); // a rematch before its toss: no innings yet
    expect(() => innBreak()).not.toThrow();
    expect(() => showResult()).not.toThrow();

    S.m = null; // after "New match"
    expect(() => innBreak()).not.toThrow();
    expect(() => showResult()).not.toThrow();
  });
});
