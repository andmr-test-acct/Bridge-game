// Revised 2026-12-07 for AC-M13-04: the status is read from "result-status", inside the result title.
// WF-03 Test a bridge (docs/TESTING.md §5): build a bridge through the UI, run the
// test, use pause and slow motion (buttons and keys), watch the car cross, then
// reset back to Build mode with the design unchanged.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, clickAt, design, loadFixture, openLevel, placeMember, useTestBuild } from '../../support/game';
import type { SimInfo } from '../../support/hook';

const build = useTestBuild();
const sim = (page: Page): Promise<SimInfo | null> => page.evaluate(() => window.__bridgeTest!.getSim());

test('WF-03: test a bridge', async ({ page }) => {
  await openLevel(page, build.url(), loadFixture('levels/m4-analysis.json'));
  await page.evaluate(() => window.__bridgeTest!.setCamera({ center: { x: 2, y: 1 }, zoom: 80 }));

  // A king post: road deck, steel rafters and hanger.
  await byTestId(page, 'material-road').click();
  await placeMember(page, { x: 0, y: 0 }, { x: 2, y: 0 });
  await placeMember(page, { x: 2, y: 0 }, { x: 4, y: 0 });
  await byTestId(page, 'material-steel').click();
  await placeMember(page, { x: 0, y: 0 }, { x: 2, y: 2 });
  await placeMember(page, { x: 2, y: 2 }, { x: 4, y: 0 });
  await placeMember(page, { x: 2, y: 0 }, { x: 2, y: 2 });
  const built = await design(page);
  expect(built.members).toHaveLength(5);

  // Test: the simulation runs and building is locked.
  await byTestId(page, 'test-start').click();
  await expect(byTestId(page, 'sim-bar')).toBeVisible();
  await expect(byTestId(page, 'tool-build')).toBeDisabled();
  await expect(byTestId(page, 'material-wood')).toBeDisabled();
  await expect.poll(async () => (await sim(page))?.time ?? 0).toBeGreaterThan(0.3);
  await clickAt(page, { x: 1, y: 3 }); // clicks on the canvas don't build while testing
  expect(await design(page)).toEqual(built);

  // Pause, then resume in slow motion.
  await byTestId(page, 'sim-pause').click();
  await expect(byTestId(page, 'sim-pause')).toHaveAttribute('aria-pressed', 'true');
  await expect(byTestId(page, 'sim-play')).toHaveAttribute('aria-pressed', 'false');
  const paused = (await sim(page))!.time;
  await page.waitForTimeout(300);
  expect((await sim(page))!.time).toBe(paused);
  await byTestId(page, 'sim-slowmo').click();
  await expect.poll(async () => (await sim(page))!.time).toBeGreaterThan(paused);
  expect((await sim(page))!.speed).toBe(0.25);
  await expect(byTestId(page, 'sim-slowmo')).toHaveAttribute('aria-pressed', 'true');

  // Keys: P pauses and resumes; back to normal speed with Play.
  await page.keyboard.press('p');
  expect((await sim(page))!.paused).toBe(true);
  await page.keyboard.press('p');
  expect((await sim(page))!.paused).toBe(false);
  await byTestId(page, 'sim-play').click();

  // The car crosses: a win, shown in the Test bar. Nothing broke.
  await expect.poll(async () => (await sim(page))!.outcome, { timeout: 15_000 }).toEqual({ outcome: 'win', reason: 'reached_goal' });
  await expect(byTestId(page, 'sim-status')).toHaveText(/Success/);
  expect((await sim(page))!.members.every((m) => !m.broken)).toBe(true);

  // Esc resets to Build mode with the design unchanged, and building works again.
  await page.keyboard.press('Escape');
  expect(await sim(page)).toBeNull();
  await expect(byTestId(page, 'sim-bar')).toBeHidden();
  expect(await design(page)).toEqual(built);
  await byTestId(page, 'tool-build').click();
  await byTestId(page, 'material-steel').click();
  await placeMember(page, { x: 0, y: 0 }, { x: 0, y: 2 });
  expect((await design(page)).members).toHaveLength(6);

  // T starts a test from the keyboard too.
  await page.keyboard.press('t');
  await expect.poll(async () => (await sim(page))?.running ?? false).toBe(true);

  // M6: when the run stops, the result panel appears; Back to build returns with the design as it was.
  const beforeTest = await design(page);
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 20_000 });
  await expect(byTestId(page, 'result-status')).toHaveText('Passed!');
  await byTestId(page, 'result-back').click();
  await expect(byTestId(page, 'result-panel')).toBeHidden();
  expect(await sim(page)).toBeNull();
  expect(await design(page)).toEqual(beforeTest);
});
