// M4 acceptance: free body diagrams and load cases (docs/acceptance/M04-force-analysis.md).
import { expect, test, type Page } from '@playwright/test';
import { analysis, byTestId, clickAt, drawnArrows, loadDesignFixture, loadFixture, openLevel, useTestBuild } from '../../support/game';
import type { DrawnArrow } from '../../support/hook';

const build = useTestBuild();

async function openKingPost(page: Page) {
  await openLevel(page, build.url(), loadFixture('levels/m4-analysis.json'));
  await page.evaluate(() => window.__bridgeTest!.setCamera({ center: { x: 2, y: 1 }, zoom: 80 }));
  await loadDesignFixture(page, 'm4-king-post');
  await byTestId(page, 'analysis-toggle').click();
  await byTestId(page, 'tool-select').click();
}

/** Each drawn arrow points along its force and all share one px-per-kN scale. */
function expectArrowsMatch(fbd: { arrows: { kind: string; id: string; fx: number; fy: number }[] }, drawn: DrawnArrow[]) {
  const biggest = Math.max(...fbd.arrows.map((a) => Math.hypot(a.fx, a.fy)));
  const scales: number[] = [];
  for (const a of fbd.arrows) {
    const mag = Math.hypot(a.fx, a.fy);
    if (mag < 0.02 * biggest) continue; // tiny arrows may be drawn at a minimum size
    const d = drawn.find((x) => x.kind === a.kind && x.id === a.id);
    expect(d, `drawn ${a.kind} arrow ${a.id}`).toBeDefined();
    const dx = d!.to.x - d!.from.x;
    const dy = d!.to.y - d!.from.y;
    const len = Math.hypot(dx, dy);
    expect(dx / len, `${a.kind} ${a.id} x-direction`).toBeCloseTo(a.fx / mag, 2);
    expect(dy / len, `${a.kind} ${a.id} y-direction`).toBeCloseTo(-a.fy / mag, 2);
    scales.push(len / mag);
  }
  expect(scales.length).toBeGreaterThan(1);
  for (const s of scales) expect(Math.abs(s - scales[0]) / scales[0], 'same scale for every arrow').toBeLessThanOrEqual(0.02);
}

test('AC-M4-14: clicking a joint opens its free body diagram, which balances and is drawn to scale', async ({ page }) => {
  await openKingPost(page);
  await clickAt(page, { x: 2, y: 0 }); // deck joint J1
  const panel = byTestId(page, 'fbd-panel');
  await expect(panel).toBeVisible();

  const { fbd } = await analysis(page);
  expect(fbd?.joint).toBe('J1');
  const memberArrows = fbd!.arrows.filter((a) => a.kind === 'member').map((a) => a.id).sort();
  expect(memberArrows).toEqual(['M1', 'M2', 'M5']);
  expect(fbd!.arrows.filter((a) => a.kind === 'load').map((a) => a.id)).toEqual(['J1']); // self-weight share
  expect(fbd!.arrows.filter((a) => a.kind === 'reaction')).toEqual([]);
  await expect(panel.locator('[data-testid="fbd-row"]')).toHaveCount(fbd!.arrows.length);

  expect(Math.abs(fbd!.sumFx)).toBeLessThan(0.005);
  expect(Math.abs(fbd!.sumFy)).toBeLessThan(0.005);
  await expect(byTestId(page, 'fbd-sum-x')).toHaveText(/ΣFx = 0\.00 kN/);
  await expect(byTestId(page, 'fbd-sum-y')).toHaveText(/ΣFy = 0\.00 kN/);

  expectArrowsMatch(fbd!, await drawnArrows(page));
});

test('AC-M4-14: an anchor’s free body diagram includes its support reaction', async ({ page }) => {
  await openKingPost(page);
  await clickAt(page, { x: 0, y: 0 }); // anchor A1
  const { fbd } = await analysis(page);
  expect(fbd?.joint).toBe('A1');
  expect(fbd!.arrows.filter((a) => a.kind === 'reaction').map((a) => a.id)).toEqual(['A1']);
  expect(fbd!.arrows.filter((a) => a.kind === 'member').map((a) => a.id).sort()).toEqual(['M1', 'M3']);
  await expect(byTestId(page, 'fbd-sum-x')).toHaveText(/ΣFx = 0\.00 kN/);
  await expect(byTestId(page, 'fbd-sum-y')).toHaveText(/ΣFy = 0\.00 kN/);
  expectArrowsMatch(fbd!, await drawnArrows(page));
});

