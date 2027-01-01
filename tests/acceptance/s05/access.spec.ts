// PR B. Same font, camera bounds and widest toolbar setup as S4.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { clickAt, editor, useTestBuild } from '../../support/game';
import { drawnStructure } from '../../support/hook-m14';
import { drawnVehicles } from '../../support/hook-m14b';
import { bottom, controlBoxes, cutOff, expectSame, meet, right, type Box } from '../m20/support/toolbar';
import { boot, list, menu, openRow, seed } from '../s01/ui';
import { choices, choose, d, enter, press, shake, step } from '../s04/room';
import { label, pick, read, start } from './browser';
const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
test.beforeEach(() => test.setTimeout(35000));

// Revised 2026-12-27 (S11: the row's new order, Random always shown, the slider above the pair and not in the row; the user agreed)
async function dock(page: Page, slider: boolean, again: boolean) {
  const root = d(page, 'dock');
  const ids = ['disaster', 'strong', 'severe', 'extreme', 'aim', 'new-spot', 'traffic', 'edit', 'restore', 'shake'];
  const boxes: Box[] = [];
  for (const id of ids) {
    const target = d(page, id);
    await expect(target).toBeInViewport({ ratio: 0.99 });
    const box = (await target.boundingBox())!;
    expect(Math.min(box.width, box.height), id).toBeGreaterThanOrEqual(44);
    if (boxes.length) {
      expect(box.x).toBeGreaterThanOrEqual(right(boxes.at(-1)!) - 0.5);
      expect(Math.abs(box.y + box.height / 2 - boxes[0].y - boxes[0].height / 2)).toBeLessThan(5);
    }
    boxes.push(box);
  }
  if (slider) {
    const box = (await d(page, 'aim-slider').boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.width).toBeGreaterThanOrEqual(96);
    expect(bottom(box), 'above the row').toBeLessThanOrEqual(boxes[0].y + 1);
  } else await expect(d(page, 'aim-slider')).toBeHidden();
  expect(await root.evaluate(e => e.scrollWidth <= e.clientWidth + 1)).toBe(true);
  await label(page, again);
}
async function controls(root: Locator, touch: boolean) {
  const boxes: Box[] = [];
  for (const b of await root.getByRole('button').all()) {
    await expect(b).toBeInViewport({ ratio: 0.99 });
    const box = (await b.boundingBox())!;
    if (touch) expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
    expect(boxes.some(prev => meet(box, prev))).toBe(false);
    boxes.push(box);
    expect(await b.evaluate(e => e.matches('button') && e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1)).toBe(true);
  }
  expect(boxes.length).toBeGreaterThan(0);
}

