// M18a1 acceptance, the browser half of AC-M18-06: the pack-scoped toolbar and its two-row guard. Uses the fixture pack `world`
// (materials road and wood), and Heavy river as the main level that shows all four buttons.
//
// Contract (docs/acceptance/M18-real-bridges.md, AC-M18-06): the toolbar's material buttons keep data-testid="material-<id>".
//   Main levels (and the sandbox): the same four buttons as today, in order road, wood, steel, cable; a material the level
//   doesn't list is disabled and titled "Locked on this level". Second-pack levels: only the level's own materials. On every
//   second-pack level at 1024 × 768 with touch, the toolbar is at most two rows (about 96 px, as on Heavy river today) and every
//   material button is at least 44 × 44 px. From M18a2 the guard runs on every world level; here, on the fixture pack.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { openApp, screen } from '../../support/loop';
import { usePackFixtureOn, useSavedProgressOn } from '../../support/m18-packs';
import { IPAD, IPAD_LANDSCAPE } from '../../support/touch';

const build = useTestBuild();
test.use(IPAD);

async function openLevelTile(page: Page, id: string) {
  await usePackFixtureOn(page);
  await useSavedProgressOn(page, 'm18-before-m18-all-ten');
  await page.setViewportSize(IPAD_LANDSCAPE);
  await openApp(page, build.url());
  await byTestId(page, 'menu-play').tap();
  await page.locator(`[data-testid="level-tile"][data-level-id="${id}"]`).scrollIntoViewIfNeeded();
  await page.locator(`[data-testid="level-tile"][data-level-id="${id}"]`).tap();
  await expect.poll(() => screen(page)).toBe('build');
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe(id);
}

const materialButtons = (page: Page) => page.locator('[data-testid^="material-"]:visible');
const names = (page: Page) => materialButtons(page).evaluateAll((bs) => bs.map((b) => b.getAttribute('data-testid')));

/** The number of rows the visible material buttons sit in, and the height they span. */
async function rowsOf(page: Page): Promise<{ rows: number; span: number }> {
  const boxes = await materialButtons(page).evaluateAll((bs) => bs.map((b) => {
    const r = b.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom };
  }));
  const tops: number[] = [];
  for (const b of boxes) if (!tops.some((t) => Math.abs(t - b.top) < 8)) tops.push(b.top);
  return { rows: tops.length, span: Math.max(...boxes.map((b) => b.bottom)) - Math.min(...boxes.map((b) => b.top)) };
}

async function expectBigEnough(page: Page) {
  for (const b of await materialButtons(page).all()) {
    const box = (await b.boundingBox())!;
    const name = await b.getAttribute('data-testid');
    expect(box.width, `${name} width`).toBeGreaterThanOrEqual(44);
    expect(box.height, `${name} height`).toBeGreaterThanOrEqual(44);
  }
}

test('AC-M18-06: a second-pack level shows only its own materials (road, wood), each at least 44 × 44 px, in at most two rows (iPad landscape)', async ({ page }) => {
  await openLevelTile(page, 'world-fixture-1');
  expect(await names(page)).toEqual(['material-road', 'material-wood']);
  await expectBigEnough(page);
  const { rows, span } = await rowsOf(page);
  expect(rows).toBeLessThanOrEqual(2);
  expect(span, 'at most two rows of buttons, about 96 px').toBeLessThanOrEqual(98);
  // No locked placeholders for the missing materials either.
  for (const id of ['steel', 'cable']) await expect(byTestId(page, `material-${id}`)).toBeHidden();
});

test('AC-M18-06: a main level keeps its four buttons in today’s order, the unlisted ones disabled and titled "Locked on this level" (iPad landscape, two rows at most)', async ({ page }) => {
  await openLevelTile(page, 'first-crossing');
  expect(await names(page)).toEqual(['material-road', 'material-wood', 'material-steel', 'material-cable']);
  await expectBigEnough(page);
  for (const id of ['steel', 'cable']) {
    await expect(byTestId(page, `material-${id}`)).toBeDisabled();
    await expect(byTestId(page, `material-${id}`)).toHaveAttribute('title', 'Locked on this level');
  }
  await expect(byTestId(page, 'material-wood')).toBeEnabled();
  expect((await rowsOf(page)).rows).toBeLessThanOrEqual(2);
});

test('AC-M18-06: Heavy river (the reference for the two-row guard) shows four buttons in at most two rows, about 96 px', async ({ page }) => {
  await openLevelTile(page, 'heavy-river');
  expect(await names(page)).toEqual(['material-road', 'material-wood', 'material-steel', 'material-cable']);
  const { rows, span } = await rowsOf(page);
  expect(rows).toBeLessThanOrEqual(2);
  expect(span).toBeLessThanOrEqual(98);
});
