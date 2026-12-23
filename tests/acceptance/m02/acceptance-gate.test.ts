// M2 acceptance: milestone-status gating of acceptance tests (TESTING.md §3).
//
// CLI contract (tools/run-acceptance.ts):
//   tsx tools/run-acceptance.ts [--milestones <file>] [--root <dir>] [--runners vitest,playwright]
//   - <file> is {"milestones": {"M2": "planned"|"in-progress"|"done", ...}, "built": {"M3": ["AC-M3-01", ...]}}
//     (default tests/milestones.json)
//   - milestone "M<n>" maps to the folder <root>/m<nn> (zero-padded to 2 digits)
//     (default root tests/acceptance)
//   - prints one summary line per milestone containing its ID and one of:
//     "passed", "failed (blocking)", "failed (non-blocking)", "skipped"
//   - exits non-zero only if a "done" milestone has a failing test, or an "in-progress" one has a failing test of a
//     criterion on its "built" list (revised 2026-12-22: the user agreed).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { REPO_ROOT, runTool, tail } from '../../support/repo';

const FIXTURE_ROOT = path.join(REPO_ROOT, 'tests/fixtures/acceptance-gate');

function gate(statuses: Record<string, string>, built?: Record<string, string[]>) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-'));
  const file = path.join(dir, 'milestones.json');
  fs.writeFileSync(file, JSON.stringify({ milestones: statuses, built }));
  return runTool('run-acceptance.ts', ['--milestones', file, '--root', FIXTURE_ROOT, '--runners', 'vitest']);
}

/** The last output line mentioning a milestone ID, i.e. its summary line. */
const line = (output: string, id: string) =>
  output.split('\n').findLast((l) => new RegExp(`\\b${id}\\b`).test(l)) ?? '';

describe('AC-M2-12: acceptance runner gates by milestone status', () => {
  it('AC-M2-12: a failing in-progress milestone is reported but does not fail the run', () => {
    const r = gate({ M90: 'done', M91: 'in-progress' });
    expect(r.code, tail(r.output)).toBe(0);
    expect(line(r.output, 'M90')).toMatch(/passed/i);
    expect(line(r.output, 'M91')).toMatch(/failed \(non-blocking\)/i);
  });

  it('AC-M2-12: a failing test of a built criterion fails the run, though its milestone is in progress', () => {
    const r = gate({ M90: 'done', M92: 'in-progress' }, { M92: ['AC-M92-01'] });
    expect(r.code, tail(r.output)).not.toBe(0);
    expect(r.output).toMatch(/^\s+M92: failed \(blocking\)/m);
  });

  it('AC-M2-12: with a built list, failing tests of the other criteria do not run or fail the run', () => {
    const r = gate({ M90: 'done', M92: 'in-progress' }, { M92: ['AC-M92-02'] });
    expect(r.code, tail(r.output)).toBe(0);
    expect(r.output).toMatch(/^\s+M92: passed/m);
  });

  it('AC-M2-12: a failing done milestone fails the run', () => {
    const r = gate({ M90: 'done', M91: 'done' });
    expect(r.code, tail(r.output)).not.toBe(0);
    expect(line(r.output, 'M91')).toMatch(/failed \(blocking\)/i);
  });

  it('AC-M2-12: planned milestones are skipped and their tests never run', () => {
    const r = gate({ M90: 'done', M91: 'planned' });
    expect(r.code, tail(r.output)).toBe(0);
    expect(line(r.output, 'M91')).toMatch(/skipped/i);
    expect(r.output).not.toContain('gate-fixture-m91-should-fail');
  });

  it('AC-M2-12: tests/milestones.json lists at least M2–M11, all with valid IDs and statuses', () => {
    const file = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/milestones.json'), 'utf8')) as {
      milestones: Record<string, string>;
    };
    const ids = Object.keys(file.milestones);
    for (const id of ['M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11']) expect(ids).toContain(id);
    // Revised 2026-12-23 (sandbox milestones use an S prefix, S1, S2…; the user agreed).
    for (const id of ids) expect(id).toMatch(/^[MS]\d+$/);
    for (const status of Object.values(file.milestones)) {
      expect(['planned', 'in-progress', 'done']).toContain(status);
    }
  });
});
