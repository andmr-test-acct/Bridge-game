// M22 acceptance: the sandbox's code follows the browser-free rules (AC-M22-07). That the coverage target is met is CI's
// own `npm run test:coverage` step.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';
import config from '../../../vitest.config';
import { REPO_ROOT } from '../../support/repo';

const eslint = new ESLint({ cwd: REPO_ROOT });

/** The messages of the two browser-free rules for a planted file (which needn't exist). */
async function refused(file: string, code: string): Promise<string[]> {
  const [result] = await eslint.lintText(code, { filePath: path.join(REPO_ROOT, file) });
  expect(result.messages.filter((m) => m.fatal), 'fixture check: the code parses').toEqual([]);
  return result.messages.filter((m) => m.ruleId === 'no-restricted-globals' || m.ruleId === 'no-restricted-imports').map((m) => m.message);
}

const planted: [string, string][] = [
  ['uses window', 'export const w = window.innerWidth;\n'],
  ['uses document', 'export const t = document.title;\n'],
  ['uses localStorage', "export const v = localStorage.getItem('k');\n"],
  ['imports from src/ui', "export { levelTitle } from '../ui/level-title';\n"],
  ['imports from src/render', "export { Camera } from '../render/camera';\n"],
];

describe('AC-M22-07: lint in src/sandbox', () => {
  for (const [label, code] of planted) {
    it(`AC-M22-07: lint refuses a file in src/sandbox that ${label}`, async () => {
      expect(await refused('src/sandbox/planted.ts', code)).not.toEqual([]);
    });
    it(`AC-M22-07: the same code is still allowed in src/ui (${label})`, async () => {
      expect(await refused('src/ui/planted.ts', code)).toEqual([]);
    });
  }
});

it('AC-M22-07: vitest.config.ts asks for at least 90% of lines in src/sandbox/**', () => {
  const thresholds = (config as { test?: { coverage?: { thresholds?: Record<string, { lines?: number } | number> } } }).test?.coverage?.thresholds;
  const sandbox = thresholds?.['src/sandbox/**'] as { lines?: number } | undefined;
  expect(sandbox?.lines ?? 0).toBeGreaterThanOrEqual(90);
});

it('AC-M22-07: S1’s import guard still passes', () => {
  const r = spawnSync(path.join(REPO_ROOT, 'node_modules/.bin/vitest'), ['run', '--config', 'tools/vitest.acceptance.config.ts', 'tests/acceptance/s01/guards.test.ts'], { cwd: REPO_ROOT, encoding: 'utf8' });
  expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
});
