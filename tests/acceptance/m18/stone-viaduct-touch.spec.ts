// M19a revision (slice 2), 2026-12-22: a pier is sold with Erase in place of the "Sell pier" button (AC-M19-03).
// M18b3 copy of tests/acceptance/m18/stone-viaduct-touch.spec.ts: AC-M18-20 as revised for four pier slots (P1 8, P2 16, P3 6, P4 18): all four show $1,700 and are bought and sold by tap, each with a 44 x 44 px tap area. Everything else is identical. Changed lines end `// M18b3 revision`.
// M18b1 acceptance: the Stone viaduct by touch (AC-M18-20). iPad landscape (1024 x 768, DPR 2), the shipped second pack, from a save
// with stars on 8 main levels and on the Stone arch (tests/fixtures/progress/m18-stars-1-to-8-and-stone-arch.json). Fake clock.
//
// Contract (docs/acceptance/M18-real-bridges.md, AC-M18-20, revised 2026-12-19 for the 24 m level; Conventions (M18a1) for the DOM):
//   Level select: section data-pack="world" holds the tile data-level-id="stone-viaduct", open, numbered 3 (M18c revision; it was 2).
//   Build: "level-title" reads "Bridges of the world 3 · Stone viaduct"; the material buttons are exactly material-road and material-masonry in
//   one row, each at least 44 x 44 px; both pier slots show their price in the tag (getDrawnStructure().piers[i].tag contains
//   "$1,700"); getPierTapAreas() gives each slot's tap areas (M16): a tap buys a slot, a tap on the bought pier sells it (Build tool).
//   Hint 4's Load into editor gives the reference (72 members, piers P1 and P2 bought); Test passes it: "result-status" "Passed!".
//   Framing: the whole 24 m (build area x -1 to 25) opens in view at 1024 x 768, as large as The canyon's (also 24 m, build area x -1
//   to 25, probed at 22.58 px/m; the canyon is height-limited, so equal framing can't be asserted: see the report); the 0.25 m snap points are about 8 px apart
//   at the opening zoom (the criterion's estimate, "check in play-test": asserted between 6 and 11 px).
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, level, useTestBuild } from '../../support/game';
import { loadSolution, nextFrame } from '../../support/help';
import { installClock } from '../../support/clock';
import { drawnPiers, pierTapAreas } from '../../support/hook-m16';
import { openAt } from '../../support/m13-browser';
import { openApp, runTest, screen } from '../../support/loop';
import { WORLD_TITLE } from '../../support/m18-packs';
import { Fingers, IPAD, IPAD_LANDSCAPE } from '../../support/touch';
import { worldLevelIds } from '../../support/world-ids'; // M18c revision
import { useWorldStarsOn } from './support/m18c'; // M18c revision

const build = useTestBuild();
test.use(IPAD);

async function openViaduct(page: Page) {
  await page.setViewportSize(IPAD_LANDSCAPE);
  await useWorldStarsOn(page, worldLevelIds().slice(0, worldLevelIds().indexOf('stone-viaduct'))); // M18c revision
  await openApp(page, build.url());
  await byTestId(page, 'menu-play').tap();
  await expect(byTestId(page, 'level-select')).toBeVisible();
  const tile = page.locator('[data-testid="level-pack"][data-pack="world"] [data-testid="level-tile"][data-level-id="stone-viaduct"]');
  await expect(tile, 'the second pack has a Stone viaduct tile').toHaveCount(1);
  await tile.scrollIntoViewIfNeeded();
  return tile;
}
/** Is the size x size square (corner at some whole pixel) inside the union of the rectangles, to half a pixel? (As M16's pier-taps.spec.ts.) */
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
const scr = (page: Page, p: { x: number; y: number }) => page.evaluate((q) => window.__bridgeTest!.worldToScreen(q), p);
const bought = (page: Page) => page.evaluate(() => window.__bridgeTest!.getLevel().pierSlots.filter((s) => s.bought).map((s) => s.id));

