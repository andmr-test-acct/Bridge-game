// M5 acceptance: choosing the vehicle in the sandbox (AC-M5-20, AC-M5-21).
//
// Contract: a level with "vehicleChoice": true shows a <select data-testid="vehicle-picker"> with options
// car, truck, heavy-truck and truck-convoy (two trucks). It starts on the level's vehicle (the car in the
// sandbox). Test mode and Force Analysis use the choice; getSim().vehicles lists the vehicles driving.
import { expect, test, type Page } from '@playwright/test';
import { analysis, byTestId, loadFixture, openLevel, useTestBuild } from '../../support/game';
import type { SimInfo } from '../../support/hook';

const build = useTestBuild();
const sim = (page: Page): Promise<SimInfo | null> => page.evaluate(() => window.__bridgeTest!.getSim());
const picker = (page: Page) => byTestId(page, 'vehicle-picker');

async function open(page: Page, material: 'wood' | 'steel', vehicleChoice = true) {
  await openLevel(page, build.url(), { ...loadFixture<Record<string, unknown>>('levels/balance-12m.json'), ...(vehicleChoice ? { vehicleChoice: true } : {}) });
  const d = loadFixture<{ members: { material: string }[] }>('designs/balance-warren.json');
  for (const m of d.members) if (m.material === 'wood') m.material = material;
  await page.evaluate((json) => window.__bridgeTest!.loadDesign(json), JSON.stringify(d));
}

/** Run a test to its result and reset; returns the result. */
async function testOutcome(page: Page): Promise<SimInfo> {
  await byTestId(page, 'test-start').click();
  await expect.poll(async () => (await sim(page))?.outcome ?? null, { timeout: 20_000 }).not.toBeNull();
  const s = (await sim(page))!;
  // Revised 2026-12-24 (the user agreed): the Test bar's "Back to build" hides when the result panel opens, so press the panel's own.
  await expect(byTestId(page, 'result-panel')).toBeVisible();
  await byTestId(page, 'result-back').click();
  return s;
}

// Revised 2026-12-26 (S8: offer the monster truck after Heavy truck; the user agreed)
test('AC-M5-20: the sandbox picker offers six choices, starting on the car', async ({ page }) => {
  await open(page, 'wood');
  await expect(picker(page)).toBeVisible();
  await expect(picker(page)).toHaveValue('car');
  const options = await picker(page).locator('option').evaluateAll((os) => os.map((o) => ({ value: (o as HTMLOptionElement).value, text: o.textContent })));
  expect(options.map((o) => o.value)).toEqual(['car', 'truck', 'heavy-truck', 'monster-truck', 'truck-convoy', 'train']); // M18b2 revision
  expect(options.map((o) => o.text)).toEqual([expect.stringMatching(/Car.*1\.2 t/), expect.stringMatching(/Truck.*3\.6 t/), expect.stringMatching(/Heavy truck.*7\.2 t/), 'Monster truck (8.2 t)', expect.stringMatching(/Two trucks/), 'Train (28.0 t)']); // M18b2 revision
});

test('AC-M5-20: Test drives the chosen vehicle: on wood the car crosses and the truck breaks it', async ({ page }) => {
  await open(page, 'wood');
  const car = await testOutcome(page);
  expect(car.vehicles).toEqual(['car']);
  expect(car.outcome).toEqual({ outcome: 'win', reason: 'reached_goal' });

  await picker(page).selectOption('truck');
  const truck = await testOutcome(page);
  expect(truck.vehicles).toEqual(['truck']);
  expect(truck.outcome?.outcome).toBe('lose');
  expect(truck.members.some((m) => m.broken)).toBe(true);
});

test('AC-M5-20: on steel the truck crosses; the convoy is two trucks; the picker is locked during a test and kept after Reset', async ({ page }) => {
  await open(page, 'steel');
  await picker(page).selectOption('truck');
  expect((await testOutcome(page)).outcome).toEqual({ outcome: 'win', reason: 'reached_goal' });

  await picker(page).selectOption('truck-convoy');
  await byTestId(page, 'test-start').click();
  await expect(picker(page)).toBeDisabled();
  expect((await sim(page))!.vehicles).toEqual(['truck', 'truck']);
  await byTestId(page, 'sim-reset').click();
  await expect(picker(page)).toBeEnabled();
  await expect(picker(page)).toHaveValue('truck-convoy');
});

test('AC-M5-21: Force Analysis uses the chosen vehicle, re-analysing as it changes; the convoy loads both trucks', async ({ page }) => {
  await open(page, 'steel');
  await byTestId(page, 'analysis-toggle').click();
  await page.selectOption('[data-testid="load-case"]', 'vehicle');
  const peak = (a: Awaited<ReturnType<typeof analysis>>) => Math.max(...a.members.map((m) => Math.abs(m.force)));

  const withCar = await analysis(page);
  expect(withCar.vehicle?.id).toBe('car');
  await picker(page).selectOption('truck');
  const withTruck = await analysis(page);
  expect(withTruck.revision).toBeGreaterThan(withCar.revision);
  expect(withTruck.vehicle?.id).toBe('truck');
  expect(peak(withTruck)).toBeGreaterThan(peak(withCar));

  await page.selectOption('[data-testid="load-case"]', 'envelope');
  const truckWorst = Math.max(...(await analysis(page)).members.map((m) => m.utilisation));
  await picker(page).selectOption('truck-convoy');
  const convoy = await analysis(page);
  expect(convoy.vehicle?.wheels).toHaveLength(4);
  expect(Math.max(...convoy.members.map((m) => m.utilisation))).toBeGreaterThanOrEqual(truckWorst - 1e-9);
});

test('AC-M5-21: a level without vehicleChoice has no picker and always uses its own vehicle', async ({ page }) => {
  await open(page, 'steel', false);
  await expect(picker(page)).toBeHidden();
  await byTestId(page, 'analysis-toggle').click();
  await page.selectOption('[data-testid="load-case"]', 'vehicle');
  expect((await analysis(page)).vehicle?.id).toBe('car');
  await byTestId(page, 'test-start').click();
  await expect.poll(async () => (await sim(page))?.vehicles ?? []).toEqual(['car']);
});
