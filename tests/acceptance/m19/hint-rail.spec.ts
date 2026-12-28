// M19b1 acceptance: you always see the hint you asked for, and can ask why (AC-M19-11). Laptop and iPad (1024 x 768, touch).
//
// Contract (docs/acceptance/M19-usability.md, "M19b"):
//   Pressing `hint-button` with the left rail collapsed (`left-rail-toggle` aria-expanded "false") opens the rail, expands the
//   panel and brings the new hint's `hint-item` fully into `hint-panel` (AC-M14-35's rule: an item taller than the panel has its
//   top at the panel's top). Cancelling the confirmation leaves the rail as it was.
//   Hints 1 and 2 with a `why` have a button in their item: data-testid "hint-why-toggle", text "Why?", aria-expanded "false",
//   "true" after a press; the text is in the same item as data-testid "hint-why", hidden until then. A hint without `why` (and
//   hints 3 and 4) has no button.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, loadFixture, openLevel, useTestBuild } from '../../support/game';
import { helpLevel, hintItem, revealTo } from '../../support/help';
import { hints } from '../../support/hook-m08';
import { contains } from '../../support/hook-m13';
import { openAt } from '../../support/m13-browser';
import { V_IPAD, V_LAPTOP, type Viewport } from '../../support/m14e-states';
import { expectTouchable } from '../../support/touch';
import { hintLeft } from '../../support/hint-label'; // M23 revision (AC-M23-88)

const build = useTestBuild();
const wording = loadFixture<{ levels: Record<string, { text: string[]; why: string[] }> }>('m19/hint-wording.json').levels['first-crossing'];

const rail = (page: Page) => byTestId(page, 'left-rail-toggle');

async function press(page: Page, vp: Viewport, id: string) {
  if (vp.touch) await byTestId(page, id).tap();
  else await byTestId(page, id).click();
}

async function expectInView(page: Page, n: number) {
  await expect(byTestId(page, 'hint-panel')).toBeVisible();
  await expect
    .poll(async () => {
      const panel = (await byTestId(page, 'hint-panel').boundingBox())!;
      const box = await hintItem(page, n).boundingBox();
      if (!box) return false;
      if (box.height <= panel.height + 1) return contains(panel, box, 1);
      return box.y - panel.y >= -1 && box.y - panel.y <= 8;
    }, `hint ${n} fully in view`)
    .toBe(true);
}

async function collapseRail(page: Page, vp: Viewport) {
  await press(page, vp, 'left-rail-toggle');
  await expect(rail(page), 'fixture check: the rail is collapsed').toHaveAttribute('aria-expanded', 'false');
}

async function expectOpened(page: Page, n: number) {
  await expect(rail(page), `hint ${n}: the rail opens`).toHaveAttribute('aria-expanded', 'true');
  await expect(byTestId(page, 'hint-toggle'), `hint ${n}: the panel is expanded`).toHaveText('Hide hints');
  await expectInView(page, n);
}

for (const vp of [V_LAPTOP, V_IPAD] as Viewport[]) {
  test.describe(vp.name, () => {
    test.use({ hasTouch: vp.touch });

    test(`AC-M19-11: ${vp.name}: with the rail collapsed, each of the four hints opens it and is brought into view; one press, one hint; Cancel leaves the rail shut`, async ({ page }) => {
      test.setTimeout(60_000);
      await openAt(page, build.url(), vp.size, 'first-crossing');
      const button = byTestId(page, 'hint-button');
      for (const n of [1, 2]) {
        await collapseRail(page, vp);
        await press(page, vp, 'hint-button');
        await expectOpened(page, n);
        expect((await hints(page)).revealed, 'one press, one hint').toBe(n);
        await expect(button).toHaveText(hintLeft(4 - n));
      }

      await collapseRail(page, vp);
      await press(page, vp, 'hint-button');
      await expect(byTestId(page, 'hint-confirm')).toBeVisible();
      await press(page, vp, 'hint-confirm-cancel');
      await expect(byTestId(page, 'hint-confirm')).toBeHidden();
      await expect(rail(page), 'Cancel leaves the rail as it was').toHaveAttribute('aria-expanded', 'false');
      expect((await hints(page)).revealed).toBe(2);

      await press(page, vp, 'hint-button');
      await press(page, vp, 'hint-confirm-ok');
      await expectOpened(page, 3);
      await expect(button).toHaveText(hintLeft(1));

      await collapseRail(page, vp);
      await press(page, vp, 'hint-button');
      await expectOpened(page, 4);
      expect((await hints(page)).revealed).toBe(4);
      await expect(button).toHaveText('No more hints');
    });

    test(`AC-M19-11: ${vp.name}: hints 1 and 2 have a closed "Why?" that shows their text`, async ({ page }) => {
      await openAt(page, build.url(), vp.size, 'first-crossing');
      await press(page, vp, 'hint-button');
      await press(page, vp, 'hint-button');
      for (const n of [1, 2]) {
        const toggle = hintItem(page, n).locator('[data-testid="hint-why-toggle"]');
        await expect(toggle, `hint ${n}`).toHaveText('Why?');
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        if (vp.touch) {
          await toggle.scrollIntoViewIfNeeded();
          await expectTouchable(page, toggle);
        }
        await expect(hintItem(page, n).locator('[data-testid="hint-why"]'), 'closed at first').toBeHidden();
      }
      for (const n of [1, 2]) {
        const toggle = hintItem(page, n).locator('[data-testid="hint-why-toggle"]');
        if (vp.touch) await toggle.tap();
        else await toggle.click();
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        const why = hintItem(page, n).locator('[data-testid="hint-why"]');
        await expect(why).toBeVisible();
        await expect(why).toHaveText(wording.why[n - 1]);
        if (n === 1) await expect(hintItem(page, 2).locator('[data-testid="hint-why"]'), 'the other stays closed').toBeHidden();
      }
      await revealTo(page, 3);
      await expect(hintItem(page, 3).locator('[data-testid="hint-why-toggle"]'), 'none on hint 3').toHaveCount(0);
    });
  });
}

test('AC-M19-11: a hint without `why` has no button, and the same level with one does', async ({ page }) => {
  const level = helpLevel();
  await openLevel(page, build.url(), level);
  await revealTo(page, 2);
  await expect(hintItem(page, 1)).toContainText(level.hints.text[0]);
  await expect(byTestId(page, 'hint-why-toggle'), 'no why in the level, no button').toHaveCount(0);

  await openLevel(page, build.url(), { ...level, id: `${level.id}-why`, hints: { ...level.hints, why: ['Because one.', 'Because two.'] } });
  await revealTo(page, 2);
  await expect(byTestId(page, 'hint-why-toggle')).toHaveCount(2);
});
