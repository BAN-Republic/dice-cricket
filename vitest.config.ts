import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    passWithNoTests: true,
    projects: [
      {
        test: {
          name: 'app',
          // The engine and UI code touch `document`/`localStorage`; jsdom covers both.
          environment: 'jsdom',
          include: [
            'tests/unit/**/*.test.ts',
            'tests/parity/**/*.test.ts',
            'tests/stats/**/*.test.ts',
          ],
        },
      },
      {
        test: {
          // Worker code runs in Node with an in-memory env (KV, rate limiter) and a mocked
          // Anthropic API. @cloudflare/vitest-pool-workers doesn't support Vitest 5 yet.
          name: 'worker',
          environment: 'node',
          include: ['tests/worker/**/*.test.ts'],
        },
      },
    ],
  },
});
