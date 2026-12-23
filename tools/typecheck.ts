// Type-checks the project, gated by milestone status like the acceptance runner
// (TESTING.md §3). Acceptance tests are written before the code they test, so
// those of milestones that are not yet `done` (or not listed at all) are excluded until they are.
//
//   tsx tools/typecheck.ts
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { milestoneDir, parseMilestones } from './lib/gate';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const statuses = parseMilestones(JSON.parse(fs.readFileSync(path.join(REPO, 'tests/milestones.json'), 'utf8')));
// A milestone not yet listed in milestones.json counts as planned: its folder is skipped too.
const done = new Set(Object.entries(statuses).filter(([, status]) => status === 'done').map(([id]) => milestoneDir(id)));
const pending = fs
  .readdirSync(path.join(REPO, 'tests', 'acceptance'), { withFileTypes: true })
  .filter((d) => d.isDirectory() && /^[ms]\d+$/.test(d.name) && !done.has(d.name))
  .map((d) => d.name)
  .sort();

const dir = path.join(REPO, '.test-cache');
fs.mkdirSync(dir, { recursive: true });
const config = path.join(dir, 'tsconfig.typecheck.json');
fs.writeFileSync(
  config,
  JSON.stringify(
    {
      extends: '../tsconfig.json',
      include: ['../src', '../tests', '../tools', '../*.config.ts'],
      exclude: [
        '../node_modules',
        ...pending.map((m) => `../tests/acceptance/${m}/**`),
        // Replacement copies of earlier tests (tests/mNN-updates/) are written before the code they need; they are checked once their milestone is done.
        ...pending.map((m) => `../tests/${m}-updates/**`),
        // Slice folders hold copies a folder deeper, so their imports don't resolve. They're applied to the real tests.
        '../tests/*-updates/slice*/**',
      ],
    },
    null,
    2,
  ),
);

if (pending.length) console.log(`Skipping acceptance tests of milestones not yet done: ${pending.join(', ')}`);
const r = spawnSync(path.join(REPO, 'node_modules', '.bin', 'tsc'), ['--noEmit', '-p', config], { cwd: REPO, stdio: 'inherit' });
process.exit(r.status ?? 1);
