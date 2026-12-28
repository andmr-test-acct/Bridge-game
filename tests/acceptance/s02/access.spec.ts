import { expect, test, type Locator } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { PROFILES } from '../../support/hook-m20';
import { screen } from '../../support/loop';
import { contextOf, IPAD_AIR, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, meet, right } from '../m20/support/toolbar';
import { action, back, boot, cleared, dialog, entry, free, list, nameBox, remix, rows, sandbox, seed, source, twins } from '../s01/ui';

const build = useTestBuild();

async function keyboardFocus(button: Locator) {
  await expect(button).toBeFocused();
  await expect(button).toBeInViewport();
  expect(await button.evaluate(e => {
    const style = getComputedStyle(e);
    return e.matches('button:focus-visible') && (parseFloat(style.outlineWidth) > 0 || style.boxShadow !== 'none');
  })).toBe(true);
}

test('AC-S2-06: Enter opens the named screen, Tab and Shift+Tab visit the native actions in order', async ({ page }) => {
  await boot(page, build.url(), seed(twins), cleared);
  await entry(page).press('Enter');
  await expect.poll(() => screen(page)).toBe('sandbox');
  await expect(sandbox(page).getByRole('heading', { name: 'Sandbox', exact: true })).toBeVisible();
  await expect(sandbox(page)).toHaveAccessibleName(/Sandbox/i);
  await keyboardFocus(free(page));
  // Revised 2026-12-26 (S6: Back, Build it, Destroy it, Remix a level, then each row's buttons as they show, ending with Open a copy; the user agreed)
  const order = [back(page), free(page), page.getByTestId('sandbox-destroy'), remix(page)];
  await expect(rows(page)).toHaveCount(2);
  for (const row of await rows(page).all()) {
    await expect(row).toHaveAccessibleName(/Twin/);
    const buttons = [/^open/i, /^rename/i, /^delete/i].map(verb => action(row, verb));
    const boxes = await Promise.all(buttons.map(async b => (await b.boundingBox())!));
    order.push(...buttons.map((b, i) => ({ b, at: boxes[i] }))
      .sort((a, z) => (Math.abs(a.at.y - z.at.y) > 8 ? a.at.y - z.at.y : a.at.x - z.at.x)).map(x => x.b));
  }
  order.push(page.getByTestId('sandbox-starter'));
  await page.keyboard.press('Shift+Tab');
  await keyboardFocus(order[0]);
  for (const button of order.slice(1)) {
    await page.keyboard.press('Tab');
    await keyboardFocus(button);
  }
  for (const button of order.slice(0, -1).reverse()) {
    await page.keyboard.press('Shift+Tab');
    await keyboardFocus(button);
  }
  await page.keyboard.press('t');
  expect(await screen(page)).toBe('sandbox');
  await page.keyboard.press('Enter');
  await expect(entry(page)).toBeFocused();
});

async function target(button: Locator) {
  await expect(button).toBeInViewport({ ratio: 0.99 });
  const box = (await button.boundingBox())!;
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  expect(await button.evaluate(e => {
    const r = e.getBoundingClientRect();
    return e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
  })).toBe(true);
  return box;
}

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW, IPAD_AIR]) {
  test.describe(view.name, () => {
    test.use(contextOf(view));
    const press = (button: Locator) => view.touch ? button.tap() : button.click();

    test(`AC-S2-06: ${view.name} fits three rows and scrolls independently to row 100 and the last level`, async ({ page }) => {
      const data = seed(Array.from({ length: 100 }, (_, i) => ({ name: 'Bridge ' + i })));
      await boot(page, build.url(), data, PROFILES.all31);
      await list(page);
      await expect(free(page)).toBeFocused();
      await target(back(page));
      const left = await target(free(page));
      const rightChoice = await target(remix(page));
      // Revised 2026-12-26 (S6: two doors side by side, then "Your bridges" with Remix a level on its line, above three rows; the user agreed)
      const third = await target(page.getByTestId('sandbox-destroy'));
      expect(right(left)).toBeLessThanOrEqual(third.x);
      expect(Math.abs(left.y - third.y)).toBeLessThanOrEqual(1);
      const heading = sandbox(page).getByRole('heading', { name: 'Your bridges', exact: true });
      await expect(heading).toBeVisible();
      const headingBox = (await heading.boundingBox())!;
      const top = headingBox.y;
      expect(Math.max(third.y + third.height, left.y + left.height)).toBeLessThanOrEqual(top);
      expect(rightChoice.x).toBeGreaterThan(headingBox.x + headingBox.width);
      expect(rightChoice.y).toBeLessThan(headingBox.y + headingBox.height);
      expect(rightChoice.y + rightChoice.height).toBeGreaterThan(headingBox.y);
      await expect(rows(page)).toHaveCount(100);
      const bounds = [left, rightChoice, third];
      for (let i = 0; i < 3; i++) {
        const item = rows(page).nth(i);
        await expect(item).toBeInViewport({ ratio: 0.99 });
        const box = (await item.boundingBox())!;
        expect(box.y).toBeGreaterThan(top);
        bounds.push(box);
        const actions = [];
        for (const verb of [/^open/i, /^rename/i, /^delete/i]) {
          const b = await target(action(item, verb));
          for (const other of actions) expect(meet(b, other)).toBe(false);
          actions.push(b);
        }
      }
      const min = Math.min(...bounds.map(b => b.x));
      const max = Math.max(...bounds.map(right));
      expect(max - min).toBeLessThanOrEqual(901);
      expect(Math.abs((max + min - view.size.width) / 2)).toBeLessThanOrEqual(2);
      const last = rows(page).last();
      await last.scrollIntoViewIfNeeded();
      await target(action(last, /^delete/i));
      expect(await target(free(page))).toEqual(left);
      expect(await target(remix(page))).toEqual(rightChoice);
      expect(await target(page.getByTestId('sandbox-destroy'))).toEqual(third);
      await press(remix(page));
      const lastLevel = source(page, 'Railway truss');
      await lastLevel.scrollIntoViewIfNeeded();
      await target(lastLevel);
      await press(lastLevel);
      await nameBox(page).fill('W'.repeat(41));
      await nameBox(page).press('Enter');
      await expect(dialog(page).getByText(/40|too long/i).last()).toBeVisible();
      expect(await dialog(page).evaluate(e => e.scrollWidth <= e.clientWidth + 1)).toBe(true);
      await press(back(page));
      await expect(lastLevel).toBeFocused();
      await target(lastLevel);
    });
  });
}
