import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { REPO_ROOT } from '../../support/repo';

// The shape of ci.yml (AC-M10-15, revised 2026-11-29): parallel jobs, each with its own 30-minute timeout, and the check
// name `test` kept. The file is read as text (no YAML parser is installed).
const ci = fs.readFileSync(path.join(REPO_ROOT, '.github/workflows/ci.yml'), 'utf8');

/** The text of each job, by name. */
function jobs(): Record<string, string> {
  const lines = ci.split('\n');
  const start = lines.findIndex((l) => l === 'jobs:');
  const out: Record<string, string> = {};
  let name = '';
  for (const line of lines.slice(start + 1)) {
    const m = /^ {2}([\w-]+):\s*$/.exec(line);
    if (m) {
      name = m[1];
      out[name] = '';
    } else if (name) out[name] += `${line}\n`;
  }
  return out;
}

/** The text of the `on:` block, up to the next top-level key. */
function triggers(): string {
  const lines = ci.split('\n');
  const start = lines.findIndex((l) => l === 'on:');
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => /^\S/.test(l));
  return rest.slice(0, end === -1 ? undefined : end).join('\n');
}

describe('ci.yml triggers (revised 2026-11-30, Actions minutes)', () => {
  const on = triggers();

  it('runs on pull requests, on pushes to main only, and on demand', () => {
    expect(on).toMatch(/^ {2}push:\n {4}branches: \[main\]$/m);
    expect(on).toMatch(/^ {2}pull_request:$/m);
    expect(on).toMatch(/^ {2}workflow_dispatch:$/m);
  });

  it('ignores a change to docs, markdown files and .claude only, on both triggers', () => {
    const ignored = (block: string) => [...block.matchAll(/^ {6}- '([^']+)'$/gm)].map((m) => m[1]);
    const push = on.slice(on.indexOf('  push:'), on.indexOf('  pull_request:'));
    const pr = on.slice(on.indexOf('  pull_request:'), on.indexOf('  workflow_dispatch:'));
    expect(push).toContain('paths-ignore:');
    expect(pr).toContain('paths-ignore:');
    expect(ignored(push)).toEqual(['docs/**', '**/*.md', '.claude/**']);
    expect(ignored(pr)).toEqual(['docs/**', '**/*.md', '.claude/**']);
  });

  it('still cancels an older run of the same branch when a newer one starts', () => {
    expect(ci).toMatch(/^concurrency:\n {2}group: ci-\$\{\{ github\.ref \}\}\n {2}cancel-in-progress: true$/m);
  });
});

describe('ci.yml', () => {
  const all = jobs();
  // One acceptance job, run once per group of milestones (revised 2026-12-22, build speed: eight groups, S4 on its own).
  const groups = [...all.acceptance.matchAll(/^ {10}- \{ group: (\w+), milestones: '([MS\d,]+)' \}$/gm)].map((m) => ({ group: m[1], milestones: m[2].split(',') }));

  it('has the quick job named test, the acceptance job, and an e2e job', () => {
    expect(Object.keys(all)).toEqual(['test', 'acceptance', 'e2e']);
  });

  it('gives every job its own 30-minute timeout', () => {
    for (const [name, text] of Object.entries(all)) expect(text, name).toMatch(/^ {4}timeout-minutes: 30$/m);
  });

  it('puts each kind of check in its job: acceptance gated by the milestone runner, e2e with the builds', () => {
    expect(all.test).toContain('npm run lint');
    expect(all.test).toContain('npm run typecheck');
    expect(all.test).toContain('npm run test:coverage');
    expect(all.test).toContain('npm run validate-levels');
    expect(all.test).toContain('npm run trace');
    expect(all.test).not.toContain('playwright install');
    // Revised 2026-12-07 (test speed): the output also goes to a log (bash, so a failure isn't hidden by the pipe), and a
    // failing job lists every failing test in its summary.
    expect(all.acceptance).toMatch(/shell: bash\n {8}run: npm run test:acceptance -- --only \$\{\{ matrix\.milestones \}\} 2>&1 \| tee test-output\.log$/m);
    expect(all.acceptance).toMatch(/if: failure\(\)\n {8}run: npm run -s failures -- test-output\.log .*--summary$/m);
    expect(all.acceptance).toContain('playwright install');
    expect(all.e2e).toMatch(/shell: bash\n {8}run: npm run test:e2e 2>&1 \| tee test-output\.log$/m);
    expect(all.e2e).toContain('npm run build:single');
  });

  it('runs the acceptance groups in parallel: ten, each with its own report, and one failing never cancels the others', () => {
    expect(groups).toHaveLength(10);
    expect(new Set(groups.map((g) => g.group)).size).toBe(10);
    // S6 joined S4's group, then the shortest (2026-12-26).
    expect(groups.find(g => g.group === 'g')?.milestones).toEqual(['S4', 'S6']);
    // S7 joined S5's group, then the shortest (2026-12-26).
    expect(groups.find(g => g.group === 'h')?.milestones).toEqual(['S5', 'S7']);
    // S11 joined S8's group, the shortest (2026-12-27).
    expect(groups.find(g => g.group === 'i')?.milestones).toEqual(['S8', 'S11']);
    // S9 has its own group: the others are full (2026-12-27).
    expect(groups.find(g => g.group === 'j')?.milestones).toEqual(['S9']);
    expect(all.acceptance).toMatch(/^ {6}fail-fast: false$/m);
    expect(all.acceptance).not.toContain('max-parallel');
    expect(all.acceptance).toContain('name: test-reports-acceptance-${{ matrix.group }}\n');
  });

  it('runs every milestone of tests/milestones.json in exactly one acceptance group, so the gating covers them all', () => {
    const milestones = Object.keys((JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/milestones.json'), 'utf8')) as { milestones: Record<string, string> }).milestones);
    const covered = groups.flatMap((g) => g.milestones);
    expect([...covered].sort()).toEqual([...milestones].sort());
  });

  it('still runs on every push and pull request, and cancels superseded runs', () => {
    expect(ci).toMatch(/^ {2}push:/m);
    expect(ci).toMatch(/^ {2}pull_request:/m);
    expect(ci).toContain('cancel-in-progress: true');
  });
});
