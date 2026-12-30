// S20: Help in Destroy it (AC-S20-08 to 10). Contract: support.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { contextOf, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, press, type View } from '../m20/support/toolbar';
import { choose, d, open, scene, state, step } from '../s04/room';
import { seed } from '../s01/ui';
import { closeHelp, faults, items, openHelp, overlaps, SURVIVE, TABS } from './support';

const build = useTestBuild();
const VIEWS: readonly View[] = [LAPTOP, LAPTOP_SMALL, IPAD_VIEW];
const LONG = 'The very long name of my favourite bridg';
const help = (page: Page) => byTestId(page, 'destroy-help');

/** In the top bar just before Menu, on one row, covering nothing. */
async function placed(page: Page, view: View) {
  await expect(help(page)).toBeVisible();
  await expect(help(page)).toHaveText('Help');
  const [h, m] = [(await help(page).boundingBox())!, (await byTestId(page, 'destroy-menu').boundingBox())!];
  expect(Math.abs(h.y - m.y), 'the same row as Menu').toBeLessThanOrEqual(1);
  expect(h.x + h.width).toBeLessThanOrEqual(m.x + 0.5);
  if (view.touch) expect(Math.min(h.width, h.height)).toBeGreaterThanOrEqual(43.5);
  const tops = await page.locator('.destroy-top button:visible').evaluateAll((all) => all.map((e) => Math.round(e.getBoundingClientRect().y)));
  expect(new Set(tops).size, 'one row').toBe(1);
  expect(await overlaps(page, '.destroy-top')).toEqual([]);
  const after = await help(page).evaluate((e) => (e.nextElementSibling as HTMLElement).dataset.testid);
  expect(after, 'just before Menu').toBe('destroy-menu');
  return h;
}

for (const view of VIEWS)
  test.describe(view.name, () => {
    test.use({ ...contextOf(view), deviceScaleFactor: 1 });

    test(`AC-S20-08: ${view.name}: Help is just before Menu, with a saved bridge’s longest name too`, async ({ page }) => {
      await open(page, build.url(), seed([{ name: LONG }]));
      await placed(page, view);
      await choose(page, LONG);
      await placed(page, view);
    });

    test(`AC-S20-09: ${view.name}: one page with no tabs, six entries with pictures, and no scrolling`, async ({ page }) => {
      await scene(page, build.url());
      await openHelp(page, view, 'destroy-help');
      for (const tab of TABS) await expect(byTestId(page, `help-${tab}`)).toBeHidden();
      expect(await items(page)).toEqual(SURVIVE);
      for (const item of await byTestId(page, 'help-item').all()) await expect(item.locator('svg')).toHaveCount(1);
      expect(await faults(page)).toEqual([]);
      const b = (await byTestId(page, 'help').boundingBox())!;
      expect(b.x >= 0 && b.y >= 0 && b.x + b.width <= view.size.width && b.y + b.height <= view.size.height, 'on the screen').toBe(true);
    });
  });

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  test('AC-S20-08: while a disaster or its replay moves it’s greyed out in its place and does nothing; on the card it works again', async ({ page }) => {
    await scene(page, build.url());
    const at = await placed(page, LAPTOP);
    await press(page, LAPTOP, 'destroy-shake');
    await step(page, 2);
    await expect(help(page)).toHaveAttribute('aria-disabled', 'true');
    expect(await help(page).boundingBox()).toEqual(at);
    await help(page).click({ force: true });
    await expect(byTestId(page, 'help')).toBeHidden();
    await step(page, 2200);
    if ((await state(page))?.replaying) {
      await expect(help(page)).toHaveAttribute('aria-disabled', 'true');
      await page.clock.runFor(850);
      await press(page, LAPTOP, 'destroy-skip');
    }
    await expect(d(page, 'card')).toBeVisible();
    await expect(help(page)).not.toHaveAttribute('aria-disabled', 'true');
    await openHelp(page, LAPTOP, 'destroy-help');
  });

  test('AC-S20-10: Close, Esc and a press outside close only Help: the same bridge, run and card', async ({ page }) => {
    await scene(page, build.url());
    for (const where of ['waiting', 'the card']) {
      if (where === 'the card') {
        await press(page, LAPTOP, 'destroy-shake');
        await step(page, 2200);
        if ((await state(page))?.replaying) {
          await page.clock.runFor(850);
          await press(page, LAPTOP, 'destroy-skip');
        }
        await expect(d(page, 'card')).toBeVisible();
        await page.clock.runFor(550);
      }
      const before = await state(page);
      for (const close of ['button', 'Escape', 'outside']) {
        await openHelp(page, LAPTOP, 'destroy-help');
        if (close === 'button') await closeHelp(page, LAPTOP);
        else if (close === 'Escape') await page.keyboard.press('Escape');
        else await page.mouse.click(5, 5);
        await expect(byTestId(page, 'help'), `${where}: ${close}`).toBeHidden();
        await expect(d(page, 'room')).toBeVisible();
        expect(await state(page), `${where}: ${close}`).toEqual(before);
      }
      if (where === 'the card') await expect(d(page, 'card')).toBeVisible();
    }
  });
});
