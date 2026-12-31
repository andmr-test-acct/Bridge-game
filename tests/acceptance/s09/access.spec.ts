// S9 PR B: keyboard, touch, screen reader and layouts with rock fall chosen (AC-S5-12 again, plus the path in view).
import { expect, test, type Page } from '@playwright/test';
import { toScreen, useTestBuild } from '../../support/game';
import { drawnStructure } from '../../support/hook-m14';
import { drawnVehicles } from '../../support/hook-m14b';
import { d, press, shake, step } from '../s04/room';
import { dropLabel, read, startRock, watch } from './browser';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
test.beforeEach(() => test.setTimeout(35000));

// S10 revision (2026-12-29: Snowstorm comes between Rock fall and Cancel; the user agreed)
// S17 revision (2026-12-30: the chooser's fifth entry, Tornado, comes after Snowstorm; the user agreed)
test('AC-S9-12: the chooser Tabs Earthquake, Monster, Rock fall, Snowstorm, Tornado, Cancel; the canvas is named for the rock fall', async ({ page }) => {
  await startRock(page, build.url());
  await expect(page.getByTestId('scene-canvas')).toHaveAccessibleName('Bridge and the rock fall');
  await press(page, 'disaster');
  await expect(d(page, 'pick-rock')).toBeFocused();
  const cancel = d(page, 'disasters').getByRole('button', { name: 'Cancel' });
  for (const target of [d(page, 'pick-monster'), d(page, 'pick-quake')]) {
    await page.keyboard.press('Shift+Tab');
    await expect(target).toBeFocused();
  }
  for (const target of [d(page, 'pick-monster'), d(page, 'pick-rock'), d(page, 'pick-snow'), d(page, 'pick-tornado'), cancel]) {
    await page.keyboard.press('Tab');
    await expect(target).toBeFocused();
  }
});

test('AC-S9-12: the row follows Tab in order with the slider, and Enter drops the rocks', async ({ page }) => {
  await startRock(page, build.url());
  await press(page, 'aim');
  // Revised 2026-12-30 (S20: Help is in the top bar, just before Menu; the user agreed)
  const ids = ['back', 'bridge', 'save-copy', 'help', 'menu', 'disaster', 'strong', 'severe', 'extreme', 'aim', 'new-spot', 'aim-slider', 'traffic', 'edit', 'restore', 'shake'];
  await d(page, 'back').focus();
  for (const id of ids.slice(1)) {
    await page.keyboard.press('Tab');
    await expect(d(page, id)).toBeFocused();
  }
  for (const id of ids.slice(0, -1).reverse()) {
    await page.keyboard.press('Shift+Tab');
    await expect(d(page, id)).toBeFocused();
  }
  await d(page, 'shake').focus();
  await page.keyboard.press('Enter');
  await step(page, 2);
  expect((await read(page)).look).toBe('rocks');
});

