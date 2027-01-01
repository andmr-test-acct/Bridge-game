// AC-S11-05 (and AC-S11-02's "never covers the bridge"): the row and the top strip on iPad and laptop, in S1's wide font (tests/support/fonts.conf).
import { expect, test, type Page } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { drawnStructure } from '../../support/hook-m14';
import { drawnVehicles } from '../../support/hook-m14b';
import { choose, d, press } from '../s04/room';
import { pick, start } from '../s05/browser';
import { boxOf, expectOrder, MONSTER_ROW, QUAKE_ROW } from './support';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
test.beforeEach(() => test.setTimeout(35000));

/** The heights before S11, measured 2026-12-27 at all five sizes. A later change to either bar must revise these. */
const TOP = 58, DOCK = 60;

async function fit(page: Page, row: readonly string[]) {
  await expectOrder(page, row);
  for (const [bar, height] of [['top', TOP], ['dock', DOCK]] as const) {
    expect(Math.abs((await boxOf(page, bar)).height - height), `${bar}: today's height`).toBeLessThan(0.5);
    expect(await d(page, bar).evaluate((e) => e.scrollWidth <= e.clientWidth + 1), `${bar}: nothing clipped`).toBe(true);
    const centres: number[] = [];
    for (const button of await d(page, bar).getByRole('button').all()) {
      const id = await button.getAttribute('data-testid');
      await expect(button, `${id}`).toBeInViewport({ ratio: 0.99 });
      const box = (await button.boundingBox())!;
      expect(Math.min(box.width, box.height), `${id}: a 44 px target`).toBeGreaterThanOrEqual(44);
      expect(await button.evaluate((e) => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1), `${id}: clipped`).toBe(true);
      centres.push(box.y + box.height / 2);
    }
    expect(Math.max(...centres) - Math.min(...centres), `${bar}: one line`).toBeLessThan(5);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

/** The slider covers no piece, joint, support or vehicle. */
async function clear(page: Page) {
  const s = await boxOf(page, 'aim-slider');
  expect(Math.min(s.width, s.height)).toBeGreaterThanOrEqual(44);
  expect(s.width).toBeGreaterThanOrEqual(96);
  const drawn = await drawnStructure(page);
  const cars = await drawnVehicles(page);
  expect(drawn.members.length, 'fixture check').toBeGreaterThan(0);
  expect(cars.length, 'fixture check').toBeGreaterThan(0);
  const covers = (x: number, y: number, r: number) => x + r > s.x && x - r < s.x + s.width && y + r > s.y && y - r < s.y + s.height;
  const seen: string[] = [];
  for (const j of drawn.joints) if (covers(j.at.x, j.at.y, j.radius)) seen.push(j.id ?? 'a joint');
  for (const a of drawn.anchors) if (covers(a.at.x, a.at.y, a.size / 2)) seen.push('a support');
  for (const m of drawn.members)
    for (let i = 0; i <= 20; i++) if (covers(m.from.x + ((m.to.x - m.from.x) * i) / 20, m.from.y + ((m.to.y - m.from.y) * i) / 20, m.width / 2)) seen.push(m.id ?? 'a piece');
  for (const car of cars) {
    for (const p of car.box) if (covers(p.x, p.y, 0)) seen.push('the vehicle');
    for (const wheel of car.wheels) if (covers(wheel.centre.x, wheel.centre.y, wheel.radius)) seen.push('a wheel');
  }
  expect(seen, 'under the slider').toEqual([]);
}

for (const [width, height, touch, dpr] of [[1024, 768, true, 2], [1180, 820, true, 2], [1280, 720, false, 1], [1280, 800, false, 1], [1366, 768, false, 1]] as const) {
  test.describe(`${width}×${height}`, () => {
    test.use({ viewport: { width, height }, hasTouch: touch, deviceScaleFactor: dpr });
    test(`AC-S11-05: ${width}×${height}: one line each at today's height for both disasters, Aim off and on; AC-S11-02: the slider covers nothing`, async ({ page }) => {
      await start(page, build.url(), 'wide');
      for (const bridge of ['wide', 'starter']) {
        if (bridge === 'starter') {
          await choose(page, 'Starter bridge', true); // Revised 2027-01-01 (the user agreed)
          await press(page, 'new-spot');
        }
        await pick(page, 'quake');
        await fit(page, QUAKE_ROW);
        await pick(page, 'monster');
        await fit(page, MONSTER_ROW);
        await press(page, 'aim');
        await fit(page, MONSTER_ROW);
        await clear(page);
      }
    });
  });
}

test('AC-S11-05: Tab and Shift+Tab follow the new visible order, the slider after Random', async ({ page }) => {
  await start(page, build.url());
  for (const slider of [false, true]) {
    if (slider) await press(page, 'aim');
    const row = [...MONSTER_ROW];
    if (slider) row.splice(row.indexOf('new-spot') + 1, 0, 'aim-slider');
    // Revised 2026-12-30 (S20: Help is in the top bar, just before Menu; the user agreed)
    const ids = ['back', 'bridge', 'save-copy', 'help', 'menu', ...row];
    await d(page, 'back').focus();
    for (const id of ids.slice(1)) {
      await page.keyboard.press('Tab');
      await expect(d(page, id)).toBeFocused();
    }
    for (const id of ids.slice(0, -1).reverse()) {
      await page.keyboard.press('Shift+Tab');
      await expect(d(page, id)).toBeFocused();
    }
  }
});
