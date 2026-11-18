// Playwright global setup: build every output once, recording success/failure.
// Set BRIDGE_SKIP_BUILD=1 to reuse existing builds while iterating locally.
import { BUILD_SCRIPTS, writeBuildRecords, type BuildKind, type BuildRecord } from './builds';
import { runScript, tail } from './repo';

export default function globalSetup(): void {
  if (process.env.BRIDGE_SKIP_BUILD === '1') return;
  const records = {} as Record<BuildKind, BuildRecord>;
  for (const kind of Object.keys(BUILD_SCRIPTS) as BuildKind[]) {
    const r = runScript(BUILD_SCRIPTS[kind]);
    records[kind] = { ok: r.code === 0, output: tail(r.output) };
  }
  writeBuildRecords(records);
}
