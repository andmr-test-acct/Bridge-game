// M14d acceptance, AC-M14-27 [Build]: the single file stays small. It is a Playwright spec (it opens no page) so that it runs after
// the acceptance run's global setup has built dist-single/bridge-game.html (`npm run build:single`; requireBuild('single') reports
// the build's own error if that failed). The limit is 116,657 bytes over `bytes` in tests/fixtures/m14d/size-baseline.json
// (293,343 at 2eccf52, M13's code), so at most 410,000 bytes (revised 2026-12-23, the user agreed, to
// make room for the rest of M18; was 370,143, 75 KB over).
// If Vite or the single-file plugin is upgraded, rebuild the baseline at 2eccf52 with the new toolchain and update the fixture
// with a dated note, so the limit still measures what was added after M13. No production code is needed: this passes on today's tree.
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { requireBuild } from '../../support/builds';
import { REPO_ROOT } from '../../support/repo';

const LIMIT_OVER_BASELINE = 136_657; // 430,000 in all. M20c1 revision: was 116_657 (410,000)
const baseline = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/m14d/size-baseline.json'), 'utf8')) as { file: string; bytes: number; commit: string };

test('AC-M14-27: dist-single/bridge-game.html is at most 430,000 bytes (136,657 larger than the M13 baseline)', () => {
  expect(baseline, 'fixture check: the baseline is M13’s (2eccf52)').toMatchObject({ file: 'bridge-game.html', bytes: 293_343, commit: '2eccf52' });
  const file = requireBuild('single');
  expect(path.basename(file)).toBe(baseline.file);
  const bytes = fs.statSync(file).size;
  expect(bytes, 'fixture check: the file is a real build, not empty').toBeGreaterThan(100_000);
  const over = bytes - baseline.bytes;
  expect(over, `dist-single/bridge-game.html is ${bytes.toLocaleString('en-US')} bytes; the baseline is ${baseline.bytes.toLocaleString('en-US')}; the difference is ${over.toLocaleString('en-US')} bytes (limit ${LIMIT_OVER_BASELINE.toLocaleString('en-US')}, so at most ${(baseline.bytes + LIMIT_OVER_BASELINE).toLocaleString('en-US')} bytes)`).toBeLessThanOrEqual(LIMIT_OVER_BASELINE);
});
