// M19a revision (slice 2), 2026-12-22: AC-M16-12: the "Sell pier" label is gone; each pier sold with Erase takes its own price off (AC-M19-03).
// M16b acceptance, the browser half of AC-M16-11 (taps by touch on Heavy river, iPad landscape 1024 x 768 at DPR 2) and the Sell
// label of AC-M16-12. Plays the BUNDLED (new) rivers, default camera. Fake clock (useTestBuild).
//
// Contract (tests/support/hook-m16.ts): getPierTapAreas(): { id, rects: {x,y,w,h}[] }[], the Build tool's tap areas at the current
// camera in CSS px; getDrawnStructure().piers[i].tagBox. The tag is a tap area too; where a neighbour's column crosses a tag the column
// wins and the tag's rectangle is reported cut back, so no point is in two slots' areas.
// Taps are real touches (Fingers). Heavy river at this zoom (25.75 px/m): P2, P3, P1, P4, P5 at x = 607.7, 659.2, 710.7, 762.2, 813.7;
// the build area's bottom at y = 539.0; P2 and P5's bed at y = 575.1 (36 px down), P3 and P4's at 613.7.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { boxesOverlap, drawnPiers, pierTapAreas, type PxBox } from '../../support/hook-m16';
import { nextFrame } from '../../support/help';
import { openAt } from '../../support/m13-browser';
import { Fingers, IPAD, IPAD_LANDSCAPE } from '../../support/touch';

const build = useTestBuild();
test.use(IPAD);

const bought = (page: Page) => page.evaluate(() => window.__bridgeTest!.getLevel().pierSlots.filter((s) => s.bought).map((s) => s.id));
const screen = (page: Page, p: { x: number; y: number }) => page.evaluate((q) => window.__bridgeTest!.worldToScreen(q), p);

/** Is the size x size square (corner at some whole pixel) inside the union of the rectangles, to half a pixel? */
function unionHasSquare(rects: PxBox[], size: number): boolean {
  const eps = 0.5;
  const inUnion = (x: number, y: number) => rects.some((r) => x >= r.x - eps && x <= r.x + r.w + eps && y >= r.y - eps && y <= r.y + r.h + eps);
  const xs = rects.flatMap((r) => [r.x, r.x + r.w - size]);
  const ys = rects.flatMap((r) => [r.y, r.y + r.h - size]);
  for (const x0 of xs)
    for (const y0 of ys) {
      let ok = true;
      for (let dx = 0; ok && dx <= size; dx += 2) for (let dy = 0; ok && dy <= size; dy += 2) if (!inUnion(x0 + dx, y0 + dy) || !inUnion(x0 + size, y0 + dy) || !inUnion(x0 + dx, y0 + size) || !inUnion(x0 + size, y0 + size)) ok = false;
      if (ok) return true;
    }
  return false;
}

test('AC-M16-11: Heavy river on the iPad: every slot’s tap areas hold a 44 x 44 px square, and no two slots’ areas overlap', async ({ page }) => {
  await openAt(page, build.url(), IPAD_LANDSCAPE, 'heavy-river');
  await nextFrame(page);
  const areas = await pierTapAreas(page);
  expect(areas.map((a) => a.id).sort(), 'fixture check: an area for each of the five slots').toEqual(['P1', 'P2', 'P3', 'P4', 'P5']);
  const buildBottom = (await screen(page, { x: 0, y: -4 })).y;
  for (const a of areas) {
    expect(a.rects.length, `${a.id} has rectangles`).toBeGreaterThan(0);
    expect(unionHasSquare(a.rects, 44), `${a.id}: a 44 x 44 px square fits in ${JSON.stringify(a.rects)}`).toBe(true);
    // Below the build area only (the column starts at its bottom): nothing reaches into it.
    for (const r of a.rects) expect(r.y, `${a.id}: starts at or below the build area's bottom (${buildBottom.toFixed(1)})`).toBeGreaterThanOrEqual(buildBottom - 0.5);
  }
  for (let i = 0; i < areas.length; i++)
    for (let j = i + 1; j < areas.length; j++)
      for (const r of areas[i].rects) for (const q of areas[j].rects) expect(boxesOverlap(r, q, 0.5), `${areas[i].id} and ${areas[j].id} overlap: ${JSON.stringify(r)} ${JSON.stringify(q)}`).toBe(false);
  // The columns themselves are 44 px wide with a gap of about 7.6 px between P2 and P3 (the cap of 0.45 x 2 m is 23 px; 22 px is under it).
  const p2 = areas.find((a) => a.id === 'P2')!;
  const p3 = areas.find((a) => a.id === 'P3')!;
  const right = Math.max(...p2.rects.map((r) => r.x + r.w));
  expect(right, 'fixture check: P2 reaches about 22 px right of its axis at least (the tag may reach further, cut back at P3’s column)').toBeGreaterThan(607.7 + 21);
  expect(Math.min(...p3.rects.map((r) => r.x)), 'P3’s area starts about 22 px left of its axis').toBeLessThanOrEqual(659.2 - 21.5);
});

