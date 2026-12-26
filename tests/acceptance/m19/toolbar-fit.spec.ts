// M19a slice 2 acceptance: the toolbar still fits (AC-M19-08, the browser half; the size is size-m19a.spec.ts). Nothing
// here depends on the grid size a level opens on: the grid is set to 0.5 m by its label before anything is measured
// (the grid button's width follows its text, and the baseline was taken at "Grid 0.5 m").
//
// Contract (docs/acceptance/M19-usability.md, AC-M19-08):
//   "tool-erase" and "lay-road" replace "delete". At 1280 x 720 (mouse) and 1024 x 768 (touch) the toolbar keeps two rows,
//   both are fully on screen and overlap no control, and every other control's box is within 0.5 px of the box it has on
//   main before M19a (tests/fixtures/m19/toolbar-boxes.json, taken again for M20a's toolbar, M20a revision). Every control keeps its box in every state AC-M13-03 lists, and
//   with Erase on. The 44 x 44 px rule (AC-M12-13) is for the iPad only (revised 2026-12-22, the user agreed). On the laptop the toolbar's
//   buttons are 23.6 px high today and must not move, so Erase and Lay road are checked there to be as high as Build.
// The level-by-level half of AC-M13-03 stays with the M13 layout test (its M19a replacement copy).
import { expect, test, type Page } from '@playwright/test';
import { fastForwardUntil } from '../../support/clock';
import { byTestId, clickAt, cost, editor, useTestBuild } from '../../support/game';
import { bundledLevelJson } from '../../support/level-by-id';
import { useDesign } from '../../support/loop';
import { openReplay } from '../../support/replay';
import { expectTouchable, IPAD } from '../../support/touch';
import { baseline, expectSameBoxes, openForToolbar, retake, setGridByLabel, SIZES, toolbarBoxes, type Box, type ViewName } from './support/slice2-toolbar';

const build = useTestBuild();

const overlapping = (a: Box, b: Box) => a.x < b.x + b.width - 0.5 && b.x < a.x + a.width - 0.5 && a.y < b.y + b.height - 0.5 && b.y < a.y + a.height - 0.5;

/** The number of rows the toolbar's visible items make (by their middles, as heights differ a little). */
const rowCount = (page: Page) =>
  page.locator('.toolbar button, .toolbar select').evaluateAll((els) => { // M20a revision
    const mids = els
      .filter((e) => (e as HTMLElement).offsetParent !== null)
      .map((e) => {
        const r = e.getBoundingClientRect();
        return r.top + r.height / 2;
      })
      .sort((a, b) => a - b);
    return mids.filter((m, i) => i === 0 || m - mids[i - 1] > 10).length;
  });

async function placementChecks(page: Page, url: string, view: ViewName) {
  for (const id of ['first-crossing', 'sandbox', 'stone-arch'] as const) {
    await openForToolbar(page, url, view, id);
    await setGridByLabel(page, 0.5);
    await expect(byTestId(page, 'delete'), `${id}: Delete is gone`).toHaveCount(0);
    for (const t of ['tool-erase', 'lay-road']) await expect(byTestId(page, t), `${id}: ${t}`).toBeVisible();
    const boxes = await toolbarBoxes(page);
    retake(view, id, boxes); // M20a revision
    const before = baseline()[view][id];
    for (const known of Object.keys(before)) if (known !== 'delete') expect(Object.keys(boxes), `${id}: ${known} is still in the toolbar`).toContain(known);
    // M23 revision (AC-M23-77): every control has a new place, so there's nothing on main to compare with; toolbar-places.spec.ts has the order.
    expect(await rowCount(page), `${id}: two rows`).toBe(2);
    const size = SIZES[view];
    for (const t of ['tool-erase', 'lay-road']) {
      const b = boxes[t];
      expect(b.x, `${id}: ${t} left`).toBeGreaterThanOrEqual(0);
      expect(b.y, `${id}: ${t} top`).toBeGreaterThanOrEqual(0);
      expect(b.x + b.width, `${id}: ${t} right`).toBeLessThanOrEqual(size.width + 0.5);
      expect(b.y + b.height, `${id}: ${t} bottom`).toBeLessThanOrEqual(size.height + 0.5);
      for (const [other, o] of Object.entries(boxes)) if (other !== t) expect(overlapping(b, o), `${id}: ${t} overlaps ${other}`).toBe(false);
      const hud = (await page.locator('.hud').boundingBox())!;
      expect(overlapping(b, hud), `${id}: ${t} overlaps the HUD`).toBe(false);
      expect(Math.abs(b.height - boxes['tool-build'].height), `${id}: ${t} as high as Build`).toBeLessThanOrEqual(0.5);
    }
    if (view === 'ipad') await expectTouchable(page, page.locator('[data-testid="tool-erase"], [data-testid="lay-road"]'));
    await page.evaluate(() => localStorage.clear());
  }
}

