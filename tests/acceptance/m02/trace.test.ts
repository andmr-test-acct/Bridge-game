// M2 acceptance: traceability from acceptance criteria to tests (TESTING.md §4).
//
// CLI contract (tools/trace.ts):
//   tsx tools/trace.ts [--docs <dir>] [--tests <dir>] [--milestones <file>]
//   (defaults: docs/acceptance, tests, tests/milestones.json; `npm run trace` uses the defaults)
//   - criteria are lines in docs/*.md containing **AC-M<n>-<nn>** followed by `[Level]`
//   - a criterion is covered if its ID appears in any *.test.ts or *.spec.ts file under --tests
//   - exits non-zero if any non-[Manual] criterion of an in-progress or done milestone
//     is uncovered, and prints every uncovered ID.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { REPO_ROOT, runScript, runTool, tail } from '../../support/repo';

const FIX = path.join(REPO_ROOT, 'tests/fixtures/trace');

function trace(testsDir: string, status: string) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'trace-'));
  const file = path.join(dir, 'milestones.json');
  fs.writeFileSync(file, JSON.stringify({ milestones: { M90: status } }));
  return runTool('trace.ts', ['--docs', path.join(FIX, 'docs'), '--tests', path.join(FIX, testsDir), '--milestones', file]);
}

describe('AC-M2-13: traceability check', () => {
  it('AC-M2-13: fails and names an uncovered criterion of an in-progress milestone', () => {
    const r = trace('tests-partial', 'in-progress');
    expect(r.code, tail(r.output)).not.toBe(0);
    expect(r.output).toContain('AC-M90-03');
    expect(r.output, 'covered criteria are not reported as missing').not.toMatch(/AC-M90-0[14]\b/);
    expect(r.output, '[Manual] criteria are exempt').not.toContain('AC-M90-02');
  });

  it('AC-M2-13: fails for an uncovered criterion of a done milestone', () => {
    const r = trace('tests-partial', 'done');
    expect(r.code, tail(r.output)).not.toBe(0);
    expect(r.output).toContain('AC-M90-03');
  });

  it('AC-M2-13: passes when every non-manual criterion is covered', () => {
    const r = trace('tests-complete', 'in-progress');
    expect(r.code, tail(r.output)).toBe(0);
  });

  it('AC-M2-13: ignores planned milestones', () => {
    const r = trace('tests-partial', 'planned');
    expect(r.code, tail(r.output)).toBe(0);
  });

  it('AC-M2-13: npm run trace passes on this repository', () => {
    const r = runScript('trace');
    expect(r.code, tail(r.output)).toBe(0);
  });
});