test('AC-M16-11: Heavy river by touch: a tap 20 px left of P3’s axis, half way down its column, buys P3 (the column wins over P2’s tag); a tap on P2’s tag, 30 px left of its axis, buys P2; a tap between them 3 px under the build area buys nothing', async ({ page }) => {
  await openAt(page, build.url(), IPAD_LANDSCAPE, 'heavy-river');
  const fingers = await Fingers.on(page);
  const level = await page.evaluate(() => window.__bridgeTest!.getLevel());
  const slot = (id: string) => level.pierSlots.find((s) => s.id === id)!;
  const buildBottom = (await screen(page, { x: 0, y: -4 })).y;
  const p2 = await screen(page, { x: slot('P2').x, y: 0 });
  const p3 = await screen(page, { x: slot('P3').x, y: 0 });
  const p3bed = (await screen(page, { x: slot('P3').x, y: slot('P3').bottomY })).y;
  await nextFrame(page);
  const piers = await drawnPiers(page);
  const tag2 = piers.find((p) => p.id === 'P2')!.tagBox!;
  expect(await bought(page), 'fixture check: nothing bought').toEqual([]);

  // 1. 20 px left of P3, half way between the build area's bottom and P3's bed. It is also on P2's tag: the column wins.
  const a = { x: p3.x - 20, y: (buildBottom + p3bed) / 2 };
  expect(a.x >= tag2.x && a.x <= tag2.x + tag2.w && a.y >= tag2.y && a.y <= tag2.y + tag2.h, `fixture check: that point is on P2's tag ${JSON.stringify(tag2)}`).toBe(true);
  await fingers.tap(a);
  await expect.poll(() => bought(page), 'P3 only').toEqual(['P3']);
  await byTestId(page, 'undo').tap();
  await expect.poll(() => bought(page), 'undone').toEqual([]);

  // 2. On P2's tag, 30 px left of P2's axis, at the middle of the tag's height.
  const b = { x: p2.x - 30, y: tag2.y + tag2.h / 2 };
  expect(b.x >= tag2.x && b.x <= tag2.x + tag2.w, 'fixture check: the tag reaches 30 px left of P2’s axis').toBe(true);
  await fingers.tap(b);
  await expect.poll(() => bought(page), 'P2 only').toEqual(['P2']);
  await byTestId(page, 'undo').tap();
  await expect.poll(() => bought(page)).toEqual([]);

  // 3. Half way between P2 and P3, 3 px below the build area's bottom: no area there.
  await fingers.tap({ x: (p2.x + p3.x) / 2, y: buildBottom + 3 });
  await page.waitForTimeout(150);
  expect(await bought(page), 'nothing bought').toEqual([]);
  expect(await page.evaluate(() => window.__bridgeTest!.getCost()), 'the cost is the empty design’s').toBe(0);
});

test('AC-M16-11: with the Build tool a tap inside a slot’s column in the build area starts a member, and buys nothing (Heavy river, touch, at P2’s column and a grid point)', async ({ page }) => {
  await openAt(page, build.url(), IPAD_LANDSCAPE, 'heavy-river');
  const fingers = await Fingers.on(page);
  const at = await screen(page, { x: 6, y: -2 });
  await fingers.tap(at);
  await expect.poll(async () => (await page.evaluate(() => window.__bridgeTest!.getEditor())).placing, 'a member is started at (6, -2)').toEqual({ from: { x: 6, y: -2 } });
  expect(await bought(page), 'no pier bought').toEqual([]);
});

test('AC-M16-12: each pier sells for its own price: erasing P1 takes $3,400 off, P2 $2,150 (River crossing, several bought)', async ({ page }) => { // M19a revision
  await openAt(page, build.url(), IPAD_LANDSCAPE, 'river-crossing');
  const fingers = await Fingers.on(page);
  const level = await page.evaluate(() => window.__bridgeTest!.getLevel());
  const buildBottom = (await screen(page, { x: 0, y: -4 })).y;
  // Buy P2, P1 and P3 by tapping each one's column below the build area (all three: no limit but the budget).
  for (const id of ['P2', 'P1', 'P3']) {
    const s = level.pierSlots.find((q) => q.id === id)!;
    const top = await screen(page, { x: s.x, y: 0 });
    const bed = (await screen(page, { x: s.x, y: s.bottomY })).y;
    await fingers.tap({ x: top.x, y: (buildBottom + bed) / 2 });
    await expect.poll(() => bought(page), `${id} bought`).toContain(id);
  }
  expect((await bought(page)).sort(), 'three piers').toEqual(['P1', 'P2', 'P3']);
  expect(await page.evaluate(() => window.__bridgeTest!.getCost()), 'allowed over budget: 3,400 + 2,150 + 2,150').toBe(7700);
  await byTestId(page, 'tool-erase').tap(); // M19a revision: there is no Sell button; Erase sells the pier you tap
  for (const [id, price] of [['P1', 3400], ['P2', 2150]] as const) { // M19a revision
    const s = level.pierSlots.find((q) => q.id === id)!;
    const top = await screen(page, { x: s.x, y: 0 });
    const bed = (await screen(page, { x: s.x, y: s.bottomY })).y;
    const before = await page.evaluate(() => window.__bridgeTest!.getCost()); // M19a revision
    await fingers.tap({ x: top.x, y: (buildBottom + bed) / 2 });
    await expect.poll(() => bought(page), `${id} sold`).not.toContain(id); // M19a revision
    expect(await page.evaluate(() => window.__bridgeTest!.getCost()), `${id}: its own price comes off`).toBe(before - price); // M19a revision
  }
});
