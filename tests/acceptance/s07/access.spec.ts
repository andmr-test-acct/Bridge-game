// S7a: keyboard, screen reader, touch and layouts (AC-S7-06). Contract: see ./support.ts. S1's wide test font (tests/support/fonts.conf).
import { expect, test, type Locator, type Page } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { IPAD_LANDSCAPE, IPAD_PORTRAIT, expectTouchable } from '../../support/touch';
import { meet, right, bottom } from '../m20/support/toolbar';
import {
  click, d, form, nameField, openEdit, openEdited, openForm, press, question, sandboxSaves, saveCopyButton, state,
} from './support';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });

const inside = (dialog: Locator) => dialog.evaluate((e) => e.contains(document.activeElement));
const nativeOpen = (dialog: Locator) => dialog.evaluate((e) => {
  const native = e.closest('dialog') ?? e.querySelector('dialog');
  return !!native && (native as HTMLDialogElement).open;
});

async function ask(page: Page) {
  await press(page, 'back');
  await expect(question(page)).toBeVisible();
}

test('AC-S7-06: the name form is a native dialog: focus on the selected name, Tab stays in, Space types, Escape cancels', async ({ page }) => {
  await openEdited(page, build.url());
  await openForm(page);
  const field = nameField(page);
  expect(await nativeOpen(form(page))).toBe(true);
  await expect(form(page)).toHaveRole('dialog');
  await expect(field).toBeFocused();
  await expect(field).toHaveAccessibleName(/name/i);
  await page.keyboard.press('Space');
  await expect(field).toHaveValue(' ');
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    expect(await inside(form(page)), `Tab ${i + 1}`).toBe(true);
  }
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Shift+Tab');
    expect(await inside(form(page)), `Shift+Tab ${i + 1}`).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(form(page)).toBeHidden();
  await expect(saveCopyButton(page)).toBeFocused();
});

test('AC-S7-06: Enter activates Cancel, and after Save focus moves to the bridge’s name', async ({ page }) => {
  await openEdited(page, build.url());
  await openForm(page);
  await d(page, 'copy-cancel').focus();
  await page.keyboard.press('Enter');
  await expect(form(page)).toBeHidden();
  await expect(saveCopyButton(page)).toBeFocused();
  await openForm(page);
  await d(page, 'copy-save').focus();
  await page.keyboard.press('Enter');
  await expect(form(page)).toBeHidden();
  await expect(d(page, 'bridge')).toBeFocused();
});

test('AC-S7-06: the question is a native dialog with focus on Stay, so Enter never leaves or saves', async ({ page }) => {
  await openEdited(page, build.url());
  await ask(page);
  expect(await nativeOpen(question(page))).toBe(true);
  await expect(d(page, 'leave-stay')).toBeFocused();
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    expect(await inside(question(page)), `Tab ${i + 1}`).toBe(true);
  }
  await d(page, 'leave-stay').focus();
  await page.keyboard.press('Space');
  await expect(question(page)).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(question(page)).toBeHidden();
  await expect(d(page, 'back')).toBeFocused();
  await ask(page);
  await page.keyboard.press('Escape');
  await expect(question(page)).toBeHidden();
  await expect(d(page, 'back')).toBeFocused();
  expect((await state(page))?.tally.pieces).toBe(25);
});

test('AC-S7-06: each heading and message is read out once', async ({ page }) => {
  await openEdited(page, build.url(), sandboxSaves([{ name: 'Mine' }]));
  await ask(page);
  await expect(question(page)).toHaveAccessibleName('Leave your changes?');
  expect((await question(page).ariaSnapshot()).match(/heading "Leave your changes\?"/g)).toHaveLength(1);
  await press(page, 'leave-stay');
  await openForm(page);
  await expect(form(page)).toHaveAccessibleName('Save a copy');
  expect((await form(page).ariaSnapshot()).match(/heading "Save a copy"/g)).toHaveLength(1);
  await nameField(page).fill('Mine');
  await press(page, 'copy-save');
  const error = d(page, 'copy-error');
  await expect(error).toBeVisible();
  expect((await form(page).ariaSnapshot()).match(/This level already has a remix with that name\./g)).toHaveLength(1);
});

