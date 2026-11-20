// Records which builds succeeded in Playwright's global setup, so each browser
// test can fail with the build's own error output instead of a vague timeout.
import fs from 'node:fs';
import path from 'node:path';
import { OUTPUTS, REPO_ROOT } from './repo';

export type BuildKind = 'prod' | 'single' | 'test';

export const BUILD_SCRIPTS: Record<BuildKind, string> = {
  prod: 'build',
  single: 'build:single',
  test: 'build:test',
};

const RECORD = path.join(REPO_ROOT, '.test-cache', 'builds.json');

export interface BuildRecord {
  ok: boolean;
  output: string;
}

export function writeBuildRecords(records: Record<BuildKind, BuildRecord>): void {
  fs.mkdirSync(path.dirname(RECORD), { recursive: true });
  fs.writeFileSync(RECORD, JSON.stringify(records, null, 2));
}

/** Throws a descriptive error if the build failed or global setup did not run. */
export function requireBuild(kind: BuildKind): string {
  if (!fs.existsSync(RECORD)) {
    throw new Error(`No build record at ${RECORD}. Run browser tests through Playwright so global setup builds first.`);
  }
  const records = JSON.parse(fs.readFileSync(RECORD, 'utf8')) as Record<BuildKind, BuildRecord>;
  const rec = records[kind];
  if (!rec?.ok) {
    throw new Error(`"npm run ${BUILD_SCRIPTS[kind]}" failed during global setup:\n${rec?.output ?? '(no output)'}`);
  }
  return kind === 'single' ? OUTPUTS.singleFile : OUTPUTS[kind];
}
