import { expect, test, type Locator, type Page } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { drawnStructure } from '../../support/hook-m14';
import { drawnVehicles } from '../../support/hook-m14b';
import { bottom, meet, right, type Box } from '../m20/support/toolbar';
import { card, choose, customSave, d, open, press, scene, shake, state, step } from './room';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });

async function ring(button: Locator) {
  await expect(button).toBeFocused();
  expect(await button.evaluate(b => {
    const s = getComputedStyle(b);
    return b.matches('button:focus-visible') && (parseFloat(s.outlineWidth) > 0 || s.boxShadow !== 'none');
  })).toBe(true);
}

test('AC-S4-09: native controls follow visual order both ways, Space and shortcuts leave the run alone, Enter starts it', async ({ page }) => {
  await scene(page, build.url());
// Revised 2026-12-26 (S5: Disaster enters the tab order; the user agreed)
  // Revised 2026-12-26 (S7a: Save a copy is in the starter's top bar, between the bridge's name and Menu; the user agreed)
  // Revised 2026-12-27 (S11: the big button is last in the row's new order; the user agreed)
  // Revised 2026-12-30 (S20: Help is in the top bar, just before Menu; the user agreed)
  const order = ['back','bridge','save-copy','help','menu','disaster','strong','severe','extreme','traffic','edit','restore','shake'];
  await d(page, 'back').focus();
  for (const id of order.slice(1)) {
    await page.keyboard.press('Tab');
    await ring(d(page, id));
  }
  for (const id of order.slice(0, -1).reverse()) {
    await page.keyboard.press('Shift+Tab');
    await ring(d(page, id));
  }
  await d(page, 'shake').focus();
  const before = await state(page);
  for (const key of ['Space', 't', 'b', 'v', 'Delete', 'Control+z']) await page.keyboard.press(key);
  expect(await state(page)).toEqual(before);
  await page.keyboard.press('Enter');
  await step(page, 600);
  await ring(d(page, 'skip'));
  await page.keyboard.press('Escape');
  const buttons = d(page, 'card').getByRole('button');
  await ring(buttons.first());
  for (const button of (await buttons.all()).slice(1)) {
    await page.keyboard.press('Tab');
    await ring(button);
  }
});

test('AC-S4-09: the canvas is named and live announcements do not repeat on subsequent frames', async ({ page }) => {
  await scene(page, build.url());
  await expect(page.getByTestId('scene-canvas')).toHaveAccessibleName('Bridge in the earthquake');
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
  await step(page, 215);
  await page.clock.runFor(700);
  await step(page, 500);
  await page.clock.runFor(900);
  await press(page, 'skip');
  await page.clock.runFor(800);
  const log: string[] = await page.evaluate(() => JSON.parse(sessionStorage.announcements ?? '[]'));
  expect(log.filter(s => /first break:/i.test(s))).toHaveLength(1);
  const result = d(page, 'card');
  await expect(result.getByRole('heading')).toHaveCount(1);
  const tree = await result.ariaSnapshot();
  expect(tree.match(/Down it came!/g)).toHaveLength(1);
  expect(tree.match(/pieces broke/g)).toHaveLength(1);
  expect(log.filter(s => /down it came|pieces broke/i.test(s))).toHaveLength(1);
});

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

for (const [width, height, touch, dpr] of [
  [1024,768,true,1], [1024,768,true,2], [1180,820,true,2],
  [1280,800,false,1], [1366,768,false,1], [1280,720,false,1],
] as const) {
  const name = `${width} × ${height} DPR ${dpr}`;
  test.describe(name, () => {
    test.use({ viewport: { width, height }, hasTouch: touch, deviceScaleFactor: dpr });
    for (const bridge of ['starter', 'Wider gap']) {
      test(`AC-S4-09: ${name} fits ${bridge}, supports, vehicle and controls at rest and during the quake`, async ({ page }) => {
        await open(page, build.url(), customSave('wider-gap', 'Tall remix'));
        if (bridge !== 'starter') await choose(page, 'Tall remix');
        await fit(page, width, height, touch);
        await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now()) + 1000));
        if (touch) await d(page, 'shake').tap();
        else await shake(page);
        await step(page, 100);
        await fit(page, width, height, touch);
      });
    }
  });
}

test.describe('iPad controls', () => {
  test.use({ hasTouch: true, viewport: { width: 1024, height: 768 } });
  test('AC-S4-09: touch targets on shelf, Skip, end card and Why are at least 44 px', async ({ page }) => {
    await scene(page, build.url());
    await press(page, 'bridge');
    await controls(d(page, 'shelf'), true);
    await page.keyboard.press('Escape');
    await card(page);
    await controls(d(page, 'card'), true);
    await page.clock.runFor(550);
    await press(page, 'watch');
    const box = (await d(page, 'skip').boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
    await page.clock.runFor(850);
    await press(page, 'skip');
    await page.clock.runFor(550);
    await press(page, 'why');
    await controls(d(page, 'why-card'), true);
  });

  test('AC-S4-09: portrait rotation still allows Shake it and Put it back', async ({ page }) => {
    await scene(page, build.url());
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.clock.runFor(100);
    await d(page, 'shake').tap();
    await step(page, 60);
    await d(page, 'restore').tap();
    expect((await state(page))?.phase).toBe('ready');
  });
});
