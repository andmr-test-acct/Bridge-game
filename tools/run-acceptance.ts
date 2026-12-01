// Runs acceptance tests per milestone, gated by status (TESTING.md §3).
//
//   tsx tools/run-acceptance.ts [--milestones <file>] [--root <dir>] [--runners vitest,playwright] [--only M2,M3,…]
//
// --only runs just those milestones (CI splits the acceptance tests over several jobs this way).
//
// planned     -> skipped
// in-progress -> run; failures reported but do not fail the run
// done        -> run; failures fail the run
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { findFiles } from './lib/files';
import { classify, exitCode, milestoneDir, parseMilestones, selectMilestones, type Classification, type Outcome } from './lib/gate';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BIN = (name: string) => path.join(REPO, 'node_modules', '.bin', name);

const { values } = parseArgs({
  options: {
    milestones: { type: 'string', default: path.join(REPO, 'tests/milestones.json') },
    root: { type: 'string', default: path.join(REPO, 'tests/acceptance') },
    runners: { type: 'string', default: 'vitest,playwright' },
    only: { type: 'string' },
  },
});

const runners = new Set(values.runners.split(',').map((r) => r.trim()));
const statuses = parseMilestones(JSON.parse(fs.readFileSync(values.milestones, 'utf8')));

function run(cmd: string, args: string[]): boolean {
  console.log(`\n$ ${path.basename(cmd)} ${args.join(' ')}`);
  return spawnSync(cmd, args, { cwd: REPO, stdio: 'inherit' }).status === 0;
}

function runMilestone(id: string): Outcome {
  const dir = path.resolve(values.root, milestoneDir(id));
  const vitestFiles = runners.has('vitest') ? findFiles(dir, /\.test\.ts$/) : [];
  const playwrightFiles = runners.has('playwright') ? findFiles(dir, /\.spec\.ts$/) : [];
  if (vitestFiles.length + playwrightFiles.length === 0) return 'no-tests';

  let ok = true;
  if (vitestFiles.length) {
    ok = run(BIN('vitest'), ['run', '--config', path.join(REPO, 'tools/vitest.acceptance.config.ts'), '--dir', dir]) && ok;
  }
  if (playwrightFiles.length) {
    // `--project=` form: a separate value would swallow the path as another project name.
    ok = run(BIN('playwright'), ['test', '--project=acceptance', path.relative(REPO, dir) + path.sep]) && ok;
  }
  return ok ? 'passed' : 'failed';
}

const results: [string, Classification][] = [];
for (const id of selectMilestones(Object.keys(statuses), values.only)) {
  const status = statuses[id];
  if (status !== 'planned') console.log(`\n=== ${id} (${status}) ===`);
  results.push([id, classify(status, status === 'planned' ? undefined : runMilestone(id))]);
}

console.log('\nAcceptance summary:');
for (const [id, r] of results) console.log(`  ${id}: ${r.label}`);
process.exit(exitCode(results.map(([, r]) => r)));
