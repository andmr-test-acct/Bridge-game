// S10 PR B (AC-S10-12): keyboard, screen reader, touch and layouts with Snowstorm chosen (AC-S5-12 again).
import { expect, test, type Page } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { drawnStructure } from '../../support/hook-m14';
import { drawnVehicles } from '../../support/hook-m14b';
import { d, press, shake, step } from '../s04/room';
import { read, startSnow } from './browser';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
test.beforeEach(() => test.setTimeout(35000));

// S17 revision (2026-12-30: the chooser's fifth entry, Tornado, comes after Snowstorm; the user agreed)
test('AC-S10-12: the chooser Tabs Earthquake, Monster, Rock fall, Snowstorm, Tornado, Cancel; the canvas is named for the snow', async ({ page }) => {
  await startSnow(page, build.url());
  await expect(page.getByTestId('scene-canvas')).toHaveAccessibleName('Bridge in the snow');
  await press(page, 'disaster');
  await expect(d(page, 'pick-snow')).toBeFocused();
  for (const id of ['pick-rock', 'pick-monster', 'pick-quake']) {
    await page.keyboard.press('Shift+Tab');
    await expect(d(page, id)).toBeFocused();
  }
  for (const id of ['pick-monster', 'pick-rock', 'pick-snow', 'pick-tornado']) {
    await page.keyboard.press('Tab');
    await expect(d(page, id)).toBeFocused();
  }
  await page.keyboard.press('Tab');
  await expect(d(page, 'disasters').getByRole('button', { name: 'Cancel' })).toBeFocused();
});

test('AC-S10-12: the row follows Tab in order, and Enter starts the snow', async ({ page }) => {
  await startSnow(page, build.url());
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
  expect((await read(page)).look).toBe('snow');
});

test('AC-S10-12: the live region announces the call, the first break and the ending once each, never the avalanche', async ({ page }) => {
  await startSnow(page, build.url());
  await expect(d(page, 'status')).toHaveRole('status');
  await press(page, 'extreme');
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
  for (const n of [1, 50, 60, 60]) await step(page, n);
  // Nothing before the card mentions the avalanche, though its front is crossing.
  expect((await said()).join(' ')).not.toMatch(/avalanche/i);
  await step(page, 500);
  await page.clock.runFor(900);
  await press(page, 'skip');
  await page.clock.runFor(800);
  const log = await said();
  expect(log.filter((s) => /Snowing/.test(s))).toHaveLength(1);
  expect(log.filter((s) => /first break:/i.test(s))).toHaveLength(1);
  expect(log.filter((s) => /down it came|pieces broke/i.test(s))).toHaveLength(1);
  // Revised 2026-12-30 (S19, the user agreed): the card's line names the disaster, so the ending says it, once.
  expect(log.filter((s) => /avalanche/i.test(s))).toEqual([expect.stringMatching(/down it came/i)]);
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

for (const [width, height, touch, dpr] of [[1024, 768, true, 2], [1180, 820, true, 2], [1280, 800, false, 1], [1366, 768, false, 1], [1280, 720, false, 1]] as const) {
  test.describe(`${width}×${height}`, () => {
    test.use({ viewport: { width, height }, hasTouch: touch, deviceScaleFactor: dpr });
    test(`AC-S10-12: ${width}×${height}: nothing overlaps, is cut off or scrolls sideways, waiting and snowing`, async ({ page }) => {
      await startSnow(page, build.url());
      await expect(d(page, 'shake')).toHaveText('Let it snow!');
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
  test('AC-S10-12: iPad portrait still starts the snow and resets', async ({ page }) => {
    await startSnow(page, build.url());
    await page.setViewportSize({ width: 768, height: 1024 });
    await shake(page, 'strong');
    await step(page, 30);
    expect((await read(page)).snow).not.toBeNull();
    await d(page, 'restore').tap();
    expect(await read(page)).toMatchObject({ phase: 'ready', snow: null });
  });
});
