import { createHash } from 'node:crypto';
import path from 'node:path';
import { buildSync } from 'esbuild';
import { expect, test } from '@playwright/test';
import type { Design } from '../../../src/core/design';
import { installClock } from '../../support/clock';
import { loadFixture } from '../../support/game';
import { REPO_ROOT } from '../../support/repo';
import { sequence } from './sequence';

// Acceptance CI installs Chromium. Run with S4_WEBKIT=1 on the WebKit runner as well.
const browserName = process.env.S4_WEBKIT === '1' ? 'webkit' : 'chromium';
test.use({ browserName, deviceScaleFactor: 1 });
test(`AC-S4-03: ${browserName} and Node agree on every frame and ending after a second press`, async ({ page }) => {
  await installClock(page);
  const source = buildSync({
    entryPoints: [path.join(REPO_ROOT, 'tests/acceptance/s04/sequence.ts')],
    bundle: true, write: false, platform: 'browser', format: 'iife', globalName: 'S4', target: 'es2020',
  });
  await page.addScriptTag({ content: source.outputFiles[0].text });
  const { design } = loadFixture<{ design: Design }>('sandbox/starter-bridge.json');
  const actual = await page.evaluate(d => (window as unknown as { S4: { sequence: typeof sequence } }).S4.sequence(d), design);
  const node = sequence(design);
  expect(actual.frame, 'the browser advanced past the second press').toBeGreaterThan(100);
  expect(actual.ending).not.toBeNull();
  expect(actual.ending).toBe(node.ending);
  expect(actual.frame).toBe(node.frame);
  const hash = (s: string) => createHash('sha256').update(s).digest('hex');
  expect(hash(actual.frames)).toEqual(hash(node.frames));
});
