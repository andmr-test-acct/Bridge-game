// Revised 2026-12-25 (M23, Force Analysis; the user agreed): "stretched", was "pulled" (AC-M23-69, 72).
// M19b1 revision, 2026-12-22: the legend and tooltip are in plain words (AC-M19-14): "stretched"/"squeezed", "can take"; the stone line is unchanged.
// M18a2 acceptance, the browser half of AC-M18-11: stone's button, its look on the bridge and its Force Analysis tooltip.
// Uses the shipped second pack (no fixture pack), opened from a save with stars on 8 main levels.
//
// Contract (docs/acceptance/M18-real-bridges.md, AC-M18-11; Conventions (M18a2); tests/support/hook-m18a2.ts):
//   On the Stone arch the toolbar's material buttons are Road and Stone only ("material-road", "material-masonry"), in one row at
//   1024 × 768 (check in play-test); Road is selected on opening. The Stone button reads "Stone", is at least 44 × 44 px, has a
//   ".swatch" filled #aca69c (M18a2 revision; was #c2b49c) with a 1 px solid #1e1b2e border, and its title is "Stone: $<MATERIALS.masonry.costPerMetre>/m,
//   max 2 m". getDrawnStructure() reports stone members with pattern 'mortar', fill '#aca69c' (M18a2 revision) and width memberWidthPx('masonry',
//   zoom) within 0.01 px. Force Analysis shows a stone member's tooltip as "<ID>: Tension|Compression <f> kN · capacity <c> kN ·
//   <n>% used" (member-tooltip); the legend keeps "Tension Compression Slack": no slack wording for stone.
// Revised 2026-12-19 (the user: Force Analysis should say a little blue stone is allowed; AC-M18-11): on a level whose materials include
//   masonry, Force Analysis shows one line under the legend, data-testid="analysis-legend-stone", reading exactly "Stone: red is
//   squeezed, as it should be. A little blue (stretched) is allowed, but its limit is low." It is hidden whenever the legend is (an unstable
//   design) and absent on a level without stone; it lies inside the viewport at 1024 × 768 and 1280 × 800. Before: "no legend change".
//   No stone colour, mortar or guide test changes here (that is decided in another chat).
import { expect, test, type Page } from '@playwright/test';
import { MATERIALS } from '../../../src/core/materials';
import { memberWidthPx } from '../../../src/render/looks';
import { analysis, byTestId, design, editor, level, moveTo, useTestBuild } from '../../support/game';
import { openApp, screen, useDesign } from '../../support/loop';
import { startLevelById } from '../../support/level-by-id';
import { FIRST_CROSSING } from '../../support/level-ids';
import { drawnStructureM18 } from '../../support/hook-m18a2';
import { useSavedProgressOn } from '../../support/m18-packs';
import { IPAD } from '../../support/touch';
import { foldFixture, referenceFixture } from '../../support/m18-stone-data';

const build = useTestBuild();
// Revised 2026-12-19 (the user agreed; M18a2 build, merged here): run with touch. The 44 × 44 px rule is for touch (styles.css `any-pointer: coarse`),
// so with a mouse the Stone button is 23.6 px high, as Road's is. Probed: a patched copy with test.use(IPAD) passes.
test.use(IPAD);
const VIEWPORT = { width: 1024, height: 768 };
const INK_RGB = [30, 27, 46];
const STONE_RGB = [0xac, 0xa6, 0x9c]; // M18a2 revision (was #c2b49c)
const rgb = (c: string) => (c.match(/\d+/g) ?? []).slice(0, 3).map(Number);

async function openStoneArch(page: Page, viewport: { width: number; height: number } = VIEWPORT) {
  await page.setViewportSize(viewport);
  await useSavedProgressOn(page, 'm18-stars-1-to-8');
  await openApp(page, build.url());
  await byTestId(page, 'menu-play').click();
  await page.locator('[data-testid="level-tile"][data-level-id="stone-arch"]').click();
  await expect.poll(() => screen(page)).toBe('build');
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe('stone-arch');
}

