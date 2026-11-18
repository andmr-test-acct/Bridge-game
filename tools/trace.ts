// Traceability check: every non-manual acceptance criterion of an in-progress
// or done milestone must be referenced by at least one test (TESTING.md §4).
//
//   tsx tools/trace.ts [--docs <dir>] [--tests <dir>] [--milestones <file>]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { findFiles } from './lib/files';
import { parseMilestones } from './lib/gate';
import { findReferencedIds, parseCriteria, traceReport } from './lib/trace';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const { values } = parseArgs({
  options: {
    docs: { type: 'string', default: path.join(REPO, 'docs/acceptance') },
    tests: { type: 'string', default: path.join(REPO, 'tests') },
    milestones: { type: 'string', default: path.join(REPO, 'tests/milestones.json') },
  },
});

const statuses = parseMilestones(JSON.parse(fs.readFileSync(values.milestones, 'utf8')));
const criteria = findFiles(values.docs, /\.md$/).flatMap((f) =>
  parseCriteria(fs.readFileSync(f, 'utf8'), path.relative(REPO, f)),
);
const covered = new Set<string>();
for (const f of findFiles(values.tests, /\.(test|spec)\.ts$/)) {
  for (const id of findReferencedIds(fs.readFileSync(f, 'utf8'))) covered.add(id);
}

const { rows, missing } = traceReport(criteria, covered, statuses);
console.log('Acceptance criteria traceability:');
for (const r of rows) {
  console.log(`  ${r.milestone} (${r.status}): ${r.covered}/${r.automated} automated criteria have tests, ${r.manual} manual`);
}
if (missing.length) {
  console.error('\nCriteria with no test (in-progress or done milestones):');
  for (const c of missing) console.error(`  MISSING ${c.id} [${c.level}] (${c.file})`);
  process.exit(1);
}
console.log('\nAll criteria for in-progress and done milestones are covered.');
