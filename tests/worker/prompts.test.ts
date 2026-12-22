import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FORMAT_LABEL, playerPrompt, statsPrompt, today } from '../../worker/prompts';
import { StatsReq } from '../../worker/schemas';

const legacyWorker = readFileSync(new URL('../../legacy/worker.js', import.meta.url), 'utf8');
const legacyIndex = readFileSync(new URL('../../legacy/index.html', import.meta.url), 'utf8');

/** Pull a template literal out of legacy source and fill its ${…} slots. */
function legacyTemplate(src: string, start: string, vars: Record<string, string>): string {
  const i = src.indexOf(start);
  expect(i, `legacy text "${start}" not found`).toBeGreaterThan(-1);
  const end = src.indexOf('`', i);
  return src.slice(i, end).replace(/\$\{([^}]+)\}/g, (_, e: string) => {
    expect(vars, `no value for \${${e}}`).toHaveProperty(e);
    return vars[e];
  });
}

describe('prompts', () => {
  it('stats prompt is word-for-word the legacy Worker prompt', () => {
    const req = StatsReq.parse({
      format: 'odi',
      teamA: 'India',
      teamB: 'Australia',
      playersA: ['Virat Kohli', 'Jasprit Bumrah'],
      playersB: ['Pat Cummins'],
    });
    const want = legacyTemplate(legacyWorker, 'You are a cricket statistician.', {
      today: '1 March 2026',
      format: 'ODI',
      teamA: 'India',
      teamB: 'Australia',
      "playersA.join('; ')": 'Virat Kohli; Jasprit Bumrah',
      "playersB.join('; ')": 'Pat Cummins',
    });
    expect(statsPrompt(req, '1 March 2026')).toBe(want);
  });

  it('format labels match legacy FORMATS', () => {
    for (const label of Object.values(FORMAT_LABEL)) expect(legacyWorker).toContain(`'${label}'`);
  });

  it('player prompt is word-for-word the legacy playerCard() prompt', () => {
    const want = legacyTemplate(legacyIndex, 'Use web search for the latest career statistics of', {
      'p.n': 'Steve Smith',
      team: 'Australia',
      'today()': '1 March 2026',
    });
    expect(playerPrompt({ name: 'Steve Smith', team: 'Australia' }, '1 March 2026')).toBe(want);
  });

  it('formats today like legacy (en-GB long date)', () => {
    expect(today(new Date(Date.UTC(2026, 11, 22, 12)))).toBe('22 December 2026');
  });
});
