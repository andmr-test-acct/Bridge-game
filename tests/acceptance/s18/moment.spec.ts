// S18 browser tests: the disaster moment comes back, and the new label (AC-S18-03 and 04).
// No new test IDs and no new hook methods.
import { expect, test } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { boot, list, menu, openRow, seed } from '../s01/ui';
import { IPAD_VIEW, LAPTOP_SMALL } from '../m20/support/toolbar';
import { choices, choose, enter, forces, key, press, scene, why } from '../s04/room';
import { close, done, estimate, fell, LABEL, moment, NAME, onCard, seen, source, toggle, view } from './support';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
test.beforeEach(() => test.setTimeout(30000));

test('AC-S18-03: closing and reopening Force Analysis gives the disaster moment again', async ({ page }) => {
  await scene(page, build.url());
  await seen(page);
  await close(page);
  await toggle(page);
  await moment(page);
});

test('AC-S18-03: back to Destroy it and into Edit again, it is still there', async ({ page }) => {
  await scene(page, build.url());
  await seen(page);
  await done(page);
  await onCard(page, 'edit');
  await toggle(page);
  await moment(page);
});

test('AC-S18-03: with All the forces as your last view, reopening shows How hard? once and keeps All saved', async ({ page }) => {
  await scene(page, build.url(), 'starter', 'all');
  await seen(page);
  await close(page);
  await toggle(page);
  await moment(page);
  expect((await forces(page))?.view).toBe('hard');
  expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBe('all');
});

test('AC-S18-03: All the forces shows no moment, and a simple view shows it again', async ({ page }) => {
  await scene(page, build.url());
  await seen(page);
  await view(page, 'all');
  await estimate(page);
  await view(page, 'pull');
  await moment(page);
});

test('AC-S18-03: if you never pressed See it, Force Analysis opens without the disaster', async ({ page }) => {
  await scene(page, build.url());
  await fell(page);
  await onCard(page, 'edit');
  await toggle(page);
  await estimate(page);
});

test('AC-S18-03: a break on the first frame still has no moment', async ({ page }) => {
  await scene(page, build.url(), 'instant');
  await why(page, 'extreme', false);
  await press(page, 'see-it');
  await estimate(page);
  await close(page);
  await toggle(page);
  await estimate(page);
});

test('AC-S18-04: the label is "Without the disaster" in all three views, and Build elsewhere is unchanged', async ({ page }) => {
  await scene(page, build.url());
  await press(page, 'edit');
  await toggle(page);
  for (const v of ['hard', 'pull', 'all'] as const) {
    await view(page, v);
    await estimate(page);
  }
});

for (const size of [IPAD_VIEW, LAPTOP_SMALL]) {
  test.describe(size.name, () => {
    test.use({ viewport: size.size, hasTouch: size.touch });
    test(`AC-S18-04: ${size.name}: one line, and the strip is as high as in an ordinary Build`, async ({ page }) => {
      await boot(page, build.url(), seed([choices.arch]));
      await list(page);
      const heights = async (destroy: boolean) => {
        await toggle(page);
        const sizes: number[] = [];
        for (const mode of ['hard', 'pull'] as const) {
          await view(page, mode);
          if (destroy) {
            await expect(source(page)).toHaveText(LABEL);
            await expect(source(page)).toHaveAccessibleName(NAME);
          } else await expect(source(page)).toHaveText('Estimate');
          expect(await source(page).evaluate((e) => {
            const range = document.createRange();
            range.selectNodeContents(e);
            return range.getClientRects().length === 1 && e.scrollWidth <= e.clientWidth + 1;
          })).toBe(true);
          sizes.push((await page.getByTestId('forces-panel').boundingBox())!.height);
        }
        return sizes;
      };
      await openRow(page, 's1');
      const normal = await heights(false);
      await close(page);
      await menu(page);
      await list(page);
      await enter(page).click();
      await choose(page, 'Arch');
      await press(page, 'edit');
      const now = await heights(true);
      expect(now).toEqual(normal);
      expect(Math.max(...now)).toBeLessThanOrEqual(160);
      expect(now[0]).toBe(now[1]);
    });
  });
}
