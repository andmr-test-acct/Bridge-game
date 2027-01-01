// M37: the result with its two buttons fits (AC-M37-04), at 1024 × 768 and 1180 × 820 by touch and 1280 × 720 and 1366 × 768 by mouse,
// on every Build level. Each level is tested once and measured at both sizes of its kind, and again at the second size where it buys a
// pier. Contract: support.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { loadSolution } from '../../support/help';
import { startLevelById } from '../../support/level-by-id';
import { MAIN_IDS, WORLD_IDS } from '../../support/hook-m20';
import { drawnPiers } from '../../support/hook-m16';
import { result, runTest, useDesign } from '../../support/loop';
import { keepBuilding } from '../../support/whats-new';
import { expectTouchable } from '../../support/touch';
import { reload } from '../s01/ui';
import { own, rawLevel, reference } from './fixtures';
import { openSeeded, panel, toCreate, toSurvive } from './support';

const build = useTestBuild();
const ALL = Object.fromEntries([...MAIN_IDS, ...WORLD_IDS].map((id) => [id, own(reference(id))]));
const KINDS = [
  { by: 'touch', touch: true, sizes: [{ width: 1024, height: 768 }, { width: 1180, height: 820 }] },
  { by: 'mouse', touch: false, sizes: [{ width: 1366, height: 768 }, { width: 1280, height: 720 }] },
];
async function faults(page: Page, touch: boolean, piers: boolean): Promise<string[]> {
  const out: string[] = [];
  const { width, height } = page.viewportSize()!;
  const [x, y] = await panel(page).evaluate((e) => [e.scrollWidth - e.clientWidth, e.scrollHeight - e.clientHeight]);
  if (x > 0 || y > 0) out.push(`scrolls ${x} sideways, ${y} down`);
  const box = (await panel(page).boundingBox())!;
  if (box.x < -0.5 || box.x + box.width > width + 0.5 || box.y + box.height > height + 0.5) out.push('off the screen');
  if (box.width > (touch ? width : 680) + 0.5) out.push(`${box.width} px wide`);
  for (const pier of piers ? (await drawnPiers(page)).filter((p) => p.state === 'bought') : []) {
    const covered = Math.min(box.x + box.width - pier.box.x, pier.box.y + pier.box.h - box.y);
    if (covered > 1) out.push(`${pier.id}: ${covered} px covered`);
  }
  return out;
}

/**
 * As support.ts's passLevel, but run in quarter-second jumps (the most the game takes in one animation frame), so that 40 levels are
 * drawn a few times each rather than at every frame. The run and its result are the same.
 */
async function quickPass(page: Page, id: string) {
  await startLevelById(page, id);
  await useDesign(page, reference(id));
  await byTestId(page, 'test-start').click();
  for (let i = 0; i < 400 && !(await panel(page).isVisible()); i++) await page.clock.fastForward(250);
  await expect(panel(page)).toBeVisible();
  await keepBuilding(page);
  return (await result(page))!;
}

/**
 * The result on show, at each of these sizes. The piers are checked only at the size the level was tested at: a window resized under a
 * result may not frame the bridge as a fresh test does.
 */
async function measure(page: Page, kind: (typeof KINDS)[number], sizes: readonly { width: number; height: number }[], what: string) {
  const tested = page.viewportSize()!;
  for (const size of sizes) {
    await page.setViewportSize(size);
    const at = `${what} ${size.width}x${size.height}`;
    await expect(toCreate(page), at).toBeVisible();
    await expect(toSurvive(page), at).toBeVisible();
    const piers = size.width === tested.width && size.height === tested.height;
    await expect.poll(() => faults(page, kind.touch, piers), { message: at }).toEqual([]);
    if (kind.touch) await expectTouchable(page, panel(page).locator('button:visible'));
  }
}

for (const kind of KINDS)
  test.describe(`by ${kind.by}`, () => {
    test.use({ viewport: kind.sizes[0], hasTouch: kind.touch, deviceScaleFactor: 1 });
    for (const [pack, ids] of [['First bridges', MAIN_IDS], ['Bridges of the world', WORLD_IDS]] as const)
      test(`AC-M37-04: ${kind.by}: every level of ${pack} fits with the two buttons`, async ({ page }) => {
        test.setTimeout(120_000);
        await openSeeded(page, build.url(), ALL);
        let piers = 0;
        for (const id of ids) {
          expect((await quickPass(page, id)).passed, `fixture check: ${id}`).toBe(true);
          await measure(page, kind, kind.sizes, rawLevel(id).name);
          await byTestId(page, 'result-levels').click();
          // With a pier to keep clear, it's tested again at the other size.
          if (reference(id).piers?.length) {
            piers++;
            await page.setViewportSize(kind.sizes[1]);
            await reload(page); // the same level, opened again, would keep the first size's view
            await byTestId(page, 'menu-play').click();
            await quickPass(page, id);
            await measure(page, kind, [kind.sizes[1]], rawLevel(id).name);
            await byTestId(page, 'result-levels').click();
          }
          await page.setViewportSize(kind.sizes[0]);
        }
        if (pack === 'First bridges') expect(piers, 'fixture check: River crossing’s pier is bought').toBeGreaterThan(0);
      });

    test(`AC-M37-04: ${kind.by}: Cable-stayed with the note about help scrolls no more than before (today: not at all)`, async ({ page }) => {
      const ID = 'cable-stayed';
      await openSeeded(page, build.url(), ALL);
      await startLevelById(page, ID);
      // Seeing the solution makes the visit's passes helped; your own bridge keeps the two buttons.
      await loadSolution(page);
      await useDesign(page, reference(ID));
      expect(await runTest(page), 'fixture check').toMatchObject({ passed: true, assisted: true });
      await expect(byTestId(page, 'result-assisted')).toBeVisible();
      await measure(page, kind, kind.sizes, 'Cable-stayed with help');
    });
  });
