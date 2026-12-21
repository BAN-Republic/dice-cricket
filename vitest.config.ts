import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // The engine and UI code touch `document`/`localStorage`; jsdom covers both.
    environment: 'jsdom',
    include: ['tests/unit/**/*.test.ts', 'tests/parity/**/*.test.ts'],
    // tests/worker gets its own Workers-pool project in Phase 4; tests/e2e is Playwright.
    exclude: ['node_modules', 'dist', 'legacy', 'tests/e2e/**', 'tests/worker/**'],
    passWithNoTests: true,
  },
});
