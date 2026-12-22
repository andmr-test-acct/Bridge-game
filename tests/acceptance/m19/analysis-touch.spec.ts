// M19b1 acceptance: Force Analysis tells you how to look at a piece, and looking never changes the bridge (AC-M19-13).
//
// Contract (docs/acceptance/M19-usability.md, "M19b"):
//   data-testid "analysis-prompt": on a stable bridge with Force Analysis open, "Hover over a piece to see how hard it's working."
//   or, after a touch, "Tap a piece to see how hard it's working." Hidden once a piece has been inspected (its `member-tooltip`
//   shown), until the page is reloaded.
//   By touch, opening Force Analysis from Build or Erase switches to Select; closing it returns to the tool you had. By mouse the
//   tool stays, except Erase switches to Select, and closing returns to Erase. While it's open `tool-erase` is disabled and E does nothing; Build stays usable.
//   A tool you pick while it's open stays when you close it (revised 2026-12-22).
import { expect, test, type Page } from '@playwright/test';
import type { Design } from '../../../src/core/design';
import { byTestId, design, loadFixture, moveTo, useTestBuild } from '../../support/game';
import { toolInUse } from '../../support/hook-m19';
import { startLevelById } from '../../support/level-by-id';
import { openApp, useDesign } from '../../support/loop';
import { openAt } from '../../support/m13-browser';
import { V_IPAD, V_LAPTOP } from '../../support/m14e-states';
import { Fingers, IPAD, IPAD_LANDSCAPE } from '../../support/touch';

const build = useTestBuild();
const HOVER = "Hover over a piece to see how hard it's working.";
const TAP = "Tap a piece to see how hard it's working.";
const BRIDGE = loadFixture<Design>('m19/joined-1.5m.json');
const EMPTY = { schemaVersion: 1, joints: [], members: [] };
/** The middle of the reference's middle top piece, M14 (T2 to T3). */
const ON_M14 = { x: 4, y: 1.5 };
/** The middle of the first road piece, M1. */
const ON_M1 = { x: 1, y: 0 };

const prompt = (page: Page) => byTestId(page, 'analysis-prompt');
const tooltip = (page: Page) => byTestId(page, 'member-tooltip');
const screenOf = (page: Page, p: { x: number; y: number }) =>
  page.evaluate(async (q) => {
    const s = window.__bridgeTest!.worldToScreen(q);
    const r = document.querySelector('[data-testid="scene-canvas"]')!.getBoundingClientRect();
    return { x: s.x + r.left, y: s.y + r.top };
  }, p);

async function open(page: Page, vp: typeof V_LAPTOP, bridge: unknown = BRIDGE) {
  await openAt(page, build.url(), vp.size, 'first-crossing');
  await useDesign(page, bridge);
}

