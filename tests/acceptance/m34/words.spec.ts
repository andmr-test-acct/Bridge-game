// M34 on screen: one name for each section and for saved bridges (docs/acceptance/M34-one-name.md).
// Contract: words only. Test IDs, hook methods and saved data are unchanged.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { openApp, runTest, screen } from '../../support/loop';
import { boot, cleared, list } from '../s01/ui';
import { atSandbox, carry, KEY, record, remixButton, seedSaves } from '../s06/support';
import { d, form, nameField, open, openForm, openEdit, press } from '../s07/support';
import { button, field, free, piece, openForm as openFreeForm, seeds } from '../s12/support';

const build = useTestBuild();

/** No old section name in the text on screen or in any accessible name. */
async function noOldNames(page: Page, where: string) {
  const text = (await page.locator('body').innerText()) + '\n' + (await page.locator('body').ariaSnapshot());
  expect(text.match(/.*(sandbox|destroy it|free build|your bridges|campaign).*/i)?.[0], where).toBeUndefined();
}

/** The button's label is on one line, it's on screen, and no two controls cover each other. */
async function fits(page: Page, id: string, size: { width: number; height: number }) {
  const found = await page.evaluate((id) => {
    const target = document.querySelector(`[data-testid="${id}"]`)!;
    const range = document.createRange();
    range.selectNodeContents(target);
    const lines = new Set([...range.getClientRects()].map((r) => Math.round(r.top / 4))).size;
    const boxes = [...document.querySelectorAll('button, select, input')]
      .filter((e) => e.checkVisibility({ checkVisibilityCSS: true }))
      .map((e) => ({ name: e.getAttribute('data-testid') ?? e.textContent ?? e.tagName, r: e.getBoundingClientRect() }))
      .filter((b) => b.r.width > 1 && b.r.height > 1);
    const overlaps: string[] = [];
    boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => {
      if (Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 1 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 1)
        overlaps.push(`${a.name} / ${b.name}`);
    }));
    const r = target.getBoundingClientRect();
    return { lines, overlaps, count: boxes.length, left: r.left, right: r.right, bottom: r.bottom };
  }, id);
  const at = `${size.width}×${size.height}`;
  expect(found.count, `fixture check: controls at ${at}`).toBeGreaterThan(3);
  expect(found.lines, `lines at ${at}`).toBe(1);
  expect(found.overlaps, `overlaps at ${at}`).toEqual([]);
  expect(found.left).toBeGreaterThanOrEqual(0);
  expect(found.right).toBeLessThanOrEqual(size.width);
  expect(found.bottom).toBeLessThanOrEqual(size.height);
}

test('AC-M34-01: Discover saves a copy to Create, and the button fits (with AC-M34-07)', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await openApp(page, build.url());
  await byTestId(page, 'menu-discover').click();
  await byTestId(page, 'discover-splash-close').click();
  await byTestId(page, 'discover-card').filter({ hasText: 'Sydney Harbour Bridge' }).click();
  await expect.poll(() => screen(page)).toBe('build');
  await byTestId(page, 'discover-about-close').click();
  const save = byTestId(page, 'discover-export');
  await expect(save).toHaveText('Save a copy to Create');
  for (const size of [{ width: 1024, height: 768 }, { width: 1280, height: 720 }, { width: 1366, height: 768 }]) {
    await page.setViewportSize(size);
    await fits(page, 'discover-export', size);
  }
  await noOldNames(page, 'the bridge screen');
  await save.click();
  await expect(form(page)).toContainText("It's added to My bridges and opens in Create.");
  await noOldNames(page, 'its dialog');
});

test('AC-M34-02: saving your own bridge in Create (with AC-M34-05, AC-M34-07)', async ({ page }) => {
  await free(page, build.url());
  await piece(page);
  await openFreeForm(page);
  await expect(form(page)).toContainText('Your copy will be available in Create and Survive. You can keep editing your current bridge.');
  await expect(nameField(page)).toHaveValue('My bridge copy 1');
  await noOldNames(page, 'the save dialog');
  await field(page, 'save').click();
  await expect(form(page)).toBeHidden();
  await expect(page.getByText('Copy saved. You can now test it in Survive.', { exact: true }).filter({ visible: true })).toBeVisible();
  await expect(button(page)).toBeVisible();
  await noOldNames(page, 'after saving');
  await runTest(page);
  await expect(byTestId(page, 'result-levels')).toHaveText('Create');
  await expect(byTestId(page, 'result-levels')).toHaveAccessibleName('Create');
  await noOldNames(page, 'the result');
  await byTestId(page, 'result-levels').click();
  await atSandbox(page);
});

test('AC-M34-03: Create’s screen for a new player (with AC-M34-07)', async ({ page }) => {
  await boot(page, build.url(), {});
  await list(page);
  await expect(page.getByRole('heading', { level: 2, name: 'My bridges', exact: true })).toBeVisible();
  const ready = page.getByRole('group', { name: /^Starter bridge/ });
  await expect(ready).toContainText('Try this bridge in Survive or save a copy to make it your own.');
  await expect(byTestId(page, 'sandbox-starter')).toHaveText('Try in Survive');
  await expect(page.getByRole('button', { name: 'Try in Survive', exact: true })).toHaveCount(5);
  await expect(remixButton(page)).toBeDisabled();
  await expect(page.locator('#remix-eligibility'))
    .toHaveText('A level you’ve cleared. Your Build progress stays the same. Earn a star first. Help counts too.');
  await noOldNames(page, 'Create');
  await byTestId(page, 'sandbox-starter').click();
  await expect.poll(() => screen(page)).toBe('destroy');
});

test('AC-M34-03: Create’s screen with a star and a bridge last tested (with AC-M34-07)', async ({ page }) => {
  await boot(page, build.url(), { ...seedSaves([{ name: 'Arch' }]), [KEY]: record('s1', 'destroy') }, cleared);
  await list(page);
  await expect(page.locator('#remix-eligibility')).toHaveText('A level you’ve cleared. Your Build progress stays the same.');
  await expect(carry(page)).toContainText('Carry on testing');
  await expect(carry(page)).toContainText('Arch');
  await noOldNames(page, 'Create with a bridge');
});

test('AC-M34-04: Survive’s name, empty shelf, Edit and Save a copy (with AC-M34-07)', async ({ page }) => {
  await open(page, build.url());
  await expect(byTestId(page, 'destroy-room')).toHaveAccessibleName('Survive');
  await noOldNames(page, 'Survive');
  await press(page, 'bridge');
  await expect(d(page, 'shelf')).toContainText('Bridges you save appear here.');
  await noOldNames(page, 'the shelf');
  await page.keyboard.press('Escape');
  await openEdit(page);
  await expect(d(page, 'done-edit')).toHaveText('Back to Survive');
  await noOldNames(page, 'Edit');
  await press(page, 'done-edit');
  await openForm(page);
  await expect(form(page)).toContainText("It's added to My bridges. Changes to it then save by themselves.");
  await noOldNames(page, 'the save dialog');
  await d(page, 'copy-save').click();
  await expect(form(page)).toBeHidden();
  await expect(d(page, 'status')).toContainText('Saved to My bridges. Changes now save by themselves.');
  await noOldNames(page, 'after saving');
});

test('AC-M34-06: with 100 saved bridges, the message says where to delete one', async ({ page }) => {
  await free(page, build.url(), seeds(Array.from({ length: 100 }, (_, i) => ({ name: 'Bridge ' + i }))));
  await piece(page);
  await button(page).click();
  await expect(form(page)).toContainText('You have 100 saved bridges, the most there can be. Delete one in My bridges, then save this copy.');
});
