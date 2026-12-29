// sandbox-ready-{humps,low,legs,towers} and sandbox-starter. Existing S11 slider and drawing hooks.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { drawnStructure } from '../../support/hook-m14';
import { drawnVehicles } from '../../support/hook-m14b';
import { entry, reload, rows as savedRows } from '../s01/ui';
import { d, enter, press } from '../s04/room';
import { bridges as list, buildDoor, seedSaves } from '../s06/support';
import { boxOf } from '../s11/support';
import { button, offer, pick, shelf, start } from './pages';
import { bridges, type Bridge } from './table';

const build = useTestBuild();

async function controls(root: Locator) {
  expect(await root.evaluate(el => [...el.querySelectorAll('button, strong')].filter(e => {
    const rect = e.getBoundingClientRect();
    return rect.width && ((e.tagName === 'BUTTON' && rect.height < 43.99) ||
      (e.clientWidth && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1)));
  }).map(e => e.textContent))).toEqual([]);
}

async function rows(page: Page, visible: number) {
  const area = list(page);
  const doors = () => Promise.all([buildDoor(page).boundingBox(), enter(page).boundingBox()]);
  await expect(button(page, bridges[4])).toBeVisible();
  const before = await doors();
  await controls(area);
  for (const door of [buildDoor(page), enter(page)]) {
    await expect(door).toBeInViewport({ ratio: 0.99 });
    expect((await door.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  const fit = await area.evaluate(el => {
    const view = el.getBoundingClientRect();
    return [...el.querySelectorAll('[role=group]')].filter(r => {
      const b = r.getBoundingClientRect();
      return b.top >= view.top - 1 && b.bottom <= view.bottom + 1;
    }).length;
  });
  if (visible) expect(fit).toBe(visible);
  const scroll = visible !== 5;
  expect(await area.evaluate(e => e.scrollHeight > e.clientHeight + 1)).toBe(scroll);
  if (scroll) {
    await button(page, bridges[4]).scrollIntoViewIfNeeded();
    expect(await area.evaluate(e => e.scrollTop)).toBeGreaterThan(0);
    await expect(button(page, bridges[4])).toBeInViewport({ ratio: 0.99 });
    expect(await doors()).toEqual(before);
  }
  expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1 && scrollY === 0)).toBe(true);
}

async function scene(page: Page, b: Bridge, aim: boolean) {
  await page.clock.runFor(150);
  const top = await boxOf(page, 'status'), dock = await boxOf(page, 'dock');
  const slider = aim ? await boxOf(page, 'aim-slider') : null;
  const width = page.viewportSize()!.width;
  const missed = new Set<string>();
  function point(id: string, { x, y }: { x: number; y: number }, r = 0) {
    if (x - r < -1 || x + r > width + 1 || y - r < top.y + top.height - 1 || y + r > dock.y + 1) missed.add(id);
    if (slider && x + r > slider.x && x - r < slider.x + slider.width && y + r > slider.y && y - r < slider.y + slider.height)
      missed.add(id + ' behind slider');
  }
  const drawn = await drawnStructure(page);
  expect(drawn.members).toHaveLength(b.design.members.length);
  expect(drawn.anchors.length).toBeGreaterThanOrEqual(2 + (b.design.piers?.length ?? 0));
  for (const a of drawn.anchors) point('support', a.at, a.size / 2);
  for (const j of drawn.joints) point('joint', j.at, j.radius);
  for (const m of drawn.members) {
    for (let i = 0; i <= 40; i++) point(m.id!, {
      x: m.from.x + (m.to.x - m.from.x) * i / 40, y: m.from.y + (m.to.y - m.from.y) * i / 40,
    }, m.width / 2);
  }
  const cars = await drawnVehicles(page);
  expect(cars).toHaveLength(1);
  for (const p of cars[0].box) point('car', p);
  for (const w of cars[0].wheels) point('wheel', w.centre, w.radius);
  expect([...missed], b.name).toEqual([]);
}

for (const [width, height] of [[1024, 768], [1180, 820], [1280, 720], [1280, 800], [1366, 768]]) {
  test.describe(`${width} × ${height}`, () => {
    test.use({ viewport: { width, height }, hasTouch: width < 1200, deviceScaleFactor: 1 });
    test('AC-S15-05: rows, shelf, names, targets and all five scenes fit', async ({ page }) => {
      test.setTimeout(45000);
      await start(page, build.url());
      await expect(list(page)).toContainText('Your own saved bridges will appear above these.');
      await rows(page, height === 720 ? 4 : 5);
      await enter(page).click();
      await press(page, 'bridge');
      const panel = d(page, 'shelf');
      await expect(shelf(page)).toHaveCount(5);
      await expect(panel).toBeInViewport({ ratio: 0.99 });
      expect(await panel.evaluate(el => el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1)).toBe(true);
      await controls(panel);
      await page.keyboard.press('Escape');
      await pick(page, 'monster');
      for (const b of bridges) {
        if (b.id !== 'starter') await offer(page, b.name);
        await controls(d(page, 'top'));
        await scene(page, b, false);
        await press(page, 'aim');
        await scene(page, b, true);
        await controls(d(page, 'dock'));
        await press(page, 'new-spot');
      }
      await page.evaluate(data => {
        for (const [k, v] of Object.entries(data)) localStorage.setItem(k, v);
      }, seedSaves(Array.from({ length: 10 }, (_, i) => ({ name: 'Saved ' + i }))));
      await reload(page);
      await entry(page).click();
      await expect(savedRows(page)).toHaveCount(10);
      await rows(page, 0);
    });
  });
}