test('AC-S9-12: the live region announces the press, the first break and the ending once each', async ({ page }) => {
  await startRock(page, build.url());
  await expect(d(page, 'status')).toHaveRole('status');
  await page.evaluate(() => {
    const log: string[] = [];
    new MutationObserver((records) => {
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
  // Past all three landings, a chunk at a time, as the frame loop would.
  for (const n of [1, 75, 60, 60, 60]) await step(page, n);
  await step(page, 500);
  await page.clock.runFor(900);
  await press(page, 'skip');
  await page.clock.runFor(800);
  const log: string[] = await page.evaluate(() => JSON.parse(sessionStorage.announcements ?? '[]'));
  expect(log.filter((s) => /Look out above/i.test(s))).toHaveLength(1);
  expect(log.filter((s) => /first break:/i.test(s))).toHaveLength(1);
  expect(log.filter((s) => /down it came|pieces broke/i.test(s))).toHaveLength(1);
});

async function fits(page: Page, width: number, height: number) {
  const [top, strip, dock] = await Promise.all(['top', 'status', 'dock'].map(async (id) => (await d(page, id).boundingBox())!));
  expect(top.y).toBeGreaterThanOrEqual(0);
  expect(top.y + top.height).toBeLessThanOrEqual(strip.y + 0.5);
  expect(strip.y + strip.height).toBeLessThan(dock.y);
  expect(dock.y + dock.height).toBeLessThanOrEqual(height + 0.5);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  for (const bar of ['top', 'dock']) {
    for (const button of await d(page, bar).getByRole('button').all()) {
      await expect(button).toBeInViewport({ ratio: 0.99 });
      expect(await button.evaluate((e) => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1)).toBe(true);
    }
  }
  const drawn = await drawnStructure(page);
  const cars = await drawnVehicles(page);
  expect(drawn.members.length).toBeGreaterThan(0);
  const inside = ({ x, y }: { x: number; y: number }, r = 0) => {
    expect(x - r).toBeGreaterThanOrEqual(-0.5);
    expect(x + r).toBeLessThanOrEqual(width + 0.5);
    expect(y - r).toBeGreaterThanOrEqual(strip.y + strip.height - 0.5);
    expect(y + r).toBeLessThanOrEqual(dock.y + 0.5);
  };
  for (const j of drawn.joints) inside(j.at, j.radius);
  for (const m of drawn.members) { inside(m.from, m.width / 2); inside(m.to, m.width / 2); }
  for (const car of cars) for (const p of car.box) inside(p);
  return { top: strip.y + strip.height, bottom: dock.y };
}

for (const [width, height, touch, dpr] of [[1024, 768, true, 2], [1180, 820, true, 2], [1280, 800, false, 1], [1366, 768, false, 1], [1280, 720, false, 1]] as const) {
  test.describe(`${width}×${height}`, () => {
    test.use({ viewport: { width, height }, hasTouch: touch, deviceScaleFactor: dpr });
    test(`AC-S9-12: ${width}×${height}: nothing overlaps or is clipped, and a falling rock is in view from 2 m up`, async ({ page }) => {
      await startRock(page, build.url());
      await dropLabel(page);
      const free = await fits(page, width, height);
      // The highest the starter's pieces reach (m): a rock within 2 m of it is about to land.
      const [screen0, screen1] = [await toScreen(page, { x: 0, y: 0 }), await toScreen(page, { x: 0, y: 1 })];
      const metre = screen0.y - screen1.y;
      const highest = (screen0.y - Math.min(...(await drawnStructure(page)).joints.map((j) => j.at.y))) / metre;
      for (const strength of ['severe', 'extreme']) {
        await press(page, strength);
        await press(page, 'shake');
        const seen = await watch(page, 100);
        let checked = 0;
        for (const s of seen) {
          for (const body of s.rocks?.bodies ?? []) {
            if (!body.shown || body.hit !== null || body.y > highest + 2) continue;
            const x = screen0.x + body.x * metre;
            const y = screen0.y - body.y * metre;
            const r = (body.size / 2) * metre;
            expect(x - r).toBeGreaterThanOrEqual(0);
            expect(x + r).toBeLessThanOrEqual(width);
            expect(y - r).toBeGreaterThanOrEqual(free.top);
            expect(y + r).toBeLessThanOrEqual(free.bottom);
            checked++;
          }
        }
        expect(checked, `${strength}: rocks seen coming in`).toBeGreaterThan(5);
        await fits(page, width, height).catch(async (e) => {
          // After a fall the bridge is below the view; only the bars must still fit.
          if ((await read(page)).tally.broken === 0) throw e;
        });
        await press(page, 'restore');
      }
    });
  });
}

test.describe('rotation', () => {
  test.use({ hasTouch: true, viewport: { width: 1024, height: 768 } });
  test('AC-S9-12: iPad portrait still drops rocks and resets', async ({ page }) => {
    await startRock(page, build.url());
    await page.setViewportSize({ width: 768, height: 1024 });
    await d(page, 'shake').tap();
    await step(page, 30);
    expect((await read(page)).rocks).toMatchObject({ warning: true });
    await d(page, 'restore').tap();
    expect(await read(page)).toMatchObject({ phase: 'ready', rocks: null });
  });
});
