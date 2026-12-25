import { openFreeBuild } from '../../support/free-build';
// M20b acceptance: what the Test bar shows (AC-M20-28), and that it fits while the bridge stays still (AC-M20-29). Contract:
// support/test-run.ts. What its buttons do is test-bar-controls.spec.ts.
//
// The toolbar's buttons stay on the page, disabled, but can't be seen or reached. So every "hidden" here is paired with the same button
// being visible in Build.
import { expect, test, type Page } from '@playwright/test';
import { fastForwardUntil } from '../../support/clock';
import { byTestId, design, useTestBuild } from '../../support/game';
import { MAIN_IDS, useProfileOn, worldPack } from '../../support/hook-m20';
import { startLevelById } from '../../support/level-by-id';
import { openApp, useDesign } from '../../support/loop';
import { usePackFixtureOn } from '../../support/m18-packs';
import { openReplay } from '../../support/replay';
import { expectTouchable, IPAD, IPAD_PORTRAIT } from '../../support/touch';
import { barFaults, camera, openWith, reference, sim, startAndHold, withBests } from './support/test-run';
import { barBox, contextOf, controlBoxes, expectSame, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, press, right, type Box, type View } from './support/toolbar';

const build = useTestBuild();
const VIEWS = [LAPTOP, LAPTOP_SMALL, IPAD_VIEW] as const;
const height = (view: View) => (view.tall ? 56 : 46);
const TOOLS = ['levels-button', 'undo', 'redo', 'clear-design', 'grid-size', 'analysis-toggle', 'hint-button', 'test-speed', 'test-start', 'tool-build', 'tool-select', 'tool-erase', 'material-road', 'material-wood', 'lay-road', 'mirror-toggle'];
const RUN = ['sim-pause', 'sim-slowmo', 'sim-reset'];
const box = async (page: Page, id: string) => (await byTestId(page, id).boundingBox()) as Box;
const legend = (page: Page) => page.locator('.top-bar .legend.stress');

/** One row, this high, with nothing cut off or overlapping, and finger-sized buttons on the iPad. */
async function expectBar(page: Page, view: View, where: string) {
  expect(Math.abs((await barBox(page)).height - height(view)), `${where}: the bar is ${(await barBox(page)).height} px high`).toBeLessThanOrEqual(0.5);
  expect(await barFaults(page), where).toEqual([]);
  if (view.touch) await expectTouchable(page, page.locator('.top-bar button:visible'));
}

for (const view of VIEWS) {
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M20-28, 29: ${view.name}: one row in the toolbar's place, through the run, the result and the replay; the bridge stays still, and the toolbar comes back as it was`, async ({ page }) => {
      await openWith(page, build.url(), 'river-crossing');
      const still = await camera(page);
      const tools = await controlBoxes(page);
      const title = await box(page, 'level-title');
      for (const id of [...TOOLS, 'hud-cost']) await expect(byTestId(page, id), `fixture check: ${id} in Build`).toBeVisible();
      await expect(byTestId(page, 'sim-bar')).toBeHidden();

      await startAndHold(page, view);
      for (const id of [...TOOLS, 'hud-cost']) await expect(byTestId(page, id), `${id} during the run`).toBeHidden();
      await expect(byTestId(page, 'sim-clock')).toHaveText(/^\d+\.\d s$/);
      await expect(byTestId(page, 'fit-view')).toBeEnabled();
      await expect(legend(page)).toHaveText(/<60%\s*60–90%\s*>90%/);
      await expect(byTestId(page, 'sim-reset')).toHaveText('Back to build');
      if (!view.touch) await page.mouse.move(view.size.width / 2, view.size.height / 3); // off the button, which darkens under the pointer
      await expect(byTestId(page, 'sim-reset')).toHaveCSS('background-color', 'rgb(90, 45, 130)');
      await expectBar(page, view, 'held');
      expect(await camera(page), 'the camera during the run').toEqual(still);

      const now = await box(page, 'level-title');
      expect(Math.abs(now.x - title.x) + Math.abs(now.y - title.y), 'the title hasn’t moved').toBeLessThanOrEqual(0.5);
      expect(Math.abs(right(await box(page, 'sim-reset')) - right(tools['test-start'])), 'Back to build ends where Test ended').toBeLessThanOrEqual(1);
      const row = await Promise.all([byTestId(page, 'sim-clock'), byTestId(page, 'level-title'), byTestId(page, 'fit-view'), legend(page), byTestId(page, 'sim-play'), byTestId(page, 'sim-slowmo'), byTestId(page, 'sim-reset')].map(async (l) => (await l.boundingBox())!.x));
      expect(row, 'in order, from the left').toEqual([...row].sort((a, b) => a - b));

      // Nothing floats over the scene any more: just under the bar is the bridge.
      const under = await page.evaluate((y) => [0.1, 0.3, 0.5, 0.9].map((f) => document.elementFromPoint(innerWidth * f, y)?.tagName), height(view) + 12);
      expect(under).toEqual(['CANVAS', 'CANVAS', 'CANVAS', 'CANVAS']);

      await page.keyboard.press('p');
      await fastForwardUntil(page, async () => !!(await sim(page))?.outcome);
      await expect(byTestId(page, 'sim-status')).toHaveText('Success: every vehicle made it across');
      const panel = byTestId(page, 'result-panel');
      await fastForwardUntil(page, () => panel.isVisible());
      await expect(panel).toBeVisible();
      for (const id of RUN) await expect(byTestId(page, id), `${id} behind the result panel`).toBeHidden();
      for (const id of ['sim-clock', 'level-title', 'fit-view', 'sim-status']) await expect(byTestId(page, id), `${id} behind the result panel`).toBeVisible();
      await expect(legend(page)).toBeVisible();
      await expectBar(page, view, 'behind the result panel');
      expect(await camera(page), 'the camera with the result').toEqual(still);

      await openReplay(page);
      for (const id of [...RUN, 'sim-clock', 'sim-status', 'tool-build', 'test-start']) await expect(byTestId(page, id), `${id} in the replay`).toBeHidden();
      await expect(legend(page)).toBeHidden();
      for (const id of ['level-title', 'fit-view']) await expect(byTestId(page, id), `${id} in the replay`).toBeVisible();
      await expectBar(page, view, 'in the replay');
      // The replay's own bar is as it was: three buttons for the speed, its own clock and key.
      for (const id of ['replay-pause', 'replay-play', 'replay-slowmo', 'replay-clock', 'replay-build']) await expect(byTestId(page, id), id).toBeVisible();
      await expect(page.locator('[data-testid="replay-bar"] .legend.stress')).toBeVisible();

      await press(page, view, 'replay-build');
      await expect(byTestId(page, 'sim-bar')).toBeHidden();
      // A button just tapped is still drawn pressed, 2 px lower, for a moment.
      await expect(async () => expectSame(await controlBoxes(page), tools, 'back in Build')).toPass({ timeout: 2000 });
      for (const id of [...TOOLS, 'hud-cost']) await expect(byTestId(page, id), `${id} back in Build`).toBeVisible();
      expect(await camera(page), 'the camera back in Build').toEqual(still);
    });

    test(`AC-M20-29: ${view.name}: the longest title, slow motion and the longest outcome fit together`, async ({ page }) => {
      const pack = worldPack(2);
      await useProfileOn(page, withBests({}, [...MAIN_IDS, pack[0].id as string]));
      await usePackFixtureOn(page, pack);
      await openApp(page, build.url());
      await startLevelById(page, pack[1].id as string);
      await useDesign(page, pack[1].reference);
      await expect(byTestId(page, 'level-title')).toHaveText('Bridges of the world 2 · Covered wooden truss');
      await press(page, view, 'test-speed');
      await press(page, view, 'test-start');
      await fastForwardUntil(page, async () => !!(await sim(page))?.outcome, 120_000, 1000);
      await expect(byTestId(page, 'sim-status'), 'fixture check: the longest outcome').toHaveText('Success: every vehicle made it across');
      await expect(byTestId(page, 'sim-slowmo')).toHaveAttribute('aria-pressed', 'true');
      await expect(byTestId(page, 'sim-pause'), 'fixture check: the run’s buttons are still there').toBeVisible();
      await expectBar(page, view, 'with everything at its longest');
    });
  });
}

