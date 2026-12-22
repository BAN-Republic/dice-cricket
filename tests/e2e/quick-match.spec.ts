import { expect, test } from '@playwright/test';
import { mockApi, playToResult, setupToFirstBall } from './helpers';

test.beforeEach(async ({ page }) => {
  await mockApi(page);
});

test('quick 1-over match vs AI: toss, Best XI, play to a result, rematch, records', async ({
  page,
  isMobile,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.locator('[data-go="quick"]').first().click();
  await page.selectOption('select[data-q="fmt"]', '1');
  await page.click('[data-id="IND"]');
  await page.click('[data-id="AUS"]');
  await page.click('#qs');

  await setupToFirstBall(page);
  await expect(page.locator('#bug')).toBeVisible();
  await playToResult(page, isMobile);

  const result = page.locator('#app');
  await expect(result).toContainText(/won|tied|TIED/);
  await page.click('#rr'); // Rematch: same teams, straight to a new toss
  await expect(page.locator('#md [data-c="H"]')).toBeVisible();

  // Records counts the match played against the AI. Leaving the rematch asks first.
  await page.evaluate(() => (document.querySelector('[data-go="records"]') as HTMLElement).click());
  await page.click('#lgo');
  await expect(page.locator('.rc', { hasText: 'Matches played' }).locator('b')).toHaveText('1');
  expect(errors).toEqual([]);
});
