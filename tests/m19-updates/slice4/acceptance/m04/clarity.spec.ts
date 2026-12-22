// M19b1 revision, 2026-12-22: Force Analysis opens on % of capacity (AC-M19-14), so the Scaled test chooses Scaled first.
// M4 acceptance: clarity improvements added after play-testing (AC-M4-19 to AC-M4-22).
import { expect, test, type Page } from '@playwright/test';
import { analysis, byTestId, clickAt, drawnArrows, loadDesignFixture, loadFixture, openLevel, useTestBuild } from '../../support/game';

const build = useTestBuild();

// Car (VEHICLES.car): axles at offsets 0 and 2.5 m. King-post deck runs x = 0..4 at y = 0.
const CAR_AXLES = [0, 2.5];
const TRAVEL = 4 + 2.5;

async function openKingPost(page: Page) {
  await openLevel(page, build.url(), loadFixture('levels/m4-analysis.json'));
  await page.evaluate(() => window.__bridgeTest!.setCamera({ center: { x: 2, y: 1 }, zoom: 80 }));
  await loadDesignFixture(page, 'm4-king-post');
  await byTestId(page, 'analysis-toggle').click();
  // Force Analysis now opens on Worst case (AC-M5-27); these tests start from Self-weight.
  await page.selectOption('[data-testid="load-case"]', 'self-weight');
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const darkness = (hex: string) => 765 - rgb(hex).reduce((s, c) => s + c, 0);

test('AC-M4-19: the vehicle is drawn at the slider position and moves with it', async ({ page }) => {
  await openKingPost(page);
  expect((await analysis(page)).vehicle, 'no vehicle for self-weight').toBeNull();

  await page.selectOption('[data-testid="load-case"]', 'vehicle');
  for (const s of [0.31, 0.7]) {
    await byTestId(page, 'vehicle-position').fill(String(s));
    const v = (await analysis(page)).vehicle!;
    expect(v.id).toBe('car');
    expect(v.s).toBeCloseTo(s, 9);
    const front = 0 + s * TRAVEL;
    expect(v.wheels.map((w) => w.x)).toEqual(CAR_AXLES.map((o) => expect.closeTo(front - o, 9)));
    for (const w of v.wheels) expect(w.y).toBeCloseTo(0, 9); // deck and approaches are at y = 0 here
  }
});

test('AC-M4-20: each load case explains what it models; the worst case shows its critical position', async ({ page }) => {
  await openKingPost(page);
  const explainer = byTestId(page, 'analysis-explainer');
  await expect(explainer).toContainText(/own weight/i);

  await page.selectOption('[data-testid="load-case"]', 'vehicle');
  await byTestId(page, 'vehicle-position').fill('0.31');
  await expect(explainer).toContainText('Car');
  // AC-M5-29: the position is given as the front wheels' share of the gap (the king post's 4 m road from x 0).
  await expect(explainer).toContainText(`front wheels ${Math.round(((0.31 * TRAVEL) / 4) * 100)}% across`);

  await page.selectOption('[data-testid="load-case"]', 'envelope');
  const a = await analysis(page);
  expect(a.vehicle, 'vehicle drawn at the critical position').not.toBeNull();
  await expect(explainer).toContainText('Car');
  await expect(explainer).toContainText('0.1 m');
  await expect(explainer).toContainText(/\d+ positions/);
  await expect(explainer).toContainText(/most severe/i);
  const front = a.vehicle!.s * TRAVEL;
  await expect(explainer).toContainText(front <= 4 ? `front wheels ${Math.round((front / 4) * 100)}% across` : 'front wheels past the far bank');
});

test('AC-M4-21: the most-used member is drawn darkest and the scale label states its utilisation', async ({ page }) => {
  await openKingPost(page);
  await byTestId(page, 'analysis-mode-scaled').click(); // M19b1 revision
  const a = await analysis(page);
  const top = a.members.reduce((p, q) => (q.utilisation > p.utilisation ? q : p));
  // Self-weight only: a lightly loaded state, the case that used to look washed out.
  for (const m of a.members) expect(darkness(top.colour)).toBeGreaterThanOrEqual(darkness(m.colour));
  expect(darkness(top.colour), `${top.colour} should be a deep shade`).toBeGreaterThanOrEqual(450);
  await expect(byTestId(page, 'analysis-scale')).toContainText(`Darkest = ${Math.round(top.utilisation * 100)}% of capacity`);
});

test('AC-M4-22: FBD arrows have clear arrowheads and the panel states each direction in words', async ({ page }) => {
  await openKingPost(page);
  await byTestId(page, 'tool-select').click();
  await clickAt(page, { x: 2, y: 2 }); // apex J2: two compressed diagonals and a hanger in tension
  const { fbd } = await analysis(page);
  expect(fbd?.joint).toBe('J2');
  const arrows = (await drawnArrows(page)).filter((d) => fbd!.arrows.some((a) => a.kind === d.kind && a.id === d.id) && d.kind !== 'reaction');
  expect(arrows.length).toBeGreaterThan(0);
  for (const d of arrows) expect(d.head, `${d.kind} ${d.id} arrowhead`).toBeGreaterThanOrEqual(10);

  // The panel redraws on the next animation frame: wait for its rows before reading them.
  const rowLocator = byTestId(page, 'fbd-panel').locator('[data-testid="fbd-row"]');
  await expect(rowLocator).toHaveCount(fbd!.arrows.length);
  await expect(rowLocator.first()).toContainText(/pulls|pushes|acts|carries/);
  const rows = await rowLocator.allTextContents();
  const row = (id: string) => rows.find((r) => r.startsWith(id))!;
  expect(row('M3')).toMatch(/pushes J2 away from A1/);
  expect(row('M4')).toMatch(/pushes J2 away from A2/);
  expect(row('M5')).toMatch(/pulls J2 toward J1/);
  expect(rows.some((r) => /acts down/.test(r)), 'load row').toBe(true);
});
