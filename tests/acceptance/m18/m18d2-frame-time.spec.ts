// AC-M18-43: AC-M14-26's method on the largest pack level. REAL CLOCK (useTestBuild({ realClock: true })): the criterion measures how
// long drawing takes on a slowed CPU, which a fake clock can't. The Suspension (towers and channel drawn) with a dense 32 m design
// (tests/fixtures/designs/m18-dense-32m.json: 111 joints, 282 members; legal there, and it carries the truck), during a running test.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, level, loadFixture, useTestBuild } from '../../support/game';
import { LAPTOP } from '../../support/hook-m13';
import { frameStats, resetFrameStats, untilCacheValid } from '../../support/hook-m14d';
import { useDesign, openApp, screen } from '../../support/loop';
import { IPAD, IPAD_LANDSCAPE } from '../../support/touch';
import { FIRST_SIX, useWorldStarsOn } from './support/m18c';

const build = useTestBuild({ realClock: true });
const CI = !!process.env.CI;
const dense = loadFixture<{ joints: unknown[]; members: unknown[] }>('designs/m18-dense-32m.json');

async function measure(page: Page, size: { width: number; height: number }, slow: number) {
  await page.setViewportSize(size);
  await useWorldStarsOn(page, [...FIRST_SIX, 'cable-stayed', 'cantilever']);
  await openApp(page, build.url());
  await byTestId(page, 'menu-play').click();
  await page.locator('[data-testid="level-tile"][data-level-id="suspension"]').click({ timeout: 10_000 });
  await expect.poll(() => screen(page)).toBe('build');
  expect((await level(page)).id).toBe('suspension');
  expect(await level(page)).toMatchObject({ shipChannel: {}, towers: [{}, {}] });
  await useDesign(page, dense);
  expect((await page.evaluate(() => window.__bridgeTest!.getDesign().members.length))).toBe(dense.members.length);
  await byTestId(page, 'test-start').click();
  expect((await untilCacheValid(page, 2000, 100)).cache.state).toBe('valid');
  if (slow > 1) await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: slow });
  await resetFrameStats(page);
  const end = Date.now() + 20_000;
  let s = await frameStats(page);
  while (s.frames.count < 120 && Date.now() < end) {
    await page.waitForTimeout(250);
    s = await frameStats(page);
  }
  console.log(`suspension dense ${size.width}x${size.height} x${slow}: ${JSON.stringify(s.frames)}; rebuilds ${JSON.stringify(s.rebuilds)}`);
  expect(s.frames.count, 'at least 60 frames drawn in 20 s').toBeGreaterThanOrEqual(60);
  expect(s.rebuilds.count, 'no rebuild during the run').toBe(0);
  expect(s.cache.state).toBe('valid');
  return s.frames;
}

test.describe('on the iPad canvas, CPU slowed 4x', () => {
  test.use(IPAD);
  test('AC-M18-43: the dense Suspension draws in mean 8 ms and p95 16 ms (12 and 24 in CI), with no rebuild', async ({ page }) => {
    const f = await measure(page, IPAD_LANDSCAPE, 4);
    expect(f.meanMs, JSON.stringify(f)).toBeLessThanOrEqual(CI ? 12 : 8);
    expect(f.p95Ms, JSON.stringify(f)).toBeLessThanOrEqual(CI ? 24 : 16);
  });
});

test.describe('on the laptop', () => {
  test.use({ deviceScaleFactor: 1 });
  test('AC-M18-43: the dense Suspension draws in mean 4 ms (6 in CI), with no rebuild', async ({ page }) => {
    const f = await measure(page, LAPTOP, 1);
    expect(f.meanMs, JSON.stringify(f)).toBeLessThanOrEqual(CI ? 6 : 4);
  });
});
