import { expect, type Page } from '@playwright/test';

/** Live stats switched off (as with no API key); weather lookups fail offline. */
export async function mockApi(page: Page) {
  // Playwright tries the most recently added route first, so the catch-all goes first.
  await page.route('**/api/**', (r) => r.fulfill({ status: 503, json: { error: 'unavailable' } }));
  await page.route('**/api/health', (r) => r.fulfill({ json: { stats: false } }));
  await page.route(/open-meteo\.com/, (r) => r.abort());
}

/** Click the first of these that is visible and enabled; returns its selector. */
export async function clickFirst(page: Page, sels: string[]) {
  for (const s of sels) {
    const el = page.locator(s).first();
    if (
      (await el.count()) &&
      (await el.isVisible()) &&
      // isEnabled waits for the element; it may have just been re-rendered away
      (await el.isEnabled({ timeout: 500 }).catch(() => false))
    ) {
      // Short timeout: a window can open over the target between the check and the
      // click (e.g. the result over "See result"); the caller's loop just looks again.
      const ok = await el.click({ timeout: 2000 }).then(
        () => true,
        () => false,
      );
      if (ok) return s;
    }
  }
  return null;
}

/** From the conditions screen to the first ball: conditions, Best XI, toss, bat first. */
export async function setupToFirstBall(page: Page) {
  for (let i = 0; i < 30; i++) {
    if (await page.locator('body.inmatch').count()) return;
    const did = await clickFirst(page, [
      '#cskip',
      '#cgo',
      '#sqbest:has-text("★")',
      '#sqok:not([disabled])',
      '#md [data-c="H"]',
      '#md [data-b="bat"]',
      '#tgo',
    ]);
    await page.waitForTimeout(did === '#md [data-c="H"]' ? 3000 : 400);
  }
  await expect(page.locator('body.inmatch')).toHaveCount(1);
}

/** Buttons in windows between balls: over summary, innings break, follow-on, DRS … */
const CONTINUE = ['#nx', '#osgo', '#cbrk', '#cres', '#fy', '#drsw'];

/**
 * Play the match to its result. Desktop uses the keyboard (A/D/L to bat, Space to bowl);
 * touch devices tap the same controls.
 */
export async function playToResult(page: Page, touch: boolean) {
  const keys = ['KeyA', 'KeyD', 'KeyL', 'KeyA'];
  for (let i = 0; i < 400; i++) {
    if (await page.locator('#rr, #rb').first().isVisible()) return i;
    if (await clickFirst(page, CONTINUE)) {
      await page.waitForTimeout(300);
      continue;
    }
    // A window we don't handle is open (result, toss …): never send keys into it —
    // Space would press its focused button (e.g. Rematch).
    if (await page.locator('#ov.on').count()) {
      // Picking a bowler: the strongest is listed first and has focus.
      if (await page.locator('#md .prow').first().isVisible()) {
        if (touch) await clickFirst(page, ['#md .prow']);
        else await page.keyboard.press('Enter');
      }
      await page.waitForTimeout(250);
      continue;
    }
    const batting = await page.locator('.btn.shot').first().isVisible();
    if (touch)
      await clickFirst(page, batting ? ['.btn.shot[data-shot="att"]'] : ['#pickb', '#bowl']);
    else await page.keyboard.press(batting ? keys[i % keys.length] : 'Space');
    await page.waitForTimeout(250);
  }
  throw new Error('match did not reach a result');
}