for (const view of [LAPTOP, IPAD_VIEW]) {
  test.describe(`${view.name}, from other states`, () => {
    test.use(contextOf(view));

    test(`AC-M20-29: ${view.name}: with Force Analysis open, the bridge moves only as its bar closes, and comes back with it`, async ({ page }) => {
      await openWith(page, build.url(), 'river-crossing');
      const plain = await camera(page);
      await press(page, view, 'analysis-toggle');
      await expect(byTestId(page, 'analysis-bar')).toBeVisible();
      const open = await camera(page);
      expect(open.center.y, 'fixture check: the bar moved the bridge').not.toBeCloseTo(plain.center.y, 2);
      await startAndHold(page, view);
      await expect(byTestId(page, 'analysis-bar')).toBeHidden();
      const during = await camera(page);
      expect(during.zoom).toBeCloseTo(plain.zoom, 3);
      expect(during.center.y, 'as without Force Analysis').toBeCloseTo(plain.center.y, 3);
      await press(page, view, 'sim-reset');
      await expect(byTestId(page, 'analysis-bar')).toBeVisible();
      expect(await camera(page)).toEqual(open);
    });

    // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
    test(`AC-M20-28: ${view.name}: in the sandbox the vehicle picker is out of reach during a test, and the choice is kept`, async ({ page }) => {
      await useProfileOn(page, withBests());
      await openApp(page, build.url());
      await openFreeBuild(page);
      const picker = byTestId(page, 'vehicle-picker');
      await expect(picker).toBeVisible();
      await picker.selectOption('truck');
      await startAndHold(page, view);
      await expect(picker).toBeHidden();
      expect((await sim(page))!.vehicles).toEqual(['truck']);
      await press(page, view, 'sim-reset');
      await expect(picker).toBeVisible();
      await expect(picker).toHaveValue('truck');
    });
  });
}

test.describe('a tablet held upright (not a target)', () => {
  test.use({ viewport: IPAD_PORTRAIT, ...IPAD });
  test('AC-M20-29: under 1000 px wide the row wraps, and nothing is cut off (AC-M12-17)', async ({ page }) => {
    const view: View = { ...IPAD_VIEW, size: IPAD_PORTRAIT };
    await openWith(page, build.url(), 'river-crossing', reference('river-crossing'));
    const before = await design(page);
    await startAndHold(page, view);
    for (const id of ['sim-clock', 'level-title', 'fit-view', 'sim-play', 'sim-slowmo', 'sim-reset']) await expect(byTestId(page, id), id).toBeVisible();
    expect(await barFaults(page)).toEqual([]);
    await expectTouchable(page, page.locator('.top-bar button:visible'));
    await press(page, view, 'sim-reset');
    expect(await design(page)).toEqual(before);
  });
});
