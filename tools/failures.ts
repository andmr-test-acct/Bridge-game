// Every failing test in a test log, once each (tools/lib/failures.ts).
//
//   tsx tools/failures.ts <log> [--title <text>] [--summary]
//
// --summary also appends the list to $GITHUB_STEP_SUMMARY (CI's job summary). Exits 0 either way.
import fs from 'node:fs';
import { parseArgs } from 'node:util';
import { failureReport } from './lib/failures';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { title: { type: 'string', default: 'Failing tests' }, summary: { type: 'boolean', default: false } },
});
if (positionals.length !== 1) throw new Error('Usage: tsx tools/failures.ts <log> [--title <text>] [--summary]');

const log = fs.existsSync(positionals[0]) ? fs.readFileSync(positionals[0], 'utf8') : '';
const report = log ? failureReport(log, values.title) : `### ${values.title}\n\nNo log at ${positionals[0]}.\n`;
console.log(report);
if (values.summary && process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + '\n');
