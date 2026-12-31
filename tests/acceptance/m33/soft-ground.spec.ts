// M33 [Browser]: soft ground's labels (AC-M33-05): the words, wholly on screen at the three sizes, moved sideways only as far as
// needed from where they are today (their left edge 60 px left of the support, their top 20 px under it), never over the support.
// Contract: support/words.ts ("anchor-label-<id>", unchanged).
import { expect, test, type Page } from '@playwright/test';
import { analysis, byTestId, useTestBuild } from '../../support/game';
import { drawnStructure } from '../../support/hook-m14';
import { contextOf, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, meet, type View } from '../m20/support/toolbar';
import { openForces, show } from '../m23/support/forces-page';
import { LONG_LABELS } from './support/bridges';
import { softLabel } from './support/words';

const build = useTestBuild();
/** How close to the screen's edge a moved label stops, at most (px). */
const EDGE = 12;

async function check(page: Page, view: View, when: string) {
  // A support off the screen (after panning) is left alone: the criteria don't say what its label does.
  const { reactions } = await analysis(page);
  const soft = reactions.filter((r) => r.capacity !== null);
  expect(soft.length, 'fixture check').toBeGreaterThanOrEqual(2);
  const places = await page.evaluate(() => {
    const hook = window.__bridgeTest!;
    return Object.fromEntries(hook.getLevel().anchors.map((a) => [a.id, hook.worldToScreen(a)]));
  });
  const drawn = (await drawnStructure(page)).anchors;
  for (const r of soft) {
    const label = byTestId(page, `anchor-label-${r.id}`);
    const at = places[r.id];
    if (at.x < 0 || at.x > view.size.width) continue;
    await expect(label, `${when}: ${r.id}`).toHaveText(softLabel(Math.hypot(r.fx, r.fy), r.capacity!));
    const box = (await label.boundingBox())!;
    const what = `${when}: ${r.id} at ${Math.round(at.x)}, label ${Math.round(box.x)} to ${Math.round(box.x + box.width)}`;
    expect(box.x, `${what}: on screen`).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width, `${what}: on screen`).toBeLessThanOrEqual(view.size.width);
    expect(box.y + box.height, `${what}: on screen`).toBeLessThanOrEqual(view.size.height);
    expect(Math.abs(box.y - (at.y + 20)), `${what}: moved sideways only`).toBeLessThanOrEqual(2);
    const usual = at.x - 60;
    if (usual >= EDGE && usual + box.width <= view.size.width - EDGE) expect(Math.abs(box.x - usual), `${what}: where it was`).toBeLessThanOrEqual(2);
    else if (usual < 0) expect(box.x, `${what}: no further than needed`).toBeLessThanOrEqual(EDGE);
    else if (usual + box.width > view.size.width) expect(box.x + box.width, `${what}: no further than needed`).toBeGreaterThanOrEqual(view.size.width - EDGE);
    const a = drawn.find((d) => d.id === r.id)!;
    const support = { x: a.at.x - a.size / 2, y: a.at.y, width: a.size, height: a.size };
    expect(meet(box, support), `${what}: clear of its support`).toBe(false);
  }
}

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW])
  test.describe(view.name, () => {
    test.use({ ...contextOf(view), deviceScaleFactor: 1 });

    for (const level of Object.keys(LONG_LABELS))
      test(`AC-M33-05: ${view.name}, ${level}: the label over 100% reads in words and is wholly on screen, in all three views, also with a support near an edge`, async ({ page }) => {
        await openForces(page, build.url(), view, level, LONG_LABELS[level]());
        const outer = (await analysis(page)).reactions.filter((r) => r.id === 'A1' || r.id === 'A2');
        for (const r of outer) expect(r.utilisation!, `fixture check: ${r.id} over 100%`).toBeGreaterThan(1);
        await check(page, view, 'hard');
        for (const which of ['pull', 'all'] as const) {
          await show(page, view, which);
          await check(page, view, which);
        }
        // Pan (same zoom) until each end of the gap is 20 px from the screen's edge.
        for (const [id, x] of [['A1', 20], ['A2', view.size.width - 20]] as const) {
          await page.evaluate(
            ({ id, x }) => {
              const hook = window.__bridgeTest!;
              const a = hook.getLevel().anchors.find((q) => q.id === id)!;
              const { center, zoom } = hook.getCamera();
              hook.setCamera({ center: { x: center.x + (hook.worldToScreen(a).x - x) / zoom, y: center.y }, zoom });
            },
            { id, x },
          );
          await page.clock.runFor(100);
          const now = await page.evaluate((id) => window.__bridgeTest!.worldToScreen(window.__bridgeTest!.getLevel().anchors.find((q) => q.id === id)!).x, id);
          expect(Math.abs(now - x), `fixture check: ${id} at the edge`).toBeLessThan(5);
          await check(page, view, `${id} near the edge`);
        }
      });
  });
