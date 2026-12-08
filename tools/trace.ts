// Traceability check: every non-manual acceptance criterion of an in-progress
// or done milestone must be referenced by at least one test (TESTING.md §4). An in-progress milestone with a `built`
// list must cover its built criteria; its other gaps are warned about (revised 2026-12-08).
//
//   tsx tools/trace.ts [--docs <dir>] [--tests <dir>] [--milestones <file>]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { findFiles } from './lib/files';
import { parseBuilt, parseMilestones } from './lib/gate';
import { findReferencedIds, parseCriteria, traceReport } from './lib/trace';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const { values } = parseArgs({
  options: {
    docs: { type: 'string', default: path.join(REPO, 'docs/acceptance') },
    tests: { type: 'string', default: path.join(REPO, 'tests') },
    milestones: { type: 'string', default: path.join(REPO, 'tests/milestones.json') },
  },
});

const milestoneFile = JSON.parse(fs.readFileSync(values.milestones, 'utf8'));
const statuses = parseMilestones(milestoneFile);
const built = parseBuilt(milestoneFile, statuses);
const criteria = findFiles(values.docs, /\.md$/).flatMap((f) =>
  parseCriteria(fs.readFileSync(f, 'utf8'), path.relative(REPO, f)),
);
const covered = new Set<string>();
for (const f of findFiles(values.tests, /\.(test|spec)\.ts$/)) {
  for (const id of findReferencedIds(fs.readFileSync(f, 'utf8'))) covered.add(id);
}

const { rows, missing, warnings } = traceReport(criteria, covered, statuses, built);
console.log('Acceptance criteria traceability:');
for (const r of rows) {
  console.log(`  ${r.milestone} (${r.status}): ${r.covered}/${r.automated} automated criteria have tests, ${r.manual} manual`);
}
if (warnings.length) {
  console.warn('\nWarning: criteria not built yet and with no test (an in-progress milestone with a "built" list; they must have tests by the time it is done):');
  for (const c of warnings) console.warn(`  UNBUILT ${c.id} [${c.level}] (${c.file})`);
}
if (missing.length) {
  console.error('\nCriteria with no test (in-progress or done milestones):');
  for (const c of missing) console.error(`  MISSING ${c.id} [${c.level}] (${c.file})`);
  process.exit(1);
}
console.log('\nAll criteria for in-progress and done milestones are covered.');
