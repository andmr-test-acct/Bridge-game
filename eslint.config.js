// ESLint flat config.
// Key rule (AC-M2-11, REQUIREMENTS §14.2): simulation/analysis code must run in
// Node without a browser, so these folders may not import UI/render code or use
// DOM globals.
import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const BROWSER_FREE = ['src/core/**', 'src/physics/**', 'src/scoring/**', 'src/learning/diagnosis/**', 'src/validation/**', 'src/sandbox/**'];

const DOM_GLOBALS = [
  'window',
  'document',
  'navigator',
  'location',
  'localStorage',
  'sessionStorage',
  'requestAnimationFrame',
  'cancelAnimationFrame',
  'HTMLElement',
  'HTMLCanvasElement',
  'CanvasRenderingContext2D',
  'devicePixelRatio',
  'fetch',
  'XMLHttpRequest',
].map((name) => ({ name, message: `"${name}" is a browser API; this module must run in Node (REQUIREMENTS §14.2).` }));

export default tseslint.config(
  { ignores: ['node_modules/', 'dist/', 'dist-single/', 'dist-test/', 'coverage/', 'test-results/', 'playwright-report/', '.test-cache/', '.claude/', 'docs/ideas/'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.ts'],
    languageOptions: { globals: { ...globals.browser } },
  },
  {
    files: ['tests/**/*.ts', 'tools/**/*.ts', '*.config.ts', '*.config.js'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  {
    files: BROWSER_FREE,
    languageOptions: { globals: {} },
    rules: {
      'no-restricted-globals': ['error', ...DOM_GLOBALS],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '(^|/)(ui|render)(/|$)',
              message: 'Browser-free modules may not import src/ui or src/render (REQUIREMENTS §14.2).',
            },
          ],
        },
      ],
    },
  },
  {
    // The sandbox drives a run through the game, never directly (AC-S3-07). This replaces the rule above, so it repeats its bans.
    files: ['src/sandbox/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ regex: '(^|/)(ui|render|physics)(/|$)', message: 'src/sandbox may not import src/ui, src/render or src/physics.' }] },
      ],
    },
  },
  {
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
);
