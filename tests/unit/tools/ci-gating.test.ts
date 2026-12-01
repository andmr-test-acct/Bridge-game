import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { REPO_ROOT } from '../../support/repo';

// Which CI jobs run when (revised 2026-12-01, Actions minutes; see the top of ci.yml): the quick `test` job always runs,
// and the heavy jobs only on a pull request that is ready for review, or on demand. Read as text: no YAML parser.
const read = (name: string) => fs.readFileSync(path.join(REPO_ROOT, '.github/workflows', name), 'utf8');
const HEAVY_IF = "if: github.event_name == 'workflow_dispatch' || (github.event_name == 'pull_request' && !github.event.pull_request.draft)";

function jobs(text: string): Record<string, string> {
  const lines = text.split('\n');
  const out: Record<string, string> = {};
  let name = '';
  for (const line of lines.slice(lines.findIndex((l) => l === 'jobs:') + 1)) {
    const m = /^ {2}([\w-]+):\s*$/.exec(line);
    if (m) out[(name = m[1])] = '';
    else if (name) out[name] += `${line}\n`;
  }
  return out;
}

describe('CI gating by pull request state', () => {
  const ci = read('ci.yml');
  const all = jobs(ci);

  it('starts a run when a draft pull request is marked ready for review', () => {
    expect(ci).toMatch(/^ {2}pull_request:\n {4}types: \[opened, synchronize, reopened, ready_for_review\]$/m);
  });

  it('runs the quick test job always, with no condition', () => {
    expect(all.test).toBeDefined();
    expect(all.test).not.toMatch(/^ {4}if:/m);
  });

  it('runs every other job only on a ready pull request or on demand (not on drafts, not on pushes to main)', () => {
    const heavy = Object.keys(all).filter((n) => n !== 'test');
    expect(heavy.length).toBeGreaterThan(0);
    for (const name of heavy) expect(all[name], name).toContain(`    ${HEAVY_IF}\n`);
  });

  it('skips the calibration check on a draft pull request, and runs it when the pull request is marked ready', () => {
    const cal = read('calibrate.yml');
    expect(cal).toMatch(/^ {2}pull_request:\n {4}types: \[opened, synchronize, reopened, ready_for_review\]$/m);
    expect(jobs(cal).calibrate).toContain("    if: github.event_name == 'workflow_dispatch' || !github.event.pull_request.draft\n");
  });
});
