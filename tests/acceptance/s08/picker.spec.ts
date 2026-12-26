import { expect, test, type Page } from '@playwright/test';
import { vehicleChoiceLabel, type VehicleChoice } from '../../../src/core/vehicles';
import { openFreeBuild } from '../../support/free-build';
import { loadFixture, useTestBuild } from '../../support/game';
import { openApp, startLevel, useDesign } from '../../support/loop';
import { drawnVehicles } from '../../support/hook-m14b';
import { controlBoxes, cutOff, expectSame, IPAD_VIEW, LAPTOP, LAPTOP_SMALL } from '../m20/support/toolbar';
import { boot, list, menu, openRow, reload, saved, seed } from '../s01/ui';
import { choose, d, enter, press, recorded, scene, step } from '../s04/room';
import { inView, pick, truck } from './support';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
test.describe.configure({ timeout: 25000 });
const picker = (p: Page) => p.getByTestId('vehicle-picker');
async function drive(p: Page) {
  await p.getByTestId('test-start').click();
  expect(await p.evaluate(() => window.__bridgeTest!.getSim()?.vehicles)).toEqual([truck]);
}

test('AC-S8-04: Free build offers the truck after Heavy truck and Test drives it', async ({ page }) => {
  await openApp(page, build.url());
  await openFreeBuild(page);
  await useDesign(page, loadFixture('sandbox/monster-sturdy.json'));
  await pick(page);
  await drive(page);
});

test('AC-S8-04: a saved Build keeps the choice through reload and drives it', async ({ page }) => {
  await boot(page, build.url(), seed([{ name: 'Saved road' }]));
  await list(page);
  await openRow(page, 's1');
  await page.getByTestId('lay-road').click();
  await pick(page);
  await menu(page);
  expect((await saved(page)).rules.vehicle).toBe(truck);
  await reload(page);
  await list(page);
  await openRow(page, 's1');
  await expect(picker(page)).toHaveValue(truck);
  await drive(page);
});

test('AC-S8-04: Destroy it Edit saves the truck for Destroy it and Build after reload', async ({ page }) => {
  await boot(page, build.url(), seed([{ name: 'Saved road' }]));
  await list(page);
  await openRow(page, 's1');
  await page.getByTestId('lay-road').click();
  await menu(page);
  await list(page);
  expect(await enter(page).isVisible(), 'Sandbox offers Destroy it').toBe(true);
  await enter(page).click();
  await choose(page, 'Saved road');
  await press(page, 'edit');
  await pick(page);
  await press(page, 'done-edit');
  expect((await saved(page)).rules.vehicle).toBe(truck);
  await reload(page);
  await list(page);
  await enter(page).click();
  await choose(page, 'Saved road');
  expect((await drawnVehicles(page)).map(v => v.type)).toEqual([truck]);
  await press(page, 'edit');
  await expect(picker(page)).toHaveValue(truck);
  await menu(page);
  await list(page);
  await openRow(page, 's1');
  await expect(picker(page)).toHaveValue(truck);
});

test('AC-S8-04: campaign Build hides the picker', async ({ page }) => {
  await openApp(page, build.url());
  await startLevel(page, 1);
  await expect(picker(page)).toBeHidden();
});

// Measure a native select in the same CSS context, including arrow, borders and padding.
for (const view of [IPAD_VIEW, LAPTOP_SMALL, LAPTOP]) test.describe(view.name, () => {
  test.use({ viewport: view.size, hasTouch: view.touch });
  test(`AC-S8-04: ${view.name} wide-font label fits without moving toolbar controls`, async ({ page }) => {
    await openApp(page, build.url());
    await openFreeBuild(page);
    const select = picker(page);
    await expect(select).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    const base = await controlBoxes(page);
    const sizes = await select.evaluate(el => {
      const measure = (text: string) => {
        const probe = el.cloneNode(false) as HTMLSelectElement;
        probe.removeAttribute('id');
        probe.style.cssText = 'position:absolute;visibility:hidden;width:max-content!important;max-width:none!important;min-width:0!important';
        probe.add(new Option(text));
        el.after(probe);
        const width = probe.getBoundingClientRect().width;
        probe.remove();
        return width;
      };
      return { width: el.getBoundingClientRect().width, full: measure('Monster truck (8.2 t)'), short: measure('M. Truck (8.2 t)') };
    });
    console.log(view.name, sizes);
    expect(sizes.short, "room for at least the approved fallback").toBeLessThanOrEqual(sizes.width + 0.5);
    await pick(page);
    const label = await select.locator('option:checked').innerText();
    expect(label).toBe(vehicleChoiceLabel(truck as VehicleChoice));
    expect(label === 'Monster truck (8.2 t)' ? sizes.full : sizes.short, label).toBeLessThanOrEqual(sizes.width + 0.5);
    expectSame(await controlBoxes(page), base, view.name);
    expect(await cutOff(page)).toEqual([]);
  });
});

test.describe('starter', () => {
  test.use({ viewport: IPAD_VIEW.size, hasTouch: true });
  test('AC-S8-04: Shake it sends the chosen truck between the strip and dock at 1024 × 768', async ({ page }) => {
    await scene(page, build.url());
    await press(page, 'edit');
    await pick(page);
    await expect(page.getByTestId('test-start')).toHaveAccessibleName('Shake it!');
    await page.getByTestId('test-start').click();
    for (const frame of [1, 60, 100]) {
      await step(page, frame === 1 ? 1 : frame === 60 ? 59 : 40);
      const traffic = (await recorded(page, frame)).vehicles;
      expect(traffic).toHaveLength(1);
      expect(traffic[0].wheels).toHaveLength(2);
      if (frame === 1) expect(traffic[0].wheels[0].x - traffic[0].wheels[1].x).toBeCloseTo(3.5, 2);
      const top = (await d(page, 'status').boundingBox())!;
      const bottom = (await d(page, 'dock').boundingBox())!;
      const [v] = await drawnVehicles(page);
      expect(v?.type).toBe(truck);
      inView(v, 0, top.y + top.height, 1024, bottom.y);
    }
  });
});