test('AC-M18-20: with the two levels before it passed the Stone viaduct is open (level 3); its toolbar is Road and Stone only, in one row; all four piers show $1,700 and are bought and sold by tap (M18b3)', async ({ page }) => {
  const tile = await openViaduct(page);
  await expect(tile).toHaveAttribute('data-locked', 'false');
  await expect(tile.locator('.level-number')).toHaveText('3'); // M18c revision
  await expect(tile.locator('.level-name')).toHaveText('Stone viaduct');
  const tb = (await tile.boundingBox())!;
  expect(Math.min(tb.width, tb.height)).toBeGreaterThanOrEqual(44);
  await tile.tap();
  await expect.poll(() => screen(page)).toBe('build');
  await expect(byTestId(page, 'level-title')).toHaveText('Bridges of the world 3 · Stone viaduct'); // M20a and M18c revisions
  await expect(byTestId(page, 'level-pack-label')).toContainText(WORLD_TITLE);
  const buttons = page.locator('[data-testid^="material-"]:visible');
  expect(await buttons.evaluateAll((bs) => bs.map((b) => b.getAttribute('data-testid')))).toEqual(['material-road', 'material-masonry']);
  const boxes = await buttons.evaluateAll((bs) => bs.map((b) => { const r = b.getBoundingClientRect(); return { w: r.width, h: r.height, top: r.top }; }));
  for (const b of boxes) {
    expect(b.w).toBeGreaterThanOrEqual(44);
    expect(b.h).toBeGreaterThanOrEqual(44);
  }
  expect(Math.max(...boxes.map((b) => b.top)) - Math.min(...boxes.map((b) => b.top)), 'one row: the buttons share a top').toBeLessThanOrEqual(2);
  await nextFrame(page);
  const piers = await drawnPiers(page);
  expect(piers.map((p) => p.id).sort()).toEqual(['P1', 'P2', 'P3', 'P4']); // M18b3 revision
  for (const p of piers) expect(p.tag ?? '', `${p.id}'s tag shows its price`).toContain('$1,700');
  const areas = await pierTapAreas(page);
  const fingers = await Fingers.on(page);
  for (const id of ['P1', 'P2', 'P3', 'P4']) { // M18b3 revision
    const rects = areas.find((a) => a.id === id)!.rects;
    expect(unionHasSquare(rects, 44), `${id}: a 44 x 44 px square fits in its tap areas ${JSON.stringify(rects)} (M16's rule)`).toBe(true);
    // Where M16's own test taps: in the slot's column, half way between the build area's bottom and the riverbed.
    const slot = (await level(page)).pierSlots.find((q) => q.id === id)!;
    const top = await scr(page, { x: slot.x, y: 0 });
    const bed = (await scr(page, { x: slot.x, y: slot.bottomY })).y;
    const buildBottom = (await scr(page, { x: 0, y: -4 })).y;
    const at = { x: top.x, y: (buildBottom + bed) / 2 };
    expect(await bought(page)).not.toContain(id);
    await fingers.tap(at);
    await expect.poll(() => bought(page), `${id} bought by tap`).toContain(id);
    // Sell it with the Erase tool: one tap on the pier (AC-M19-01). // M19a revision
    const before = await page.evaluate(() => window.__bridgeTest!.getCost()); // M19a revision
    const erase = (await byTestId(page, 'tool-erase').boundingBox())!; // M19a revision
    expect(Math.min(erase.width, erase.height), 'Erase is touchable').toBeGreaterThanOrEqual(44); // M19a revision
    await byTestId(page, 'tool-erase').tap(); // M19a revision
    await fingers.tap(at);
    await expect.poll(() => bought(page), `${id} sold`).not.toContain(id);
    expect(await page.evaluate(() => window.__bridgeTest!.getCost()), `${id}: $1,700 comes off`).toBe(before - 1700); // M19a revision
    await byTestId(page, 'tool-build').tap();
  }
  expect(await page.evaluate(() => window.__bridgeTest!.getCost()), 'bought and sold again: nothing owed').toBe(0);
});

