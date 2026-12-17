// WF-09 Pier trade-off (docs/TESTING.md §5), on the test fixture level m6-valid (12 m gap, pier slot P1 at
// (6, -2) for $1,500): pass without the pier and with it; the cost and stars reflect each choice.
import { expect, test } from '@playwright/test';
import { byTestId, clickAt, cost, loadFixture, openLevel, useTestBuild } from '../support/game';
import { runTest, useDesign } from '../support/loop';

const build = useTestBuild();

test('WF-09: a pier costs money and stars; both designs pass', async ({ page }) => {
  test.setTimeout(90_000);
  await openLevel(page, build.url(), loadFixture('levels/m6-valid.json'));
  const warren = loadFixture<{ joints: { id: string; x: number; y: number }[]; members: { id: string; a: string; b: string; material: string }[] }>('designs/balance-warren.json');
  await useDesign(page, warren);
  const without = await runTest(page);
  expect(without.passed).toBe(true);
  await byTestId(page, 'result-back').click();

  // Buy the pier by tapping its column below the build area, and prop the middle of the deck on it.
  // Revised 2026-12-17 (M16b, AC-M16-11): a Build-tool press inside the build area (y >= -4 here) only starts a member, so the tap was y = -4.
  await page.evaluate(() => window.__bridgeTest!.setCamera({ center: { x: 6, y: -1 }, zoom: 45 }));
  const before = await cost(page);
  await clickAt(page, { x: 6.2, y: -4.5 });
  expect(await cost(page)).toBe(before + 1500);
  const mid = warren.joints.find((j) => j.x === 6 && j.y === 0)!;
  await useDesign(page, { ...warren, piers: ['P1'], members: [...warren.members, { id: 'PIER1', a: 'P1', b: mid.id, material: 'wood' }] });
  const withPier = await runTest(page);
  expect(withPier.passed).toBe(true);
  expect(withPier.cost).toBe(without.cost + 1500 + 100);
  expect(withPier.stars).toBeLessThan(without.stars);
});
