// Type-checks the project, gated by milestone status like the acceptance runner
// (TESTING.md §3). Acceptance tests are written before the code they test, so
// those of milestones that are not yet `done` are excluded until they are.
//
//   tsx tools/typecheck.ts
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { milestoneDir, parseMilestones } from './lib/gate';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const statuses = parseMilestones(JSON.parse(fs.readFileSync(path.join(REPO, 'tests/milestones.json'), 'utf8')));
const pending = Object.entries(statuses)
  .filter(([, status]) => status !== 'done')
  .map(([id]) => milestoneDir(id));

const dir = path.join(REPO, '.test-cache');
fs.mkdirSync(dir, { recursive: true });
const config = path.join(dir, 'tsconfig.typecheck.json');
fs.writeFileSync(
  config,
  JSON.stringify(
    {
      extends: '../tsconfig.json',
      include: ['../src', '../tests', '../tools', '../*.config.ts'],
      exclude: ['../node_modules', ...pending.map((m) => `../tests/acceptance/${m}/**`)],
    },
    null,
    2,
  ),
);

if (pending.length) console.log(`Skipping acceptance tests of milestones not yet done: ${pending.join(', ')}`);
const r = spawnSync(path.join(REPO, 'node_modules', '.bin', 'tsc'), ['--noEmit', '-p', config], { cwd: REPO, stdio: 'inherit' });
process.exit(r.status ?? 1);