test.describe('iPad landscape, touch', () => {
  test.use({ viewport: IPAD_LANDSCAPE, hasTouch: true });
  test('AC-S7-06: every new control is at least 44 by 44', async ({ page }) => {
    await openEdited(page, build.url(), sandboxSaves([{ name: 'Mine' }]));
    // expectTouchable skips what isn't there, so each control is checked to be visible first.
    const touchable = async (control: Locator) => {
      await expect(control).toBeVisible();
      await expectTouchable(page, control);
    };
    await touchable(saveCopyButton(page));
    await openEdit(page);
    await touchable(saveCopyButton(page));
    await press(page, 'done-edit');
    await click(saveCopyButton(page));
    for (const id of ['copy-name', 'copy-cancel', 'copy-save']) await touchable(d(page, id));
    await press(page, 'copy-cancel');
    await ask(page);
    for (const id of ['leave-stay', 'leave-go', 'leave-save']) await touchable(d(page, id));
  });
});

/** Every one of these is in the viewport, none overlaps another, none is clipped. */
async function apart(page: Page, controls: Locator[]) {
  const { width, height } = page.viewportSize()!;
  const boxes = [];
  for (const control of controls) {
    await expect(control).toBeVisible();
    const box = (await control.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(-0.5);
    expect(box.y).toBeGreaterThanOrEqual(-0.5);
    expect(right(box)).toBeLessThanOrEqual(width + 0.5);
    expect(bottom(box)).toBeLessThanOrEqual(height + 0.5);
    // A field may scroll its own long text.
    expect(await control.evaluate((e) => e.tagName === 'INPUT' || e.scrollWidth <= e.clientWidth + 1 || getComputedStyle(e).display === 'inline')).toBe(true);
    for (const other of boxes) expect(meet(box, other), `${await control.getAttribute('data-testid')} overlaps`).toBe(false);
    boxes.push(box);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  return boxes;
}

const wide = 'W'.repeat(40);

async function layouts(page: Page) {
  await openEdited(page, build.url(), sandboxSaves([{ name: wide }]));
  const top = d(page, 'top');
  const row = await apart(page, [d(page, 'back'), d(page, 'bridge'), top.getByText('Temporary copy', { exact: true }), saveCopyButton(page), d(page, 'menu')]);
  // One row: each shares some height with Back.
  for (const box of row) expect(box.y < bottom(row[0]) && bottom(box) > row[0].y, 'one row').toBe(true);

  await openEdit(page);
  const bar = await apart(page, [d(page, 'back'), d(page, 'done-edit'), saveCopyButton(page)]);
  for (const button of await page.locator('.toolbar button:visible').all()) {
    const under = (await button.boundingBox())!;
    for (const box of bar) expect(meet(box, under), 'Edit’s bar covers the toolbar').toBe(false);
  }
  await press(page, 'done-edit');

  await openForm(page);
  await nameField(page).fill(wide);
  await press(page, 'copy-save');
  await apart(page, [nameField(page), d(page, 'copy-error'), d(page, 'copy-cancel'), d(page, 'copy-save')]);
  await apart(page, [form(page)]);
  await press(page, 'copy-cancel');
  await ask(page);
  await apart(page, [d(page, 'leave-stay'), d(page, 'leave-go'), d(page, 'leave-save')]);
  await apart(page, [question(page)]);
}

for (const [width, height, touch, dpr] of [
  [1024, 768, true, 2], [1180, 820, true, 2], [1280, 800, false, 1], [1366, 768, false, 1], [1280, 720, false, 1],
] as const) {
  test.describe(`${width} x ${height}`, () => {
    test.use({ viewport: { width, height }, hasTouch: touch, deviceScaleFactor: dpr });
    test(`AC-S7-06: ${width} × ${height} fits the top bar, Edit’s bar and both dialogs`, async ({ page }) => {
      await layouts(page);
    });
  });
}

test.describe('iPad portrait', () => {
  test.use({ viewport: IPAD_PORTRAIT, hasTouch: true });
  test('AC-S7-06: portrait leaves Save a copy and both dialogs reachable', async ({ page }) => {
    await openEdited(page, build.url());
    await openForm(page);
    for (const id of ['copy-name', 'copy-cancel', 'copy-save']) {
      await d(page, id).scrollIntoViewIfNeeded();
      await expect(d(page, id)).toBeInViewport({ ratio: 0.99 });
    }
    await press(page, 'copy-cancel');
    await ask(page);
    for (const id of ['leave-stay', 'leave-go', 'leave-save']) {
      await d(page, id).scrollIntoViewIfNeeded();
      await expect(d(page, id)).toBeInViewport({ ratio: 0.99 });
    }
  });
});