/** Every AC-M13-03 state (bar Delete's label), and "Erase on", keeps every box as it was on opening. */
async function stateChecks(page: Page, url: string, view: ViewName) {
  await openForToolbar(page, url, view, 'river-crossing');
  await setGridByLabel(page, 0.5);
  await expect(byTestId(page, 'tool-erase'), 'fixture check: M19a’s toolbar').toBeVisible();
  const idle = await toolbarBoxes(page);
  // The same controls, none gone or added, each in its box (M20b revision: the toolbar isn't shown in a test or the replay).
  const same = async (where: string) => {
    const now = await toolbarBoxes(page);
    expect(Object.keys(now).sort(), `${where}: the same controls as on opening`).toEqual(Object.keys(idle).sort());
    expectSameBoxes(now, idle, where);
  };
  const level = bundledLevelJson('river-crossing') as unknown as {
    budget: number;
    reference: { piers?: string[]; members: { material: string }[] };
  };

  await clickAt(page, { x: 0, y: 0 });
  await expect(byTestId(page, 'cancel-placement')).toBeVisible();
  await same('placing');
  await page.keyboard.press('Escape');

  await useDesign(page, level.reference);
  await same('with a design');
  await byTestId(page, 'analysis-toggle').click();
  await same('Force Analysis open');
  await byTestId(page, 'analysis-toggle').click();

  await byTestId(page, 'tool-select').click();
  await clickAt(page, { x: 1, y: 0 });
  expect((await editor(page)).selection?.kind, 'fixture check').toBe('member');
  await same('a member selected');
  await clickAt(page, { x: 2, y: 0 });
  expect((await editor(page)).selection?.kind, 'fixture check').toBe('joint');
  await same('a joint selected');
  const pier = (await page.evaluate(() => window.__bridgeTest!.getLevel().pierSlots)).find((p) => p.id === level.reference.piers?.[0])!;
  await clickAt(page, { x: pier.x + 0.3, y: Math.max(pier.bottomY / 2, -2) });
  expect((await editor(page)).selection, 'fixture check: the bought pier').toEqual({ kind: 'pier', id: pier.id });
  await same('a pier selected');

  await byTestId(page, 'tool-erase').click();
  await expect(byTestId(page, 'tool-erase')).toHaveAttribute('aria-pressed', 'true');
  await same('Erase on');
  await byTestId(page, 'tool-build').click();

  await byTestId(page, 'test-start').click();
  await expect(byTestId(page, 'tool-build'), 'M20b revision: the toolbar isn’t shown during a test').toBeHidden();
  const panel = byTestId(page, 'result-panel');
  await fastForwardUntil(page, () => panel.isVisible());
  await expect(panel).toBeVisible({ timeout: 30_000 });
  await openReplay(page);
  await expect(byTestId(page, 'tool-build'), 'M20b revision: nor in the replay').toBeHidden();
  await byTestId(page, 'replay-build').click();
  await same('back in Build'); // M20b revision

  const heavy = structuredClone(level.reference);
  for (const m of heavy.members) if (m.material === 'wood') m.material = 'steel';
  await useDesign(page, heavy);
  expect(await cost(page), 'fixture check: over budget').toBeGreaterThan(level.budget);
  await same('over budget');
  expect(await rowCount(page), 'two rows').toBe(2);
}

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-M19-08: laptop 1280 x 720: Erase and Lay road fit in two rows, with every other control still there', async ({ page }) => {
  await placementChecks(page, build.url(), 'laptop');
});

test('AC-M19-08: laptop 1280 x 720: every control keeps its box in every AC-M13-03 state and with Erase on', async ({ page }) => {
  await stateChecks(page, build.url(), 'laptop');
});

test.describe('iPad', () => {
  test.use(IPAD);

  // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
  test('AC-M19-08: iPad 1024 x 768: Erase and Lay road are 44 x 44 px or more, fit in two rows, with every other control still there', async ({ page }) => {
    await placementChecks(page, build.url(), 'ipad');
  });

  test('AC-M19-08: iPad 1024 x 768: every control keeps its box in every AC-M13-03 state and with Erase on', async ({ page }) => {
    await stateChecks(page, build.url(), 'ipad');
  });
});
