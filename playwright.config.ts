import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests (Phase 7.3) against the production build served by `vite preview`.
 * The API is mocked per test with page.route (tests/e2e/helpers.ts), and Open-Meteo is
 * blocked, so runs are offline and deterministic in what they check.
 */
const PORT = 4173;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  timeout: 120_000,
  use: {
    baseURL: `http://localhost:${PORT}`,
    reducedMotion: 'reduce',
    // The service worker is covered by tests/unit/sw.test.ts; here it would only add
    // caching between tests.
    serviceWorkers: 'block',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `npx vite build --logLevel warn && npx vite preview --port ${PORT} --strictPort`,
    port: PORT,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