test('AC-M18-20: hint 4’s Load into editor gives the reference with piers P1 and P2 bought (72 members); testing it, the car crosses and the panel shows "Passed!"', async ({ page }) => {
  await (await openViaduct(page)).tap();
  await expect.poll(() => screen(page)).toBe('build');
  await loadSolution(page, 'tap');
  const d = await design(page);
  expect(d.members.length, 'the reference: 72 members').toBe(72);
  expect(d.members.filter((m) => m.material === 'masonry').length).toBe(54);
  expect(await bought(page), 'with both piers bought').toEqual(['P1', 'P2']);
  const r = await runTest(page);
  expect(r.passed).toBe(true);
  await expect(byTestId(page, 'result-status')).toHaveText('Passed!');
});

test('AC-M18-20: the whole 24 m opens in view, at least as large as The canyon’s framing, and the 0.25 m snap points are about 8 px apart', async ({ page }) => {
  await (await openViaduct(page)).tap();
  await expect.poll(() => screen(page)).toBe('build');
  await nextFrame(page);
  const area = (await level(page)).buildArea;
  expect([area.minX, area.maxX], 'fixture check: the build area is 26 m wide').toEqual([-1, 25]);
  const at = (p: { x: number; y: number }) => page.evaluate((q) => window.__bridgeTest!.worldToScreen(q), p);
  const [tl, br, a2] = [await at({ x: area.minX, y: area.maxY }), await at({ x: area.maxX, y: area.minY }), await at({ x: 24, y: 0 })];
  const vp = IPAD_LANDSCAPE;
  for (const [what, p] of [['top left', tl], ['bottom right', br], ['the far bank', a2]] as const) {
    expect(p.x, `${what} inside the screen (x)`).toBeGreaterThanOrEqual(0);
    expect(p.x).toBeLessThanOrEqual(vp.width);
    expect(p.y, `${what} inside the screen (y)`).toBeGreaterThanOrEqual(0);
    expect(p.y).toBeLessThanOrEqual(vp.height);
  }
  const pxPerM = (br.x - tl.x) / 26;
  expect(await page.evaluate(() => window.__bridgeTest!.getEditor().gridSize), 'it opens on 0.25 m').toBe(0.25);
  expect(0.25 * pxPerM, 'the snap points are about 8 px apart (6 to 11 px)').toBeGreaterThanOrEqual(6);
  expect(0.25 * pxPerM).toBeLessThanOrEqual(11);
  // The canyon (24 m, build area x -1 to 25) in a second page of the same touch context.
  const page2 = await page.context().newPage();
  await installClock(page2);
  await openAt(page2, build.url(), IPAD_LANDSCAPE, 'the-canyon');
  await nextFrame(page2);
  const canyon = await page2.evaluate(() => ({ b: window.__bridgeTest!.getLevel().buildArea, l: window.__bridgeTest!.worldToScreen({ x: -1, y: 0 }), r: window.__bridgeTest!.worldToScreen({ x: 25, y: 0 }) }));
  expect([canyon.b.minX, canyon.b.maxX], 'fixture check: The canyon is 24 m with the same x range').toEqual([-1, 25]);
  const canyonPx = (canyon.r.x - canyon.l.x) / 26;
  // Probed 2026-12-19 on this branch (1024 x 768 touch): The canyon opens at 22.58 px/m with x = -1 at screen x 406.8 and x = 25 at 994.0,
  // limited by its 15 m height (build area y -6 to 9), so the viaduct (4 m tall) can only frame "like it" in the sense that the whole
  // 24 m is in view and at least as large (the criterion's "frames like The canyon" can't mean the same zoom).
  expect(pxPerM, 'at least as large as The canyon (within 3%)').toBeGreaterThanOrEqual(canyonPx * 0.97);
  expect(tl.x, 'x = -1 is no further right than The canyon’s (the whole level is at least as wide on screen)').toBeLessThanOrEqual(canyon.l.x + 6);
  expect(br.x, 'x = 25 stays on screen like The canyon’s').toBeLessThanOrEqual(vp.width);
  await page2.close();
});