test('AC-M18-11: the Stone arch’s toolbar shows Road and Stone only, in one row, Road selected; Stone’s button reads "Stone", is at least 44 × 44 px, and its title is "Stone: $<price>/m, max 2 m"', async ({ page }) => {
  await openStoneArch(page);
  const buttons = page.locator('[data-testid^="material-"]:visible');
  expect(await buttons.evaluateAll((bs) => bs.map((b) => b.getAttribute('data-testid')))).toEqual(['material-road', 'material-masonry']);
  await expect(byTestId(page, 'material-wood')).toHaveCount(0);
  const tops = await buttons.evaluateAll((bs) => bs.map((b) => Math.round(b.getBoundingClientRect().top)));
  expect(new Set(tops.map((t) => Math.round(t / 8))).size, 'one row').toBe(1);
  expect((await editor(page)).material, 'building starts with Road selected').toBe('road');
  await expect(byTestId(page, 'material-road')).toHaveAttribute('aria-pressed', 'true');

  const stone = byTestId(page, 'material-masonry');
  await expect(stone).toContainText('Stone');
  await expect(stone).not.toContainText(/masonry/i);
  const box = (await stone.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
  const m = MATERIALS.masonry;
  await expect(stone).toHaveAttribute('title', `Stone: $${m.costPerMetre}/m, max ${m.maxLength} m`);

  const swatch = stone.locator('.swatch');
  await expect(swatch).toHaveCount(1);
  const style = await swatch.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { bg: cs.backgroundColor, width: cs.borderTopWidth, style: cs.borderTopStyle, colour: cs.borderTopColor };
  });
  expect(rgb(style.bg), `swatch background ${style.bg}`).toEqual(STONE_RGB);
  expect([style.width, style.style]).toEqual(['1px', 'solid']);
  expect(rgb(style.colour)).toEqual(INK_RGB);

  await stone.click();
  expect((await editor(page)).material).toBe('masonry');
  await expect(stone).toHaveAttribute('aria-pressed', 'true');
});

test('AC-M18-11: on the bridge a stone member draws as stone: fill #aca69c, pattern "mortar", width memberWidthPx("masonry", zoom) within 0.01 px; the road keeps its own look', async ({ page }) => {
  await openStoneArch(page);
  const reference = referenceFixture() as { members: { id: string; material: string }[] };
  await useDesign(page, reference);
  await expect.poll(async () => (await drawnStructureM18(page)).members.length, { message: 'the reference is drawn' }).toBe(reference.members.length);
  const s = await drawnStructureM18(page);
  const zoom = (await page.evaluate(() => window.__bridgeTest!.getCamera())).zoom;
  const stones = s.members.filter((m) => m.material === 'masonry');
  const roads = s.members.filter((m) => m.material === 'road');
  expect([stones.length, roads.length], '20 stone members and 8 road members').toEqual([20, 8]);
  for (const m of stones) {
    expect(m.pattern, `${m.id} pattern`).toBe('mortar');
    expect(m.fill.toLowerCase(), `${m.id} fill`).toBe('#aca69c'); // M18a2 revision
    expect(m.look).toBe('build');
    expect(m.detail.map((d) => d.colour.toLowerCase()), `${m.id}: three detail entries, in order`).toEqual(['#3d3830', '#c9c4ba', '#948e84']); // M18a2 revision
    expect(Math.abs(m.width - memberWidthPx('masonry' as never, zoom)), `${m.id} width at zoom ${zoom}`).toBeLessThan(0.01);
    expect(m.outline).toEqual({ colour: '#1e1b2e', width: 2.5 });
  }
  for (const m of roads) expect(m.pattern, `${m.id} is still road`).toBe('road-dashes');
});

