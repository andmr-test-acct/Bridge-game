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
  // Revised 2026-12-28 (faster CI; the user agreed): M23 runs as three shard jobs, the only entries with `shard`.
  const groups = [...all.acceptance.matchAll(/^ {10}- \{ group: (\w+), milestones: '([MS\d,]+)'(?:, shard: '(\d+\/\d+)')? \}$/gm)].map((m) => ({ group: m[1], milestones: m[2].split(','), shard: m[3] }));
  const whole = groups.filter((g) => !g.shard);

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
    expect(all.acceptance).toMatch(/shell: bash\n {8}run: npm run test:acceptance -- --only \$\{\{ matrix\.milestones \}\} \$\{\{ matrix\.shard && format\('--shard \{0\}', matrix\.shard\) \|\| '' \}\} 2>&1 \| tee test-output\.log$/m);
    expect(all.acceptance).toMatch(/if: failure\(\)\n {8}run: npm run -s failures -- test-output\.log .*--summary$/m);
    expect(all.acceptance).toContain('playwright install');
    expect(all.e2e).toMatch(/shell: bash\n {8}run: npm run test:e2e 2>&1 \| tee test-output\.log$/m);
    expect(all.e2e).toContain('npm run build:single');
  });

  it('runs the acceptance groups in parallel: fourteen, each with its own report, and one failing never cancels the others', () => {
    expect(groups).toHaveLength(14);
    expect(new Set(groups.map((g) => g.group)).size).toBe(14);
    // Revised 2026-12-28: M5, M11 and M13 stay together; M23 has three jobs of its own, one per shard.
    // Revised 2027-01-01 (M37; the user agreed): M37 joins them, the shortest group (4.3 minutes in that day's full run).
    expect(groups.find(g => g.group === 'f')?.milestones).toEqual(['M5', 'M11', 'M13', 'M37']);
    const sharded = groups.filter((g) => g.shard);
    expect(sharded.map((g) => g.shard).sort()).toEqual(['1/4', '2/4', '3/4', '4/4']); // Revised 2027-01-01 (test speed, the user agreed): four shards.
    for (const g of sharded) expect(g.milestones).toEqual(['M23']);
    // S6 joined S4's group, then the shortest (2026-12-26).
    // S18 joined them, the slice that changes S4's Edit (2026-12-30). So did S19, which changes S4's cards (2026-12-30).
    // S20 joined them too (2026-12-30).
    expect(groups.find(g => g.group === 'g')?.milestones).toEqual(['S4', 'S6', 'S15', 'S18', 'S19', 'S20']);
    // S12 joined S5 and S7's group (2026-12-27). S17 joined them, the shortest, as its criteria say (2026-12-30).
    expect(groups.find(g => g.group === 'h')?.milestones).toEqual(['S5', 'S7', 'S12', 'S17', 'M24', 'M28']);
    // S11 joined S8's group, the shortest (2026-12-27). S13 and M24 joined them (2026-12-28), and M25, a few seconds of checks (2026-12-29).
    // Revised 2026-12-30 (M28: Discover bridges join M26 and M27; the user agreed).
    // Revised 2026-12-30 (M29: the Golden Gate joins them; the user agreed).
    // Revised 2026-12-30 (M30: the new Help's tests join group i).
    // Revised 2026-12-30 (M31: the support record's tests join group i).
    // Revised 2026-12-30 (M32: the result's lines join group i).
    // Revised 2026-12-31 (M33: All the forces joins group i; the user agreed).
    // Revised 2026-12-31 (M34: the wording tests join group i).
    // Revised 2026-12-31 (M35: what's new joins group i).
    // Revised 2027-01-01 (M36: one view for every vehicle joins group i).
    // Revised 2027-01-01 (test speed, the user agreed): M24 and M28 moved to group h, to even the two out.
    expect(groups.find(g => g.group === 'i')?.milestones).toEqual(['S8', 'S11', 'S13', 'M25', 'M26', 'M27', 'M29', 'M30', 'M31', 'M32', 'M33', 'M34', 'M35', 'M36']);
    // S9 has its own group: the others are full (2026-12-27).
    // Revised 2026-12-29 (S14): S14 joined it, the shortest job in the full runs of 2026-12-28.
    // S16 joined them too, the shorter of the S4 and S9 groups (2026-12-29).
    // S10 joined them, as its criteria say (2026-12-29).
    expect(groups.find(g => g.group === 'j')?.milestones).toEqual(['S9', 'S10', 'S14', 'S16']);
    expect(all.acceptance).toMatch(/^ {6}fail-fast: false$/m);
    expect(all.acceptance).not.toContain('max-parallel');
    // The three M23 jobs need different names.
    expect(all.acceptance).toContain("    name: acceptance (${{ matrix.milestones }}${{ matrix.shard && format(' {0}', matrix.shard) || '' }})\n");
    expect(all.acceptance).toContain('name: test-reports-acceptance-${{ matrix.group }}\n');
  });

  it('runs every milestone of tests/milestones.json in exactly one acceptance group (M23 in the four shards), so the gating covers them all', () => {
    const milestones = Object.keys((JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/milestones.json'), 'utf8')) as { milestones: Record<string, string> }).milestones);
    const covered = whole.flatMap((g) => g.milestones);
    expect(covered).not.toContain('M23');
    expect(groups.filter((g) => g.shard).flatMap((g) => g.milestones)).toEqual(['M23', 'M23', 'M23', 'M23']);
    expect([...covered, 'M23'].sort()).toEqual([...milestones].sort());
  });

  it('still runs on every push and pull request, and cancels superseded runs', () => {
    expect(ci).toMatch(/^ {2}push:/m);
    expect(ci).toMatch(/^ {2}pull_request:/m);
    expect(ci).toContain('cancel-in-progress: true');
  });
});