async function fit(page: Page, width: number, height: number, touch: boolean) {
  const [top, strip, dock] = await Promise.all(['top', 'status', 'dock'].map(async id => (await d(page, id).boundingBox())!));
  expect(top.y).toBeGreaterThanOrEqual(0);
  expect(bottom(top)).toBeLessThanOrEqual(strip.y + 0.5);
  expect(bottom(strip)).toBeLessThan(dock.y);
  expect(bottom(dock)).toBeLessThanOrEqual(height + 0.5);
  for (const b of [top, strip, dock]) {
    expect(b.x).toBeGreaterThanOrEqual(-0.5);
    expect(right(b)).toBeLessThanOrEqual(width + 0.5);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await controls(d(page, 'top'), touch);
  await controls(d(page, 'dock'), touch);
  const drawn = await drawnStructure(page);
  const cars = await drawnVehicles(page);
  expect(cars.length).toBeGreaterThan(0);
  expect(drawn.anchors.length).toBeGreaterThanOrEqual(2);
  expect(drawn.members.length).toBeGreaterThan(0);
  const inside = ({ x, y }: { x: number; y: number }, r = 0) => {
    expect(x - r).toBeGreaterThanOrEqual(-0.5);
    expect(x + r).toBeLessThanOrEqual(width + 0.5);
    expect(y - r).toBeGreaterThanOrEqual(bottom(strip) - 0.5);
    expect(y + r).toBeLessThanOrEqual(dock.y + 0.5);
  };
  for (const j of drawn.joints) inside(j.at, j.radius);
  for (const a of drawn.anchors) inside(a.at, a.size / 2);
  for (const m of drawn.members) { inside(m.from, m.width / 2); inside(m.to, m.width / 2); }
  for (const car of cars) {
    for (const p of car.box) inside(p);
    for (const wheel of car.wheels) inside(wheel.centre, wheel.radius);
  }
}

async function widest(page: Page) {
  const picker = page.getByTestId('vehicle-picker');
  const longest = await picker.evaluate(e => [...(e as HTMLSelectElement).options].sort((a, b) => b.text.length - a.text.length)[0].value);
  await picker.selectOption(longest);
  if (!(await editor(page)).mirror) await page.getByTestId('mirror-toggle').click();
  await page.getByTestId('material-steel').click();
  await clickAt(page, { x: 0, y: 0 });
  await expect(page.getByTestId('cancel-placement')).toBeVisible();
  await expect(page.locator('.toolbar [data-testid^=material-]:visible')).toHaveCount(5);
  return controlBoxes(page);
}

for (const [width, height, touch] of [[1024,768,true], [1024,768,false], [1180,820,true], [1280,800,false], [1366,768,false], [1280,720,false]] as const) {
  const name = width + '×' + height + (touch ? ' touch' : ' laptop');
  test.describe(name, () => {
    test.use({ viewport: { width, height }, hasTouch: touch });
    test(`AC-S5-12: ${name} chooser, starter and saved Wider gap fit at rest and on a visit`, async ({ page }) => {
      await start(page, build.url(), 'wide');
      for (const bridge of ['wide', 'starter']) {
        if (bridge === 'starter') await choose(page, 'Starter bridge', true); // Revised 2027-01-01 (the user agreed)
        await fit(page, width, height, touch);
        await press(page, 'disaster');
        const dialog = d(page, 'disasters');
        await expect(dialog).toBeInViewport({ ratio: 0.99 });
        expect(await dialog.evaluate(e => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1)).toBe(true);
        await controls(dialog, touch);
        await page.keyboard.press('Escape');
        await shake(page, 'strong'); await step(page, 70);
        await fit(page, width, height, touch);
        await press(page, 'restore');
      }
    });
    if (width === 1024 || height === 720) test(`AC-S5-08: ${name} one row and 44 px targets for both calls, Aim and Random`, async ({ page }) => {
      await start(page, build.url());
      // Revised 2026-12-27 (S11: Random, not Aim again, turns aiming off; New spot is Random pressed again; the user agreed)
      await dock(page, false, false);
      await press(page, 'aim'); await dock(page, true, false);
      await shake(page); await step(page, 5); await dock(page, true, true);
      await press(page, 'new-spot'); await dock(page, false, true);
      await step(page, 400); await page.clock.runFor(900); await press(page, 'skip'); await press(page, 'back');
      await dock(page, false, true);
      await press(page, 'restore'); await dock(page, false, false);
    });
    if ((touch && width === 1024) || width === 1366 || height === 720) test(`AC-S5-11: ${name} Call it fits the widest Edit toolbar in Test's slot`, async ({ page }) => {
      await boot(page, build.url(), seed([choices.arch])); await list(page);
      expect(await enter(page).isVisible(), 'Sandbox offers Destroy it (sandbox-destroy)').toBe(true);
      await openRow(page, 's1');
      const base = await widest(page);
      await page.getByTestId('cancel-placement').click();
      await menu(page); await list(page); await enter(page).click();
      await choose(page, 'Arch'); await pick(page); await press(page, 'edit');
      expectSame(await widest(page), base, 'Edit');
      expect(await cutOff(page)).toEqual([]);
      await expect(page.getByTestId('test-start')).toHaveAccessibleName('Call it! Call the monster');
    });
  });
}
test('AC-S5-12: keyboard follows visible order in both directions including slider and Random', async ({ page }) => {
  await start(page, build.url());
  await expect(page.getByTestId('scene-canvas')).toHaveAccessibleName('Bridge and the monster');
  // Revised 2026-12-27 (S11: Aim and Random are both always there, the slider follows Random, the big button is last; the user agreed)
  for (const slider of [true, false]) {
    if (slider) await press(page, 'aim');
    else {
      await press(page, 'new-spot'); await shake(page); await step(page, 500);
      await page.clock.runFor(900); await press(page, 'skip'); await page.clock.runFor(550); await press(page, 'restore');
    }
    // Revised 2026-12-26 (S7a: Save a copy is in the starter's top bar, between the bridge's name and Menu; the user agreed)
    // Revised 2026-12-30 (S20: Help is in the top bar, just before Menu; the user agreed)
    const ids = ['back','bridge','save-copy','help','menu','disaster','strong','severe','extreme','aim','new-spot',...(slider ? ['aim-slider'] : []),'traffic','edit','restore','shake'];
    await d(page, 'back').focus();
    for (const id of ids.slice(1)) { await page.keyboard.press('Tab'); await expect(d(page, id)).toBeFocused(); }
    for (const id of ids.slice(0, -1).reverse()) { await page.keyboard.press('Shift+Tab'); await expect(d(page, id)).toBeFocused(); }
  }
  await press(page, 'disaster');
  await page.keyboard.press('Shift+Tab'); await expect(d(page, 'pick-quake')).toBeFocused();
  await page.keyboard.press('Tab'); await expect(d(page, 'pick-monster')).toBeFocused();
  // Revised 2026-12-27 (S9: the chooser's third entry, Rock fall, comes between Monster and Cancel; the user agreed)
  await page.keyboard.press('Tab'); await expect(d(page, 'pick-rock')).toBeFocused();
  // S10 revision (2026-12-29: the chooser's fourth entry, Snowstorm, comes between Rock fall and Cancel; the user agreed)
  await page.keyboard.press('Tab'); await expect(d(page, 'pick-snow')).toBeFocused();
  // S17 revision (2026-12-30: the chooser's fifth entry, Tornado, comes after Snowstorm; the user agreed)
  await page.keyboard.press('Tab'); await expect(d(page, 'pick-tornado')).toBeFocused();
  await page.keyboard.press('Tab'); await expect(d(page, 'disasters').getByRole('button', { name: 'Cancel' })).toBeFocused();
});
test('AC-S5-12: the live region announces call, first break and end once each', async ({ page }) => {
  await start(page, build.url());
  await expect(d(page, 'status')).toHaveRole('status');
  await page.evaluate(() => {
    const log: string[] = [];
    new MutationObserver(records => {
      const changed = new Set<Element>();
      for (const r of records) {
        const node = r.target instanceof Element ? r.target : r.target.parentElement;
        const region = node?.closest('[role=status],[aria-live=polite],[aria-live=assertive]');
        if (region) changed.add(region);
      }
      for (const e of changed) if (e.getClientRects().length) log.push(e.textContent ?? '');
      sessionStorage.announcements = JSON.stringify(log);
    }).observe(document.body, { subtree: true, characterData: true, childList: true });
  });
  await shake(page);
  for (const n of [1, 65, 45, 60, 60, 60]) await step(page, n);
  await step(page, 500);
  await page.clock.runFor(900);
  await press(page, 'skip');
  await page.clock.runFor(800);
  const log: string[] = await page.evaluate(() => JSON.parse(sessionStorage.announcements ?? '[]'));
  expect(log.filter(s => /Thumping/i.test(s))).toHaveLength(1);
  expect(log.filter(s => /first break:/i.test(s))).toHaveLength(1);
  const result = d(page, 'card');
  await expect(result.getByRole('heading')).toHaveCount(1);
  const tree = await result.ariaSnapshot();
  expect(tree.match(/Down it came!/g)).toHaveLength(1);
  expect(tree.match(/pieces broke/g)).toHaveLength(1);
  expect(log.filter(s => /down it came|pieces broke/i.test(s))).toHaveLength(1);
});
test.describe('rotation', () => {
  test.use({ hasTouch: true });
  test('AC-S5-12: portrait still allows a call and restore', async ({ page }) => {
    await start(page, build.url());
    await page.setViewportSize({ width: 768, height: 1024 });
    await d(page, 'shake').tap(); await step(page, 70);
    expect((await read(page)).monster?.look).toBe('rumble');
    await d(page, 'restore').tap();
    expect((await read(page)).phase).toBe('ready');
  });
});
