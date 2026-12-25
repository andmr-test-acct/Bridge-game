// One account of the crossing, on the screen: the Test bar's outcome, the result and the replay (AC-M23-53, 61). Contract: support/clear-page.ts. Every
// kind of failure is clear-story.test.ts.
import { expect, test, type Page } from '@playwright/test';
import { fastForwardUntil } from '../../support/clock';
import { diagnosisFixture } from '../../support/diagnosis';
import { byTestId, useTestBuild } from '../../support/game';
import { MAIN_IDS, useProfileOn, worldPack } from '../../support/hook-m20';
import { startLevelById } from '../../support/level-by-id';
import { openApp, useDesign } from '../../support/loop';
import { usePackFixtureOn } from '../../support/m18-packs';
import { openFirstCrossing } from '../m19/support/guide';
import { barFaults, sim, toResult, withBests } from '../m20/support/test-run';
import { contextOf, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, press, type View } from '../m20/support/toolbar';
import { CLEAR, fill } from './support/clear';
import { readOut, watchSaid } from './support/clear-page';
import { goTo, openFix, said, wrong } from './support/fix-page';

const build = useTestBuild();
const status = (page: Page) => byTestId(page, 'sim-status');

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW] as readonly View[])
  test.describe(view.name, () => {
    test.use({ ...contextOf(view), deviceScaleFactor: 1 });

    test(`AC-M23-53: ${view.name}: "it cost too much", the longest outcome, fits with the longest title and slow motion, during the run and beside the result`, async ({ page }) => {
      const pack = worldPack(2);
      // Hardly any budget: its own answer costs more.
      const dear = { ...pack[1], budget: 1_600, stars: { two: 1_500, three: 1_400 }, reference: undefined, calibration: undefined, hints: undefined, why: undefined };
      await useProfileOn(page, withBests({}, [...MAIN_IDS, pack[0].id as string]));
      await usePackFixtureOn(page, [pack[0], dear]);
      await openApp(page, build.url());
      await startLevelById(page, pack[1].id as string);
      await useDesign(page, pack[1].reference);
      await expect(byTestId(page, 'level-title')).toHaveText('Bridges of the world 2 · Covered wooden truss');
      await press(page, view, 'test-speed');
      await press(page, view, 'test-start');
      const words = await watchSaid(page, 'sim-status');
      await fastForwardUntil(page, async () => !!(await sim(page))?.outcome, 120_000, 1000);
      await expect(status(page)).toHaveText(CLEAR.bar.dear);
      await expect(byTestId(page, 'sim-pause'), 'fixture check: the run’s buttons are still there').toBeVisible();
      expect(await barFaults(page), 'with the run’s buttons').toEqual([]);
      const panel = byTestId(page, 'result-panel');
      await fastForwardUntil(page, () => panel.isVisible(), 60_000);
      await expect(byTestId(page, 'result-status')).toContainText('over budget by');
      expect(await barFaults(page), 'beside the result').toEqual([]);
      expect(await readOut(page, 'sim-status')).toBe(true);
      expect(await words(), 'AC-M23-61: read out once').toEqual([CLEAR.bar.dear]);
    });
  });

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M23-53: level 1’s road on its own, with the guide open: folded, and left hanging: the bar, the result, the replay and the strip agree', async ({ page }) => {
    await openFirstCrossing(page, build.url());
    await useDesign(page, wrong('first-crossing'));
    await toResult(page, LAPTOP);
    await expect(status(page)).toHaveText(fill(CLEAR.bar.hanging, { vehicle: 'car' }));
    const banner = `${CLEAR.folded}The car was left hanging off the edge.`;
    await expect(byTestId(page, 'failure-banner')).toHaveText(banner);
    expect(await byTestId(page, 'result-panel').evaluate((e) => [e.scrollWidth > e.clientWidth, e.scrollHeight > e.clientHeight]), 'the longer sentence fits').toEqual([false, false]);
    await press(page, LAPTOP, 'result-replay');
    await expect(byTestId(page, 'replay-banner')).toHaveText(banner);
    await press(page, LAPTOP, 'replay-close');
    await openFix(page, LAPTOP);
    for (const step of ['try', 'where', 'why', 'rewatch'] as const) {
      await goTo(page, LAPTOP, step);
      expect((await said(page)).join(' '), step).not.toMatch(/\bfell\b|gave way|reddest/i);
    }
  });

  test('AC-M23-53, 61: two trucks: the second falls, then the first is left hanging: the bar says one thing, once', async ({ page }) => {
    const fx = diagnosisFixture('convoy-pullout');
    await openApp(page, build.url());
    await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), fx.levelJson);
    await useDesign(page, fx.designJson);
    await press(page, LAPTOP, 'test-start');
    const words = await watchSaid(page, 'sim-status');
    await fastForwardUntil(page, () => byTestId(page, 'result-panel').isVisible(), 60_000, 50);
    expect(await words()).toEqual([fill(CLEAR.bar.fell, { vehicle: 'truck' })]);
  });

  test('AC-M23-53: a slack cable: Where blames the cable, then the piece that’s outlined; out of time, nothing gave way', async ({ page }) => {
    await openApp(page, build.url());
    const fx = diagnosisFixture('cable-compression');
    await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), fx.levelJson);
    await useDesign(page, fx.designJson);
    await toResult(page, LAPTOP);
    await openFix(page, LAPTOP);
    await goTo(page, LAPTOP, 'where');
    await expect(byTestId(page, 'fix-title')).toHaveText(CLEAR.where.slack);
    // Nothing broke.
    const late = diagnosisFixture('timeout');
    await press(page, LAPTOP, 'fix-back');
    await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), late.levelJson);
    await useDesign(page, late.designJson);
    await toResult(page, LAPTOP);
    await openFix(page, LAPTOP);
    await goTo(page, LAPTOP, 'where');
    expect(await said(page)).toEqual(CLEAR.where.none);
  });
});