/** Run `act` in the page and return ms until the analysis revision changes (polled every frame). */
async function msUntilReanalysed(page: Page, act: 'slider' | 'envelope', value?: string): Promise<number> {
  return page.evaluate(
    async ({ act, value }) => {
      const hook = window.__bridgeTest!;
      const rev = hook.getAnalysis().revision;
      const t0 = performance.now();
      if (act === 'slider') {
        const el = document.querySelector<HTMLInputElement>('[data-testid="vehicle-position"]')!;
        el.value = value!;
        el.dispatchEvent(new Event('input', { bubbles: true }));
      } else {
        const el = document.querySelector<HTMLSelectElement>('[data-testid="load-case"]')!;
        el.value = 'envelope';
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }
      while (hook.getAnalysis().revision === rev) {
        if (performance.now() - t0 > 2000) return Infinity;
        await new Promise((r) => requestAnimationFrame(r));
      }
      return performance.now() - t0;
    },
    { act, value },
  );
}

test('AC-M4-15: load cases (self-weight, vehicle with slider, worst case) update colours and the FBD within 200 ms', async ({ page }) => {
  await openKingPost(page);
  await clickAt(page, { x: 2, y: 0 }); // J1, so the FBD is open
  const select = byTestId(page, 'load-case');
  await expect(select.locator('option')).toHaveText(['Just its own weight', 'Vehicle in one place', 'Whole crossing']); // M33 revision (AC-M33-01)
  expect(await select.locator('option').evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value))).toEqual([
    'self-weight',
    'vehicle',
    'envelope',
  ]);
  // It opens on Worst case (AC-M5-27); start this test from Self-weight.
  expect((await analysis(page)).loadCase).toBe('envelope');
  await select.selectOption('self-weight');
  expect((await analysis(page)).loadCase).toBe('self-weight');
  await expect(byTestId(page, 'vehicle-position')).toBeHidden();

  await select.selectOption('vehicle');
  await expect(byTestId(page, 'vehicle-position')).toBeVisible();
  expect((await analysis(page)).loadCase).toBe('vehicle');

  // Two clearly different load states: the car barely on the deck (s = 0.05), and its
  // front axle right at the hanger joint (s = 0.31, front axle x ≈ 2 m on a 6.5 m travel).
  const ms1 = await msUntilReanalysed(page, 'slider', '0.05');
  const at02 = await analysis(page);
  const ms2 = await msUntilReanalysed(page, 'slider', '0.31');
  const at05 = await analysis(page);
  expect(ms1, 'slider update time').toBeLessThan(200);
  expect(ms2, 'slider update time').toBeLessThan(200);
  expect(at02.vehiclePosition).toBeCloseTo(0.05, 9);
  expect(at05.vehiclePosition).toBeCloseTo(0.31, 9);
  const hanger = (a: typeof at02) => a.members.find((m) => m.id === 'M5')!;
  expect(hanger(at05).force).not.toBeCloseTo(hanger(at02).force, 3);
  expect(hanger(at05).colour).not.toBe(hanger(at02).colour);
  const load = (a: typeof at02) => a.fbd!.arrows.find((x) => x.kind === 'load')!;
  expect(load(at05).fy).not.toBeCloseTo(load(at02).fy, 3);

  const ms3 = await msUntilReanalysed(page, 'envelope');
  expect(ms3, 'load case switch time').toBeLessThan(200);
  const env = await analysis(page);
  expect(env.loadCase).toBe('envelope');
  await expect(byTestId(page, 'vehicle-position')).toBeHidden();
  // The worst case is at least as severe as any single position.
  for (const id of ['M1', 'M3', 'M5']) {
    const e = env.members.find((m) => m.id === id)!;
    for (const a of [at02, at05]) expect(e.utilisation).toBeGreaterThanOrEqual(a.members.find((m) => m.id === id)!.utilisation - 1e-9);
  }
});
