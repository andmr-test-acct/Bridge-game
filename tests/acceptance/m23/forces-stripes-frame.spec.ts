// A test with stripes draws as fast as AC-M14-26 asks of any test (AC-M23-75). REAL CLOCK, as there: it measures how long drawing takes.
import { expect, test } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { drawnStructure } from '../../support/hook-m14';
import { frameStats, resetFrameStats, untilCacheValid } from '../../support/hook-m14d';
import { useDesign } from '../../support/loop';
import { contextOf, IPAD_VIEW } from '../m20/support/toolbar';
import { seenAll, wrong } from './support/fix-page';
import { openLevelAs } from './support/page';
import type { NearLimit } from './support/forces-words';

const build = useTestBuild({ realClock: true });
test.use(contextOf(IPAD_VIEW));

test('AC-M23-75: Heavy river held with six pieces striped, on the iPad canvas with the CPU slowed 4x: mean ≤ 8 ms and p95 ≤ 16 ms (12 and 24 in CI), as for any test', async ({ page }) => {
  await openLevelAs(page, build.url(), IPAD_VIEW, 'heavy-river', seenAll('heavy-river'));
  await useDesign(page, wrong('heavy-river'));
  await page.getByTestId('test-start').tap();
  const near = async () => (await drawnStructure(page)).members.filter((m) => (m as unknown as NearLimit).nearLimit).length;
  // Held just before it breaks, which is 1.8 s in.
  await page.waitForFunction(() => (window.__bridgeTest!.getSim()?.members.filter((m) => m.utilisation > 0.9 && !m.broken).length ?? 0) >= 5, undefined, { polling: 'raf', timeout: 15_000 });
  await page.keyboard.press('p');
  expect(await near(), 'fixture check: stripes are being drawn').toBeGreaterThanOrEqual(3);
  expect((await untilCacheValid(page, 3_000, 100)).cache.state).toBe('valid');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await resetFrameStats(page);
  const until = Date.now() + 20_000;
  while ((await frameStats(page)).frames.count < 120 && Date.now() < until) await page.waitForTimeout(250);
  const { frames } = await frameStats(page);
  expect(frames.count, 'fixture check').toBeGreaterThanOrEqual(60);
  const [mean, p95] = process.env.CI ? [12, 24] : [8, 16];
  expect(frames.meanMs, JSON.stringify(frames)).toBeLessThanOrEqual(mean);
  expect(frames.p95Ms, JSON.stringify(frames)).toBeLessThanOrEqual(p95);
});
