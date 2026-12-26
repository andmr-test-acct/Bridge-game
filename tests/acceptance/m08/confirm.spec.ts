// M8 acceptance: the guide asks first (AC-M8-04).
//
// Contract (data-testid, docs/acceptance/M08-hints-solution.md, Conventions): any action that would show the guide on
// a visit that isn't yet assisted (revealing hint 3, revealing hint 4, or a "Show guide" button: "hint-guide-partial",
// "hint-guide-full") first opens "hint-confirm", a modal dialog (role="dialog" or a modal <dialog>) titled
// "Show part of the solution?" (hint 3, the partial guide) or "Show the full solution?" (hint 4, the full guide), with
// the body below, "hint-confirm-ok" (Show it) and "hint-confirm-cancel" (Cancel). Show it goes ahead and makes the
// visit assisted. Cancel, Esc or a tap outside does nothing: no hint revealed, the count unchanged, localStorage
// unchanged. Once the visit is assisted, showing either guide doesn't ask. Hints 1 and 2 never ask.
// Hook: getHints() (tests/support/hook-m08.ts).
import { expect, test, type Page } from '@playwright/test';
import { byTestId, editor, useTestBuild } from '../../support/game';
import { designM8, drawnOverlay, hints } from '../../support/hook-m08';
import { confirmBody, confirmTitle, nextFrame, revealTo, storage } from '../../support/help';
import { openApp, screen, startLevel } from '../../support/loop';
import { hintLeft } from '../../support/hint-label'; // M23 revision (AC-M23-88)

const build = useTestBuild();
const dialog = (page: Page) => byTestId(page, 'hint-confirm');

/** The dialog is open, a dialog, with the exact text for this kind of guide. */
async function expectAsks(page: Page, kind: 'partial' | 'full', what: string) {
  await expect(dialog(page), what).toBeVisible();
  const role = await dialog(page).evaluate((el) => el.getAttribute('role') ?? (el.tagName === 'DIALOG' ? 'dialog' : null));
  expect(['dialog', 'alertdialog'], `${what}: a dialog`).toContain(role);
  await expect(dialog(page), what).toContainText(confirmTitle(kind));
  await expect(dialog(page), what).toContainText(confirmBody(kind));
  await expect(byTestId(page, 'hint-confirm-ok')).toHaveText('Show it');
  await expect(byTestId(page, 'hint-confirm-cancel')).toHaveText('Cancel');
  expect((await hints(page)).confirmOpen, what).toBe(true);
}

test('AC-M8-04: hints 1 and 2 never ask', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  for (let i = 1; i <= 2; i++) {
    await byTestId(page, 'hint-button').click();
    await expect(dialog(page)).toBeHidden();
    expect(await hints(page)).toMatchObject({ revealed: i, confirmOpen: false, visitAssisted: false, guide: 'off' });
  }
});

test('AC-M8-04: revealing hint 3 asks first, with the exact text; Cancel, Esc and a tap outside reveal nothing and record nothing', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  await revealTo(page, 2);
  const before = await storage(page);
  const d0 = await designM8(page);

  for (const how of ['cancel', 'esc', 'outside'] as const) {
    await byTestId(page, 'hint-button').click();
    await expectAsks(page, 'partial', how);
    expect((await hints(page)).revealed, `${how}: not revealed while asking`).toBe(2);
    if (how === 'cancel') await byTestId(page, 'hint-confirm-cancel').click();
    if (how === 'esc') await page.keyboard.press('Escape');
    if (how === 'outside') await page.mouse.click(5, page.viewportSize()!.height - 5);

    await expect(dialog(page), how).toBeHidden();
    expect(await hints(page), how).toMatchObject({ revealed: 2, confirmOpen: false, visitAssisted: false, guide: 'off' });
    await nextFrame(page);
    expect(await drawnOverlay(page), how).toBeNull();
    await expect(byTestId(page, 'hint-panel').locator('[data-testid="hint-item"]'), how).toHaveCount(2);
    await expect(byTestId(page, 'hint-button'), how).toHaveText(hintLeft(2));
    expect(await screen(page), `${how}: still in Build`).toBe('build');
    expect(await designM8(page), `${how}: the design is untouched`).toEqual(d0);
    expect((await editor(page)).placing, `${how}: nothing placed`).toBeNull();
    expect(await storage(page), `${how}: localStorage unchanged`).toEqual(before);
  }

  await byTestId(page, 'hint-button').click();
  await byTestId(page, 'hint-confirm-ok').click();
  await expect(dialog(page)).toBeHidden();
  expect(await hints(page), 'Show it goes ahead and makes the visit assisted').toMatchObject({ revealed: 3, visitAssisted: true, guide: 'partial', confirmOpen: false });
});

test('AC-M8-04: on a visit that isn’t assisted, hint 4 and each Show guide button ask, with the full or the partial wording', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  await revealTo(page, 3);
  await byTestId(page, 'levels-button').click();
  await startLevel(page, 1); // a new visit: not assisted
  expect((await hints(page)).visitAssisted, 'fixture check: a new visit').toBe(false);

  await byTestId(page, 'hint-button').click();
  await expectAsks(page, 'full', 'revealing hint 4');
  await byTestId(page, 'hint-confirm-cancel').click();
  expect((await hints(page)).revealed).toBe(3);

  await byTestId(page, 'hint-guide-partial').click();
  await expectAsks(page, 'partial', 'the partial guide’s Show guide');
  await page.keyboard.press('Escape');
  expect(await hints(page)).toMatchObject({ guide: 'off', visitAssisted: false });

  await byTestId(page, 'hint-button').click();
  await expectAsks(page, 'full', 'revealing hint 4 again');
  await byTestId(page, 'hint-confirm-ok').click();
  expect(await hints(page)).toMatchObject({ revealed: 4, guide: 'full', visitAssisted: true });
});

test('AC-M8-04: once the visit is assisted, showing either guide again doesn’t ask', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  await revealTo(page, 4); // asks once, at hint 3
  for (const id of ['hint-guide-full', 'hint-guide-partial', 'hint-guide-partial', 'hint-guide-full'] as const) {
    await byTestId(page, id).click();
    await expect(dialog(page), id).toBeHidden();
    expect((await hints(page)).confirmOpen).toBe(false);
  }
  expect((await hints(page)).guide).toBe('full');

  // After a new visit's confirmation, the same.
  await byTestId(page, 'levels-button').click();
  await startLevel(page, 1);
  await byTestId(page, 'hint-guide-partial').click();
  await expectAsks(page, 'partial', 'a new visit');
  await byTestId(page, 'hint-confirm-ok').click();
  await byTestId(page, 'hint-guide-full').click();
  await expect(dialog(page), 'the visit is assisted now').toBeHidden();
  expect((await hints(page)).guide).toBe('full');
});
