// S17 PR B (AC-S17-11): keyboard, screen reader, touch and layouts with Tornado chosen (AC-S5-12 again).
import { expect, test, type Page } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { drawnStructure } from '../../support/hook-m14';
import { drawnVehicles } from '../../support/hook-m14b';
import { d, press, shake, step } from '../s04/room';
import { read, startTornado, stillBox } from './browser';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
test.beforeEach(() => test.setTimeout(35000));

test('AC-S17-11: the chooser Tabs Earthquake, Monster, Rock fall, Snowstorm, Tornado, Cancel; the canvas is named for the tornado', async ({ page }) => {
  await startTornado(page, build.url());
  await expect(page.getByTestId('scene-canvas')).toHaveAccessibleName('Bridge and the tornado');
  await press(page, 'disaster');
  await expect(d(page, 'pick-tornado')).toBeFocused();
  for (const id of ['pick-snow', 'pick-rock', 'pick-monster', 'pick-quake']) {
    await page.keyboard.press('Shift+Tab');
    await expect(d(page, id)).toBeFocused();
  }
  for (const id of ['pick-monster', 'pick-rock', 'pick-snow', 'pick-tornado']) {
    await page.keyboard.press('Tab');
    await expect(d(page, id)).toBeFocused();
  }
  const cancel = d(page, 'disasters').getByRole('button', { name: 'Cancel' });
  await page.keyboard.press('Tab');
  await expect(cancel).toBeFocused();
  for (const target of [...['quake', 'monster', 'rock', 'snow', 'tornado'].map((k) => d(page, `pick-${k}`)), cancel]) {
    const box = await stillBox(page, target);
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(43.99);
  }
});

test('AC-S17-11: the row follows Tab in order, and Enter calls the tornado', async ({ page }) => {
  await startTornado(page, build.url());
  // Revised 2026-12-30 (S20: Help is in the top bar, just before Menu; the user agreed)
  const ids = ['back', 'bridge', 'save-copy', 'help', 'menu', 'disaster', 'strong', 'severe', 'extreme', 'traffic', 'edit', 'restore', 'shake'];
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
  expect((await read(page)).look).toBe('tornado');
});

test('AC-S17-11: the live region announces the call, the taken car, the first break and the ending, once each', async ({ page }) => {
  await startTornado(page, build.url());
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
  const said = async (): Promise<string[]> => JSON.parse(await page.evaluate(() => sessionStorage.announcements ?? '[]'));
  await press(page, 'shake');
  // Ten frames at a time, so that each thing the strip says gets drawn.
  for (let i = 0; i < 60; i++) await step(page, 10);
  await page.clock.runFor(900);
  await press(page, 'skip');
  await page.clock.runFor(800);
  const log = await said();
  for (const words of [/Here it comes/, /took the car/, /first break:/i, /down it came|road is cut/i])
    expect(log.filter((s) => words.test(s)), String(words)).toHaveLength(1);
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
}

// Strong: nothing breaks or flies, so the bridge and car should stay in the free area.
for (const [width, height, touch, dpr] of [[1024, 768, true, 2], [1180, 820, true, 2], [1280, 800, false, 1], [1366, 768, false, 1], [1280, 720, false, 1]] as const) {
  test.describe(`${width}×${height}`, () => {
    test.use({ viewport: { width, height }, hasTouch: touch, deviceScaleFactor: dpr });
    test(`AC-S17-11: ${width}×${height}: nothing overlaps, is cut off or scrolls sideways, waiting and twisting`, async ({ page }) => {
      await startTornado(page, build.url());
      await expect(d(page, 'shake')).toHaveText('Twist it!');
      await fits(page, width, height);
      await press(page, 'strong');
      await press(page, 'shake');
      await step(page, 200);
      await fits(page, width, height);
    });
  });
}

test.describe('rotation', () => {
  test.use({ hasTouch: true, viewport: { width: 1024, height: 768 } });
  test('AC-S17-11: iPad portrait: the chooser fits its 768 px, and a tornado still starts and resets', async ({ page }) => {
    await startTornado(page, build.url());
    await page.setViewportSize({ width: 768, height: 1024 });
    await d(page, 'disaster').tap();
    const box = await stillBox(page, d(page, 'disasters'));
    expect(box.x).toBeGreaterThanOrEqual(-0.5);
    expect(box.x + box.width).toBeLessThanOrEqual(768.5);
    await d(page, 'pick-tornado').tap();
    await shake(page, 'strong');
    await step(page, 30);
    expect((await read(page)).tornado).not.toBeNull();
    await d(page, 'restore').tap();
    expect(await read(page)).toMatchObject({ phase: 'ready', tornado: null });
  });
});
