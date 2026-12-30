// AC-S16-04: the fullest held cards with the longest vehicle labels. The tests' font is DejaVu Sans (tests/support/fonts.conf).
// New test ID: destroy-heavier.
import { expect, test, type Page } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { choose, d, open, press } from '../s04/room';
import { freeze, openEdit, sandboxSaves, toCard } from '../s07/support';
import { braced, WATCH } from './support';

const build = useTestBuild();

async function fits(page: Page, labels: string[]) {
  const card = d(page, 'card');
  await expect(card.getByRole('button')).toHaveText(labels);
  const { width, height } = page.viewportSize()!;
  const box = (await card.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(-0.5);
  expect(box.y).toBeGreaterThanOrEqual(-0.5);
  expect(box.x + box.width).toBeLessThanOrEqual(width + 0.5);
  expect(box.y + box.height).toBeLessThanOrEqual(height + 0.5);
  expect(await card.evaluate((e) => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1), 'the card is not cut off').toBe(true);
  const boxes = [];
  for (const b of await card.getByRole('button').all()) {
    const r = (await b.boundingBox())!;
    expect(r.height).toBeGreaterThanOrEqual(43.99);
    expect(r.x).toBeGreaterThanOrEqual(box.x - 0.5);
    expect(r.x + r.width).toBeLessThanOrEqual(box.x + box.width + 0.5);
    expect(r.y + r.height).toBeLessThanOrEqual(box.y + box.height + 0.5);
    expect(await b.evaluate((e) => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1), await b.innerText()).toBe(true);
    for (const o of boxes) expect(r.x < o.x + o.width - 0.5 && o.x < r.x + r.width - 0.5 && r.y < o.y + o.height - 0.5 && o.y < r.y + r.height - 0.5, 'buttons do not overlap').toBe(false);
    boxes.push(r);
  }
}

async function pickVehicle(page: Page, vehicle: string) {
  await openEdit(page);
  await page.getByTestId('vehicle-picker').selectOption(vehicle);
  await press(page, 'done-edit');
}

for (const [width, height] of [[1024, 768], [1180, 820], [1280, 720], [1280, 800], [1366, 768]]) {
  test.describe(`${width} × ${height}`, () => {
    test.use({ viewport: { width, height }, hasTouch: width < 1200, deviceScaleFactor: 1 });
    test('AC-S16-04: the held and held-extreme cards fit with the longest labels', async ({ page }) => {
      await open(page, build.url(), sandboxSaves([{ name: 'Braced', design: braced }]));
      await choose(page, 'Braced');
      for (const [vehicle, label] of [['heavy-truck', 'Try a monster truck'], ['monster-truck', 'Try a truck convoy']]) {
        await pickVehicle(page, vehicle);
        await freeze(page);
        await press(page, 'extreme');
        await toCard(page);
        await fits(page, ['Now try to smash the starter bridge', label, WATCH, 'Edit', 'Change bridge']);
        // Revised 2026-12-30 (S18: Edit and back no longer gives a whole bridge; close the card and Reset; the user agreed)
        await press(page, 'back');
        await press(page, 'restore');
        await press(page, 'strong');
        await toCard(page);
        await fits(page, ['Try Severe', label, WATCH, 'Edit']);
        await press(page, 'back');
        await press(page, 'restore');
        await page.clock.resume();
      }
    });
  });
}