test.describe('laptop (mouse)', () => {
  test('AC-M19-13: mouse: the prompt says to hover, goes after one piece, stays away across closing and levels, and returns after a reload', async ({ page }) => {
    test.setTimeout(60_000);
    await open(page, V_LAPTOP);
    await byTestId(page, 'analysis-toggle').click();
    await expect(prompt(page)).toBeVisible();
    await expect(prompt(page)).toHaveText(HOVER);
    expect(await toolInUse(page), 'by mouse the tool stays').toBe('build');

    await moveTo(page, ON_M14);
    await expect(tooltip(page), 'fixture check: a piece is inspected').toContainText('M14');
    await expect(prompt(page)).toBeHidden();
    await page.mouse.move(1, 1);
    await expect(prompt(page), 'and doesn’t come back').toBeHidden();

    await byTestId(page, 'analysis-toggle').click();
    await byTestId(page, 'analysis-toggle').click();
    await expect(byTestId(page, 'analysis-bar')).toBeVisible();
    await expect(prompt(page), 'closed and reopened').toBeHidden();

    await byTestId(page, 'analysis-toggle').click();
    await byTestId(page, 'levels-button').click();
    await startLevelById(page, 'wider-gap');
    await useDesign(page, loadFixture('m19/wider-gap-reference.json'));
    await byTestId(page, 'analysis-toggle').click();
    await expect(byTestId(page, 'analysis-legend'), 'fixture check: a stable bridge').toBeVisible();
    await expect(prompt(page), 'another level').toBeHidden();

    await page.reload();
    await openApp(page, build.url());
    await startLevelById(page, 'first-crossing');
    await useDesign(page, BRIDGE);
    await byTestId(page, 'analysis-toggle').click();
    await expect(prompt(page), 'after a reload').toHaveText(HOVER);
    await expect(prompt(page)).toBeVisible();
  });

  test('AC-M19-13: no prompt on a bridge that isn’t stable, or with Force Analysis closed', async ({ page }) => {
    await open(page, V_LAPTOP, loadFixture('m19/road-only.json'));
    await byTestId(page, 'analysis-toggle').click();
    await expect(byTestId(page, 'analysis-message'), 'fixture check: unstable').toBeVisible();
    await expect(prompt(page)).toBeHidden();
    await useDesign(page, BRIDGE);
    await expect(prompt(page), 'there for a stable one').toBeVisible();
    await byTestId(page, 'analysis-toggle').click();
    await expect(prompt(page)).toBeHidden();
  });

  test('AC-M19-13: mouse: Erase switches to Select, and Erase and E are off while it’s open; Build still works', async ({ page }) => {
    await open(page, V_LAPTOP);
    await byTestId(page, 'tool-erase').click();
    expect(await toolInUse(page)).toBe('erase');
    await byTestId(page, 'analysis-toggle').click();
    expect(await toolInUse(page)).toBe('select');
    await expect(byTestId(page, 'tool-erase')).toBeDisabled();
    await page.keyboard.press('e');
    expect(await toolInUse(page), 'E does nothing').toBe('select');
    await expect(byTestId(page, 'tool-build')).toBeEnabled();
    await byTestId(page, 'tool-build').click();
    expect(await toolInUse(page)).toBe('build');
    await byTestId(page, 'analysis-toggle').click();
    await expect(byTestId(page, 'tool-erase'), 'on again once it’s closed').toBeEnabled();
  });

  test('AC-M19-13: mouse: opened from Erase, closing it returns you to Erase', async ({ page }) => {
    await open(page, V_LAPTOP);
    await byTestId(page, 'tool-erase').click();
    await byTestId(page, 'analysis-toggle').click();
    expect(await toolInUse(page)).toBe('select');
    await byTestId(page, 'analysis-toggle').click();
    expect(await toolInUse(page)).toBe('erase');
  });

  // Revised 2026-12-22 (play safety; the user agreed): a tool you pick while it's open stays, so Erase can't come back unasked.
  test('AC-M19-13: mouse: a tool picked while it’s open stays when you close it, so Erase doesn’t come back', async ({ page }) => {
    await open(page, V_LAPTOP);
    // Build, and Select although it is already the tool in use.
    for (const pick of ['build', 'select'] as const) {
      await byTestId(page, 'tool-erase').click();
      await byTestId(page, 'analysis-toggle').click();
      expect(await toolInUse(page), 'fixture check').toBe('select');
      await byTestId(page, `tool-${pick}`).click();
      await byTestId(page, 'analysis-toggle').click();
      expect(await toolInUse(page)).toBe(pick);
    }
  });

  test('AC-M19-13: opening with the F key also turns Erase off', async ({ page }) => {
    await open(page, V_LAPTOP);
    await page.keyboard.press('e');
    expect(await toolInUse(page), 'fixture check').toBe('erase');
    await page.keyboard.press('f');
    await expect(byTestId(page, 'analysis-bar')).toBeVisible();
    expect(await toolInUse(page)).toBe('select');
    await expect(byTestId(page, 'tool-erase')).toBeDisabled();
  });
});

test.describe('iPad (touch)', () => {
  test.use(IPAD);
  const touchPad = { ...V_IPAD, size: IPAD_LANDSCAPE };

  test('AC-M19-13: touch: with Erase on, opening Force Analysis and tapping a piece shows its tooltip and changes nothing', async ({ page }) => {
    test.setTimeout(60_000);
    await open(page, touchPad, EMPTY);
    await useDesign(page, BRIDGE);
    const before = await design(page);
    const fingers = await Fingers.on(page);
    await byTestId(page, 'tool-erase').tap();
    expect(await toolInUse(page), 'fixture check: Erase is on').toBe('erase');
    await byTestId(page, 'analysis-toggle').tap();
    expect(await toolInUse(page)).toBe('select');
    await expect(byTestId(page, 'tool-erase')).toBeDisabled();
    await expect(prompt(page)).toHaveText(TAP);

    await fingers.tap(await screenOf(page, ON_M14));
    await expect(tooltip(page)).toContainText('M14');
    await expect(prompt(page), 'gone after one piece').toBeHidden();
    await fingers.tap(await screenOf(page, ON_M1));
    await expect(tooltip(page)).toContainText('M1:');
    expect(await design(page), 'looking changes nothing').toEqual(before);

    await byTestId(page, 'analysis-toggle').tap();
    expect(await toolInUse(page), 'back to Erase').toBe('erase');
    // The only undo step is the one that loaded the bridge, so one undo empties the design.
    await byTestId(page, 'undo').tap();
    await expect.poll(async () => (await design(page)).members.length, 'no new undo step').toBe(0);
  });

  test('AC-M19-13: touch: from Build it switches to Select, and closing returns to Build', async ({ page }) => {
    await open(page, touchPad);
    expect(await toolInUse(page)).toBe('build');
    await byTestId(page, 'analysis-toggle').tap();
    expect(await toolInUse(page)).toBe('select');
    await byTestId(page, 'analysis-toggle').tap();
    expect(await toolInUse(page)).toBe('build');
  });
});
