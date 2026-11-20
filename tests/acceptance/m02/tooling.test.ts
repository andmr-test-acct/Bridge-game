// M2 acceptance: quality tooling (docs/acceptance/M02-scaffold.md).
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { REPO_ROOT, runScript, tail } from '../../support/repo';

describe('M2 quality tooling', () => {
  it.each(['test', 'lint', 'typecheck'])('AC-M2-10: npm run %s exits 0', (script) => {
    const r = runScript(script);
    expect(r.code, `npm run ${script} failed:\n${tail(r.output)}`).toBe(0);
  });

  // AC-M2-11: browser-free modules must not import UI/render code or use DOM globals.
  // Files are linted virtually via the ESLint API, so no fixture files are needed.
  const BOUNDED_DIRS = ['src/core', 'src/physics/static', 'src/scoring', 'src/learning/diagnosis', 'src/validation'];

  async function lint(code: string, filePath: string) {
    const { ESLint } = await import('eslint');
    const eslint = new ESLint({ cwd: REPO_ROOT });
    const [result] = await eslint.lintText(code, { filePath: path.join(REPO_ROOT, filePath) });
    const ignored = result.messages.some((m) => /ignored/i.test(m.message));
    expect(ignored, `${filePath} must not be ignored by ESLint`).toBe(false);
    return result;
  }

  function importFrom(fileDir: string, target: string): string {
    const rel = path.posix.relative(fileDir, target);
    return rel.startsWith('.') ? rel : `./${rel}`;
  }

  it.each(BOUNDED_DIRS)('AC-M2-11: %s may not import src/ui or src/render', async (dir) => {
    for (const target of ['src/ui/panel', 'src/render/draw']) {
      const code = `import { thing } from '${importFrom(dir, target)}';\nexport const value = thing;\n`;
      const result = await lint(code, `${dir}/boundary-fixture.ts`);
      expect(result.errorCount, `importing ${target} from ${dir} should be a lint error`).toBeGreaterThan(0);
    }
  });

  it.each(BOUNDED_DIRS)('AC-M2-11: %s may not use DOM globals', async (dir) => {
    for (const code of [
      'export const width = window.innerWidth;\n',
      "export const el = document.createElement('div');\n",
    ]) {
      const result = await lint(code, `${dir}/boundary-fixture.ts`);
      expect(result.errorCount, `"${code.trim()}" in ${dir} should be a lint error`).toBeGreaterThan(0);
    }
  });

  it('AC-M2-11: the same code is allowed in src/ui (control case)', async () => {
    const code = [
      "import { draw } from '../render/draw';",
      'export function mount(): void {',
      '  draw(document.body, window.innerWidth);',
      '}',
      '',
    ].join('\n');
    const result = await lint(code, 'src/ui/boundary-control.ts');
    expect(result.messages.map((m) => `${m.ruleId}: ${m.message}`)).toEqual([]);
  });
});