test('AC-M18-11: Force Analysis: a stone member is shown stretched or squeezed like any member; its tooltip reads "<ID>: stretched <f> kN · can take 20.0 kN · <n>% used"; no stone wording in the legend', async ({ page }) => {
  await openStoneArch(page);
  const reference = referenceFixture() as { members: { id: string; material: string }[] };
  await useDesign(page, reference);
  await byTestId(page, 'analysis-toggle').click();
  const a = await analysis(page);
  expect(a.open && a.stable, 'fixture check: the reference is analysed').toBe(true);
  const stoneIds = new Set(reference.members.filter((m) => m.material === 'masonry').map((m) => m.id));
  const stones = a.members.filter((m) => stoneIds.has(m.id));
  expect(stones.length).toBe(20);
  for (const m of stones) expect(['tension', 'compression'], `${m.id}: no slack state for stone`).toContain(m.state);
  expect(a.members.some((m) => m.dashed && stoneIds.has(m.id)), 'no dashed (slack) stone member').toBe(false);
  const legend = ((await byTestId(page, 'analysis-legend').textContent()) ?? '').replace(/\s+/g, ' ').trim();
  // Revised 2026-12-19: the stone line sits under the legend (it may or may not be inside its element), so the entries are checked at the start.
  expect(legend, legend).toBe('Blue: being stretched · Red: being squeezed · Grey: loose'); // M19b1 revision

  // Hover the stone member that pulls hardest and the one squeezed hardest: each tooltip is today's wording.
  const stretched = stones.filter((m) => m.state === 'tension').sort((x, y) => y.utilisation - x.utilisation)[0];
  const squeezed = stones.filter((m) => m.state === 'compression').sort((x, y) => y.utilisation - x.utilisation)[0];
  expect(stretched, 'fixture check: some stone piece pulls at the worst car position (4 posts and 2 braces do)').toBeDefined();
  expect(squeezed, 'fixture check: some stone piece is squeezed').toBeDefined();
  const d = await design(page);
  const lv = await level(page);
  const pos = (id: string) => d.joints.find((j) => j.id === id) ?? lv.anchors.find((q) => q.id === id)!;
  const tip = byTestId(page, 'member-tooltip');
  for (const target of [stretched, squeezed]) {
    const mem = d.members.find((m) => m.id === target.id)!;
    const [pa, pb] = [pos(mem.a), pos(mem.b)];
    await moveTo(page, { x: 6, y: -3 }); // empty space, so the tooltip is re-made for the next member
    await moveTo(page, { x: (pa.x + pb.x) / 2, y: (pa.y + pb.y) / 2 });
    await expect(tip, `${target.id}'s tooltip`).toBeVisible();
    const word = target.state === 'tension' ? 'stretched' : 'squeezed'; // M19b1 revision
    const cap = target.state === 'tension' ? MATERIALS.masonry.tensionCapacity : target.capacity;
    expect(cap, `${target.id}'s capacity is a real figure`).toBeGreaterThan(0);
    await expect(tip).toHaveText(`${target.id}: ${word} ${Math.abs(target.force).toFixed(1)} kN · can take ${cap.toFixed(1)} kN · ${Math.round(target.utilisation * 100)}% used`);
    await expect(tip).not.toContainText(/slack/i);
  }
});

// Revised 2026-12-19 (the user): the stone line in the Force Analysis legend (AC-M18-11).
const STONE_LEGEND = 'Stone: red is squeezed, as it should be. A little blue (stretched) is allowed, but its limit is low.';

for (const viewport of [VIEWPORT, { width: 1280, height: 800 }]) {
  test(`AC-M18-11: on the Stone arch, with the reference loaded and Force Analysis open, the stone legend line is visible with its exact text and inside the ${viewport.width} × ${viewport.height} viewport`, async ({ page }) => {
    await openStoneArch(page, viewport);
    await useDesign(page, referenceFixture());
    await byTestId(page, 'analysis-toggle').click();
    const a = await analysis(page);
    expect(a.open && a.stable, 'fixture check: the reference is analysed, so the legend shows').toBe(true);
    await expect(byTestId(page, 'analysis-legend'), 'the legend itself is visible').toBeVisible();
    const line = byTestId(page, 'analysis-legend-stone');
    await expect(line).toBeVisible();
    expect(((await line.textContent()) ?? '').replace(/\s+/g, ' ').trim()).toBe(STONE_LEGEND);
    const box = (await line.boundingBox())!;
    expect(box.x, 'not cut off on the left').toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width, 'not cut off on the right').toBeLessThanOrEqual(viewport.width);
    expect(box.y + box.height, 'not cut off at the bottom').toBeLessThanOrEqual(viewport.height);
  });
}

test('AC-M18-11: the stone legend line is hidden when the legend is (an unstable stone design)', async ({ page }) => {
  await openStoneArch(page);
  await useDesign(page, foldFixture());
  await byTestId(page, 'analysis-toggle').click();
  const a = await analysis(page);
  expect(a.open, 'fixture check: Force Analysis is open').toBe(true);
  expect(a.stable, 'fixture check: the folding design is unstable').toBe(false);
  await expect(byTestId(page, 'analysis-legend')).toBeHidden();
  await expect(byTestId(page, 'analysis-legend-stone')).toBeHidden();
});

test('AC-M18-11: on a level without stone (First crossing) the stone legend line is absent while the legend itself shows', async ({ page }) => {
  await page.setViewportSize(VIEWPORT);
  await openApp(page, build.url());
  await startLevelById(page, FIRST_CROSSING);
  await byTestId(page, 'analysis-toggle').click();
  const a = await analysis(page);
  expect(a.open, 'fixture check: Force Analysis is open').toBe(true);
  expect(a.stable, 'fixture check: an empty design analyses as stable, so the legend shows').toBe(true);
  await expect(byTestId(page, 'analysis-legend'), 'the legend is there: the stone line is missing for the right reason').toBeVisible();
  await expect(byTestId(page, 'analysis-legend-stone')).toBeHidden();
});
