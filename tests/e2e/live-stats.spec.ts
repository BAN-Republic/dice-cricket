import { expect, test } from '@playwright/test';

test('live stats on: conditions show the loaded stats and source link; the client sends no prompt', async ({
  page,
}) => {
  let body: any = null;
  // Playwright tries the most recently added route first: catch-all goes first.
  await page.route('**/api/**', (r) => r.fulfill({ status: 503, json: { error: 'unavailable' } }));
  await page.route(/open-meteo\.com/, (r) => r.abort());
  await page.route('**/api/health', (r) => r.fulfill({ json: { stats: true } }));
  await page.route('**/api/stats', async (r) => {
    body = r.request().postDataJSON();
    await r.fulfill({
      json: {
        asOf: '1 December 2026',
        players: [
          {
            name: 'Jasprit Bumrah',
            type: 'pace',
            bat: null,
            bowl: { wkts: 100, avg: 18, econ: 6.4 },
          },
        ],
        h2h: { matches: 30, aWins: 18, bWins: 12 },
        sources: [
          { title: 'Example stats', url: 'https://stats.example/ind-aus' },
          { title: 'Bad link', url: 'javascript:alert(1)' },
        ],
      },
    });
  });

  await page.goto('/');
  await page.locator('[data-go="quick"]').first().click();
  await page.click('[data-id="IND"]');
  await page.click('[data-id="AUS"]');
  await page.click('#qs');

  await expect(page.locator('#md')).toContainText(/Latest stats loaded\s*for \d+ players?/, {
    timeout: 15_000,
  });
  const link = page.locator('#md a[href="https://stats.example/ind-aus"]');
  await expect(link).toHaveAttribute('rel', 'noopener');
  await expect(page.locator('#md a[href^="javascript:"]')).toHaveCount(0);
  expect(Object.keys(body).sort()).toEqual(['format', 'playersA', 'playersB', 'teamA', 'teamB']);
  expect(body.format).toBe('t20i');
});
