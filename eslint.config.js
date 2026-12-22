// @ts-check
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import globals from 'globals';

export default tseslint.config(
  {
    ignores: [
      'legacy/**',
      'dist/**',
      '.wrangler/**',
      'node_modules/**',
      'playwright-report/**',
      'test-results/**',
      'coverage/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.browser },
    },
    rules: {
      // Legacy-derived modules use explicit `any` (strict TS since Phase 6.1).
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    // Modules extracted verbatim from legacy/index.html (Phase 2). Their terse
    // house style (`a&&b()`, `catch(e){}`, reassigned scratch lets) is kept on
    // purpose: rewriting it risks reordering rng() draws and breaking parity.
    files: [
      'src/audio/band.ts',
      'src/audio/sfx.ts',
      'src/audio/voice.ts',
      'src/commentary/calls.ts',
      'src/commentary/highlight.ts',
      'src/commentary/pron.ts',
      'src/data/bowling.ts',
      'src/data/comps.ts',
      'src/data/pools.ts',
      'src/data/text.ts',
      'src/data/venues.ts',
      'src/engine/ai.ts',
      'src/engine/deliveries.ts',
      'src/engine/fields.ts',
      'src/engine/form.ts',
      'src/engine/match.ts',
      'src/engine/milestones.ts',
      'src/engine/odds.ts',
      'src/engine/records.ts',
      'src/engine/resolve.ts',
      'src/engine/selection.ts',
      'src/engine/teams.ts',
      'src/engine/tournament.ts',
      'src/state.ts',
      'src/ui/confetti.ts',
      'src/ui/die.ts',
      'src/ui/field-svg.ts',
      'src/ui/router.ts',
      'src/ui/screens/comps.ts',
      'src/ui/screens/conditions.ts',
      'src/ui/screens/home.ts',
      'src/ui/screens/how.ts',
      'src/ui/screens/hub.ts',
      'src/ui/screens/match.ts',
      'src/ui/screens/players.ts',
      'src/ui/screens/quick.ts',
      'src/ui/screens/records.ts',
      'src/ui/screens/squad.ts',
      'src/ui/screens/toss.ts',
      'src/ui/screens/tsetup.ts',
      'src/ui/toggles.ts',
      'src/ui/tracking.ts',
    ],
    rules: {
      '@typescript-eslint/no-unused-expressions': 'off',
      'no-empty': 'off',
      'no-useless-assignment': 'off',
      // mixed `let a=…,b=…` lines where only some names are reassigned
      'prefer-const': 'off',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none' },
      ],
    },
  },
  {
    // Hand-written service worker; the build fills in __SW_PRECACHE__.
    files: ['src/sw.js'],
    languageOptions: {
      globals: { ...globals.serviceworker, __SW_PRECACHE__: 'readonly' },
    },
  },
  {
    // Config files and scripts run in Node.
    files: ['*.config.{js,ts}', 'scripts/**', 'tests/parity/record-legacy.ts'],
    languageOptions: { globals: { ...globals.node } },
  },
);
