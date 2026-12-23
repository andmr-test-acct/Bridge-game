// M14e1 acceptance, which screens dim the page (AC-M14-32). docs/acceptance/M14-visual-polish.md, "M14e1".
//
// Contract: while `hint-confirm` or `clear-confirm` is open, its backdrop (`hint-confirm-backdrop`, `clear-confirm-backdrop`) covers the
// whole viewport, the top bar included, in rgba(30, 27, 46, 0.35), and the element at the top bar's centre is that backdrop (or inside it).
// The result panel has no dim: a scene pixel away from the panel is the colour it has in Build (within 2 per channel).
// The menu and level select keep their pale wash (`.screen`, rgba(243, 245, 249, 0.82) today).
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { layout } from '../../support/hook-m13';
import { bundledLevelJson } from '../../support/level-by-id';
import { runTest, useDesign } from '../../support/loop';
import { openAt } from '../../support/m13-browser';
import { V_IPAD, V_LAPTOP, factsOf, walkAll, type StateName, type Viewport } from '../../support/m14e-states';

const build = useTestBuild();
const DIM = 'rgba(30, 27, 46, 0.35)';

/** The colour of one pixel of what is on screen (DOM over canvas), from a 1 x 1 screenshot. */
async function pixel(page: Page, x: number, y: number): Promise<number[]> {
  const png = await page.screenshot({ clip: { x: Math.floor(x), y: Math.floor(y), width: 1, height: 1 } });
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = 1;
    c.height = 1;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    return Array.from(ctx.getImageData(0, 0, 1, 1).data).slice(0, 3);
  }, png.toString('base64'));
}

for (const vp of [V_LAPTOP, V_IPAD] as Viewport[]) {
  test.describe(vp.name, () => {
    test.use({ hasTouch: vp.touch });

    test(`AC-M14-32: ${vp.name}: each dialog's backdrop covers the whole viewport, the top bar too, in ink at 35%`, async ({ page }) => {
      test.setTimeout(60_000);
      const seen: string[] = [];
      await walkAll(page, build.url(), vp.size, async (state: StateName) => {
        const id = state === 'clear-dialog' ? 'clear-confirm-backdrop' : 'hint-confirm-backdrop';
        const [bd] = await factsOf(page, `[data-testid="${id}"]`);
        expect(bd, `${state}: the backdrop is shown`).toBeTruthy();
        seen.push(state);
        expect([bd.rect.x, bd.rect.y, bd.rect.width, bd.rect.height].map((v) => Math.round(v)), `${state}: covers the viewport`).toEqual([0, 0, vp.size.width, vp.size.height]);
        expect(bd.style.background, `${state}: the dim`).toBe(DIM);
        const atBar = await page.evaluate((tid) => {
          const bar = document.querySelector('#ui .top-bar')!.getBoundingClientRect();
          const el = document.elementFromPoint(bar.x + bar.width / 2, bar.y + bar.height / 2);
          return !!el?.closest(`[data-testid="${tid}"]`);
        }, id);
        expect(atBar, `${state}: the element at the top bar's centre is the backdrop`).toBe(true);
      }, ['clear-dialog', 'hint-dialog']);
      expect(seen.sort(), 'both dialogs were checked').toEqual(['clear-dialog', 'hint-dialog']);
    });

    test(`AC-M14-32: ${vp.name}: the level select keeps its pale wash, not the ink dim`, async ({ page }) => {
      const seen: string[] = [];
      await walkAll(page, build.url(), vp.size, async (state: StateName) => {
        const [screen] = await factsOf(page, '#ui .screen:not([hidden])');
        expect(screen, `${state}: a screen is shown`).toBeTruthy();
        seen.push(state);
        // As today (decision E13: only the two dialogs take the ink dim). Revised only if the wash itself is restyled.
        expect(screen.style.background, `${state}: the wash`).toBe('rgba(243, 245, 249, 0.82)');
      }, ['level-select']); // M20c1 revision: the menu has scenery instead (AC-M20-04)
      expect(seen, 'the screen was checked').toEqual(['level-select']);
    });
  });
}

test('AC-M14-32: the result panel does not dim the scene, and has no ink backdrop', async ({ page }) => {
  test.setTimeout(60_000);
  await openAt(page, build.url(), V_LAPTOP.size, 'first-crossing');
  await useDesign(page, bundledLevelJson('first-crossing').reference);
  const free = (await layout(page)).freeRect;
  const points = [0.12, 0.3, 0.5, 0.7, 0.88].flatMap((fx) => [0.18, 0.62, 0.9].map((fy) => ({ x: free.x + free.width * fx, y: free.y + free.height * fy })));
  const before: number[][] = [];
  for (const p of points) before.push(await pixel(page, p.x, p.y));
  await runTest(page);
  await expect(byTestId(page, 'result-panel')).toBeVisible();
  const [panel] = await factsOf(page, '[data-testid="result-panel"]');
  const [backdrop] = await factsOf(page, '[data-testid="result-backdrop"]');
  if (backdrop) expect(parseFloat(backdrop.style.background.match(/,\s*([\d.]+)\)$/)?.[1] ?? '0'), 'no tint on the result backdrop').toBe(0);
  expect(panel.style.background, 'fixture check: the restyled panel is on screen').toBe('rgb(255, 255, 255)');
  expect(panel.style.borderTop, 'fixture check: restyled (M14e1)').toBe('2px solid rgb(30, 27, 46)');
  let same = 0;
  for (let i = 0; i < points.length; i++) {
    const now = await pixel(page, points[i].x, points[i].y);
    if (now.every((v, k) => Math.abs(v - before[i][k]) <= 2)) same++;
  }
  // Clouds and the vehicle move between the two frames, so a few points may differ; a 35% dim would change every one.
  expect(same, `scene pixels unchanged under the result panel's screen (of ${points.length})`).toBeGreaterThanOrEqual(10);
});
