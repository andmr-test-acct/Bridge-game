// M19a revision (slice 2), 2026-12-22: AC-M18-53: a pier is sold with Erase in place of the "Sell pier" button (AC-M19-03).
// M18b3 acceptance: choosing piers on the Stone viaduct by touch (AC-M18-53, revising AC-M18-20). iPad landscape (1024 x 768, DPR 2), the
// shipped second pack, from a save with stars on 8 main levels and on the Stone arch (tests/fixtures/progress/m18-stars-1-to-8-and-stone-arch.json). Fake clock.
//
// Contract (docs/acceptance/M18-real-bridges.md, AC-M18-53; hook-m16's getDrawnStructure().piers[i].tagBox and getPierTapAreas()):
//   All four slots (P1 8, P2 16, P3 6, P4 18) show a tag containing "$1,700"; every tag's box is inside the screen (none cut off) and no two tags
//   overlap; each slot's tap areas (union of rects) hold a 44 x 44 px square (M16's rule), even where two slots are 2 m apart and their tags stack in
//   two rows. The opening zoom keeps the 0.25 m snap points 6 to 11 px apart. Buying P3 and P4 by tap and loading the known 6 m + 18 m design ($9,802, every member within its length limit)
//   (tests/fixtures/m18/known-designs-stone-viaduct-b3.json), the car crosses and the panel says "Passed!".
import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { byTestId, level, useTestBuild } from '../../support/game';
import { nextFrame } from '../../support/help';
import { drawnPiers, pierTapAreas } from '../../support/hook-m16';
import { openApp, runTest, screen, useDesign } from '../../support/loop';
import { REPO_ROOT } from '../../support/repo';
import { Fingers, IPAD, IPAD_LANDSCAPE } from '../../support/touch';
import { worldLevelIds } from '../../support/world-ids'; // M18c revision
import { useWorldStarsOn } from './support/m18c'; // M18c revision

const build = useTestBuild();
test.use(IPAD);

