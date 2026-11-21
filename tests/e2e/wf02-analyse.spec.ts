// WF-02 Analyse while building (docs/TESTING.md §5): build a truss through the UI,
// open Force Analysis, hover members, open a joint's free body diagram, change the
// load case and vehicle position, edit the design and see the analysis follow.
import { expect, test } from '@playwright/test';
import { analysis, byTestId, clickAt, design, loadFixture, moveTo, openLevel, placeMember, useTestBuild } from '../support/game';

const build = useTestBuild();

test('WF-02: analyse while building', async ({ page }) => {
  await openLevel(page, build.url(), loadFixture('levels/m4-analysis.json'));
  await page.evaluate(() => window.__bridgeTest!.setCamera({ center: { x: 2, y: 1 }, zoom: 80 }));

  // Build an unbraced deck first: road A1–(2,0)–A2.
  await byTestId(page, 'material-road').click();
  await placeMember(page, { x: 0, y: 0 }, { x: 2, y: 0 });
  await placeMember(page, { x: 2, y: 0 }, { x: 4, y: 0 });

  // Open Force Analysis: a straight deck between two pins can't carry a load at mid-span.
  await byTestId(page, 'analysis-toggle').click();
  await page.selectOption('[data-testid="load-case"]', 'self-weight'); // it opens on Worst case (AC-M5-27)
  await expect(byTestId(page, 'analysis-message')).toHaveText('Structure is unstable — add bracing');
  expect((await analysis(page)).freeJoints).toHaveLength(1);

  // Add a king post with the analysis open; it re-analyses as we build.
  await byTestId(page, 'material-steel').click();
  await placeMember(page, { x: 0, y: 0 }, { x: 2, y: 2 });
  await placeMember(page, { x: 2, y: 2 }, { x: 4, y: 0 });
  await placeMember(page, { x: 2, y: 0 }, { x: 2, y: 2 });
  await expect(byTestId(page, 'analysis-message')).toBeHidden();
  let a = await analysis(page);
  expect(a.stable).toBe(true);
  expect(a.members).toHaveLength(5);

  // Hover the hanger: its tooltip matches the analysis.
  await moveTo(page, { x: 2, y: 1 });
  const hanger = (await design(page)).members.find((m) => m.material === 'steel' && m.length === 2)!;
  const info = (await analysis(page)).members.find((m) => m.id === hanger.id)!;
  await expect(byTestId(page, 'member-tooltip')).toContainText(`${Math.abs(info.force).toFixed(1)} kN`);

  // Free body diagram of the deck joint.
  await byTestId(page, 'tool-select').click();
  await clickAt(page, { x: 2, y: 0 });
  await expect(byTestId(page, 'fbd-panel')).toBeVisible();
  await expect(byTestId(page, 'fbd-sum-x')).toHaveText(/ΣFx = 0\.00 kN/);
  await expect(byTestId(page, 'fbd-sum-y')).toHaveText(/ΣFy = 0\.00 kN/);

  // Vehicle load case: moving the car changes the forces; the FBD still balances.
  await page.selectOption('[data-testid="load-case"]', 'vehicle');
  await byTestId(page, 'vehicle-position').fill('0.31');
  a = await analysis(page);
  expect(a.vehiclePosition).toBeCloseTo(0.31, 9);
  const heavy = a.members.find((m) => m.id === hanger.id)!;
  expect(heavy.force).toBeGreaterThan(info.force);
  await expect(byTestId(page, 'fbd-sum-y')).toHaveText(/ΣFy = 0\.00 kN/);

  // Worst case is at least as severe.
  await page.selectOption('[data-testid="load-case"]', 'envelope');
  a = await analysis(page);
  expect(a.members.find((m) => m.id === hanger.id)!.utilisation).toBeGreaterThanOrEqual(heavy.utilisation - 1e-9);

  // Edit while analysing: delete the hanger, then undo.
  const before = await design(page);
  await clickAt(page, { x: 2, y: 1 });
  await byTestId(page, 'delete').click();
  await expect.poll(async () => (await analysis(page)).stable).toBe(false);
  await page.keyboard.press('Control+z');
  await expect.poll(async () => (await analysis(page)).stable).toBe(true);
  expect(await design(page)).toEqual(before);

  // Closing the view clears the overlay; the design is untouched.
  await byTestId(page, 'analysis-toggle').click();
  await expect(byTestId(page, 'fbd-panel')).toBeHidden();
  expect(await design(page)).toEqual(before);
});
