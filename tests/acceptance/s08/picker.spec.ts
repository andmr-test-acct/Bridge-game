import { expect, test, type Page } from '@playwright/test';
import { vehicleChoiceLabel, type VehicleChoice } from '../../../src/core/vehicles';
import { openFreeBuild } from '../../support/free-build';
import { loadFixture, useTestBuild } from '../../support/game';
import { openApp, startLevel, useDesign } from '../../support/loop';
import { drawnVehicles } from '../../support/hook-m14b';
import { barBox, controlBoxes, expectSame, hudBox, meet, type Boxes, IPAD_AIR, IPAD_VIEW, LAPTOP, LAPTOP_SMALL } from '../m20/support/toolbar';
import { cutOff } from '../m23/support/toolbar-page';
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

// The select's own scrollWidth can hide clipping. Read the selected text box
// inside the live Chromium control, where the arrow and padding already take space.
async function selectedText(page: Page) {
  const session = await page.context().newCDPSession(page);
  try {
    const { root } = await session.send('DOM.getDocument');
    const { nodeId } = await session.send('DOM.querySelector', { nodeId: root.nodeId, selector: '[data-testid="vehicle-picker"]' });
    const { node } = await session.send('DOM.describeNode', { nodeId, depth: 2, pierce: true });
    const inner = node.shadowRoots?.flatMap(r => r.children ?? []).find(n => n.attributes?.includes('-internal-select-inner-element'));
    expect(inner, 'Chromium exposes the native selected text box').toBeDefined();
    const { object } = await session.send('DOM.resolveNode', { backendNodeId: inner!.backendNodeId });
    const { result } = await session.send('Runtime.callFunctionOn', {
      objectId: object.objectId,
      functionDeclaration: 'function () { return [this.textContent, this.clientWidth, this.scrollWidth, this.clientHeight, this.scrollHeight]; }',
      returnByValue: true,
    });
    return result.value as [string, number, number, number, number];
  } finally {
    await session.detach();
  }
}

for (const view of [IPAD_VIEW, IPAD_AIR, LAPTOP_SMALL, LAPTOP]) test.describe(view.name, () => {
  test.use({ viewport: view.size, hasTouch: view.touch });
  test(`AC-S8-04: ${view.name} every label fits the fixed-width picker without toolbar overlaps or movement`, async ({ page }) => {
    await openApp(page, build.url());
    await openFreeBuild(page);
    const select = picker(page);
    await expect(select).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    const boxes = async (): Promise<Boxes> => ({ ...await controlBoxes(page), hud: await hudBox(page) });
    const base = await boxes();
    const options = await select.locator('option').evaluateAll(nodes => nodes.map(n => (n as HTMLOptionElement).value));
    const clipped: string[] = [];
    const widths = new Set<number>();
    for (const id of options) {
      await select.selectOption(id);
      await expect(select).toHaveValue(id);
      const [label, width, content, height, lines] = await selectedText(page);
      expect(label).toBe(id === truck ? 'Monster truck (8.2 t)' : vehicleChoiceLabel(id as VehicleChoice));
      expect(width).toBeGreaterThan(0);
      if (content > width || lines > height) clipped.push(`${label} needs ${content}×${lines}, has ${width}×${height}`);
      const current = await boxes();
      widths.add(current['vehicle-picker'].width);
      expectSame(current, base, id);
      expect((await barBox(page)).height, id).toBeCloseTo(view.touch ? 104 : 84, 0);
      expect(await cutOff(page), id).toEqual([]);
      const all = Object.entries(current);
      for (const [i, [name, box]] of all.entries()) {
        for (const [other, rect] of all.slice(i + 1)) {
          expect(meet(box, rect), `${id}: ${name} overlaps ${other}`).toBe(false);
        }
      }
    }
    expect.soft([...widths], 'picker width in CSS pixels').toEqual([view.touch ? 172 : 190]);
    expect.soft(clipped, 'clipped native labels').toEqual([]);
    expect(options).toEqual(['car', 'truck', 'heavy-truck', truck, 'truck-convoy', 'train']);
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
      inView(v, -Infinity, top.y + top.height, 1024, bottom.y); // M36 revision: its rear may be off screen at the start
    }
  });
});