const IDS = ['P1', 'P2', 'P3', 'P4'];
const known9410 = (): unknown => (JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/m18/known-designs-stone-viaduct-b3.json'), 'utf8')) as { designs: { cost: number; design: { piers?: string[] } }[] }).designs.find((d) => (d.design.piers ?? []).join() === 'P3,P4')!.design;

async function openViaduct(page: Page) {
  await page.setViewportSize(IPAD_LANDSCAPE);
  await useWorldStarsOn(page, worldLevelIds().slice(0, worldLevelIds().indexOf('stone-viaduct'))); // M18c revision
  await openApp(page, build.url());
  await byTestId(page, 'menu-play').tap();
  await expect(byTestId(page, 'level-select')).toBeVisible();
  const tile = page.locator('[data-testid="level-pack"][data-pack="world"] [data-testid="level-tile"][data-level-id="stone-viaduct"]');
  await expect(tile, 'the second pack has a Stone viaduct tile').toHaveCount(1);
  await tile.scrollIntoViewIfNeeded();
  await tile.tap();
  await expect.poll(() => screen(page)).toBe('build');
  await nextFrame(page);
}
/** Is the size x size square inside the union of the rectangles, to half a pixel? (As M16's pier-taps.spec.ts and M18b1's viaduct test.) */
function unionHasSquare(rects: { x: number; y: number; w: number; h: number }[], size: number): boolean {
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
const bought = (page: Page) => page.evaluate(() => window.__bridgeTest!.getLevel().pierSlots.filter((s) => s.bought).map((s) => s.id));
const scr = (page: Page, p: { x: number; y: number }) => page.evaluate((q) => window.__bridgeTest!.worldToScreen(q), p);

test('AC-M18-53: all four slots show $1,700 tags that are not cut off and do not overlap, and each slot’s tap area holds a 44 x 44 px square', async ({ page }) => {
  await openViaduct(page);
  const piers = await drawnPiers(page);
  expect(piers.map((p) => p.id).sort(), 'fixture check: four slots').toEqual(IDS);
  const vp = IPAD_LANDSCAPE;
  for (const p of piers) {
    expect(p.tag ?? '', `${p.id}'s tag shows its price`).toContain('$1,700');
    const t = p.tagBox;
    expect(t, `${p.id} has a tag box`).not.toBeNull();
    expect(t!.x, `${p.id}'s tag isn't cut off (left)`).toBeGreaterThanOrEqual(0);
    expect(t!.y, `${p.id}'s tag isn't cut off (top)`).toBeGreaterThanOrEqual(0);
    expect(t!.x + t!.w, `${p.id}'s tag isn't cut off (right)`).toBeLessThanOrEqual(vp.width);
    expect(t!.y + t!.h, `${p.id}'s tag isn't cut off (bottom)`).toBeLessThanOrEqual(vp.height);
  }
  for (let i = 0; i < piers.length; i++)
    for (let j = i + 1; j < piers.length; j++) {
      const a = piers[i].tagBox!;
      const b = piers[j].tagBox!;
      const overlap = a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
      expect(overlap, `the tags of ${piers[i].id} and ${piers[j].id} don't overlap`).toBe(false);
    }
  const areas = await pierTapAreas(page);
  expect(areas.map((a) => a.id).sort()).toEqual(IDS);
  for (const id of IDS) {
    const rects = areas.find((a) => a.id === id)!.rects;
    expect(unionHasSquare(rects, 44), `${id}: a 44 x 44 px square fits in its tap areas ${JSON.stringify(rects)} (M16's rule)`).toBe(true);
  }
});

test('AC-M18-53: each slot is bought by a tap on its tap area and sold again, including the slots 2 m apart', async ({ page }) => {
  await openViaduct(page);
  const fingers = await Fingers.on(page);
  const areas = await pierTapAreas(page);
  for (const id of IDS) {
    // The middle of the first tap rectangle that holds a 44 px square's worth of height.
    const rects = areas.find((a) => a.id === id)!.rects.filter((r) => r.w >= 20 && r.h >= 20);
    expect(rects.length, `${id} has a tap area to press`).toBeGreaterThan(0);
    const r = rects[0];
    const at = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
    expect(await bought(page)).not.toContain(id);
    await fingers.tap(at);
    await expect.poll(() => bought(page), `${id} bought by tap`).toContain(id);
    const before = await page.evaluate(() => window.__bridgeTest!.getCost()); // M19a revision
    await byTestId(page, 'tool-erase').tap(); // M19a revision: Erase sells the pier you tap
    await fingers.tap(at);
    await expect.poll(() => bought(page), `${id} sold`).not.toContain(id);
    expect(await page.evaluate(() => window.__bridgeTest!.getCost()), `${id}: $1,700 comes off`).toBe(before - 1700); // M19a revision
    await byTestId(page, 'tool-build').tap();
  }
  expect(await page.evaluate(() => window.__bridgeTest!.getCost()), 'bought and sold again: nothing owed').toBe(0);
});

test('AC-M18-53: buying P3 and P4 and loading the 6 m + 18 m known design ($9,802), the car crosses and the panel says "Passed!"; the opening zoom keeps the snap points 6 to 11 px apart', async ({ page }) => {
  await openViaduct(page);
  const area = (await level(page)).buildArea;
  const [tl, br] = [await scr(page, { x: area.minX, y: area.maxY }), await scr(page, { x: area.maxX, y: area.minY })];
  const px = (0.25 * (br.x - tl.x)) / (area.maxX - area.minX);
  expect(px, 'the 0.25 m snap points are 6 to 11 px apart at the opening zoom (probed 6.2 px)').toBeGreaterThanOrEqual(6);
  expect(px).toBeLessThanOrEqual(11);
  const fingers = await Fingers.on(page);
  const areas = await pierTapAreas(page);
  for (const id of ['P3', 'P4']) {
    const r = areas.find((a) => a.id === id)!.rects.filter((q) => q.w >= 20 && q.h >= 20)[0];
    await fingers.tap({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
  }
  await expect.poll(() => bought(page), 'P3 and P4 bought by tap').toEqual(['P3', 'P4']);
  await useDesign(page, known9410());
  expect(await bought(page), 'the design buys the same two').toEqual(['P3', 'P4']);
  expect(await page.evaluate(() => window.__bridgeTest!.getCost()), 'the 6 m + 18 m known design ($9,802)').toBe(9802); // M18b3 revision (2026-12-22: was 9410, an over-length design; the user agreed)
  const r = await runTest(page);
  expect(r.passed).toBe(true);
  await expect(byTestId(page, 'result-status')).toHaveText('Passed!');
});
