import { expect, test, type Page } from '@playwright/test';
import { mockApi, playToResult, setupToFirstBall } from './helpers';

test.beforeEach(async ({ page }) => {
  await mockApi(page);
});

/** Results recorded so far in the saved tournament (dc_tour). */
const savedResults = (page: Page) =>
  page.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('dc_tour') || 'null');
    return d
      ? d.T.fx.filter((f: any) => f.res).map((f: any) => `${f.a}-${f.b}:${f.res.txt}`)
      : null;
  });

test('IPL: simulate to my match, play it, and the tournament survives a refresh', async ({
  page,
  isMobile,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.locator('[data-go="comps"]').first().click();
  await page.click('[data-c="ipl"]');
  await page.click('[data-f="1"]');
  await page.click('[data-id="MI"]');
  await page.click('#tgo');

  await page.click('#hto'); // Simulate to my match
  await expect(page.locator('#hplay')).toBeVisible();
  const before = (await savedResults(page))!;
  await page.click('#hplay');
  await setupToFirstBall(page);
  await playToResult(page, isMobile);
  await page.click('#rb'); // back to the IPL hub

  const after = (await savedResults(page))!;
  expect(after.length).toBe(before.length + 1);
  expect(after.at(-1)).toMatch(/^(MI-|.*-MI:)/);

  await page.reload();
  expect(await savedResults(page)).toEqual(after);
  await page.locator('[data-go="comps"]').first().click();
  await expect(page.locator('#resume')).toBeVisible();
  await page.click('#resume');
  await expect(page.locator('#app')).toContainText('Indian Premier League');
  await expect(page.locator('#hnext, #hplay, #hto').first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('works with the API down: live stats unavailable message, no errors', async ({ page }) => {
  await page.unrouteAll();
  await page.route('**/api/**', (r) => r.abort());
  await page.route(/open-meteo\.com/, (r) => r.abort());
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.locator('[data-go="quick"]').first().click();
  await page.click('[data-id="IND"]');
  await page.click('[data-id="AUS"]');
  await page.click('#qs');
  await expect(page.locator('#md')).toContainText("Live player stats aren't available right now");
  expect(errors).toEqual([]);
});
