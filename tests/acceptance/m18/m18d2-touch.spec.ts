// AC-M18-39 and 42, iPad landscape by touch, the shipped pack unless said.
// Contract: getLevel().shipChannel and getScenery().shipChannel as in the level file; the draw order reports 'ship-channel' after
// 'water' and before 'road-members'; the refusal is in the "message" element. The frame-time test is m18d2-frame-time.spec.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, editor, level, loadFixture, toScreen, useTestBuild } from '../../support/game';
import { loadSolution, nextFrame, toScreenAll } from '../../support/help';
import { drawOrder } from '../../support/hook-m13';
import { drawnPiers, pierTapAreas } from '../../support/hook-m16';
import { scenery } from '../../support/hook-m14c';
import { untilCacheValid } from '../../support/hook-m14d';
import { runTest, screen } from '../../support/loop';
import { Fingers, IPAD, IPAD_LANDSCAPE } from '../../support/touch';
import { worldFiles } from '../../support/world-ids';
import { hiddenBy, openSelect, tile } from '../m20/support/selector-page';
import { FIRST_SIX, useWorldStarsOn } from './support/m18c';

interface Draft {
  id: string;
  name: string;
  materials: string[];
  buildArea: { minX: number; minY: number; maxX: number; maxY: number };
  road: { start: { x: number; y: number }; end: { x: number; y: number } };
  towers?: { x: number; width: number; bottomY: number; topY: number }[];
  shipChannel?: { minX: number; maxX: number; topY: number };
  reference: { joints: unknown[]; members: unknown[]; piers?: string[] };
}
const cantilever = loadFixture<Draft>('m18/cantilever-draft.json');
const suspension = loadFixture<Draft>('m18/suspension-draft.json');
const NINE = [...FIRST_SIX, 'cable-stayed', 'cantilever', 'suspension'];
const build = useTestBuild();
test.use(IPAD);

/** Open a level from the selector with the ones before it passed. `fixture` puts the drafts in the pack, so it works unregistered. */
async function enter(page: Page, draft: Draft, fixture = false) {
  await useWorldStarsOn(page, NINE.slice(0, NINE.indexOf(draft.id)));
  const world = fixture ? [...worldFiles().slice(0, 7).map(f => f.json), cantilever, suspension] : undefined;
  await openSelect(page, build.url(), { size: IPAD_LANDSCAPE, world });
  const card = tile(page, draft.id);
  await expect(card, `${draft.name} is in the second pack`).toHaveCount(1);
  await expect(card).toHaveAttribute('data-locked', 'false');
  await card.tap();
  await expect.poll(() => screen(page)).toBe('build');
  await nextFrame(page);
  expect((await level(page)).id).toBe(draft.id);
}

async function inView(page: Page, d: Draft) {
  const a = d.buildArea;
  const c = d.shipChannel;
  const points = [
    d.road.start, d.road.end, { x: a.minX, y: a.maxY }, { x: a.maxX, y: a.minY },
    ...(d.towers ?? []).map(t => ({ x: t.x, y: t.topY })),
    ...(c ? [{ x: c.minX, y: c.topY }, { x: c.maxX, y: c.topY - 1 }] : []),
  ];
  const canvas = (await byTestId(page, 'scene-canvas').boundingBox())!;
  for (const [i, p] of (await toScreenAll(page, points)).entries()) {
    const what = `${JSON.stringify(points[i])} on screen`;
    expect(p.x, what).toBeGreaterThanOrEqual(-0.5);
    expect(p.y, what).toBeGreaterThanOrEqual(-0.5);
    expect(p.x, what).toBeLessThanOrEqual(canvas.width + 0.5);
    expect(p.y, what).toBeLessThanOrEqual(canvas.height + 0.5);
  }
}

test('AC-M18-39: the channel is drawn under the road between the towers', async ({ page }) => {
  await enter(page, suspension, true);
  expect(await level(page)).toMatchObject({ shipChannel: suspension.shipChannel });
  expect((await untilCacheValid(page)).cache.state).toBe('valid');
  expect(await scenery(page)).toMatchObject({ shipChannel: suspension.shipChannel });
  const order = await drawOrder(page);
  expect(order).toContain('ship-channel');
  expect(order.indexOf('ship-channel')).toBeGreaterThan(order.indexOf('water'));
  expect(order.indexOf('road-members')).toBeGreaterThan(order.indexOf('ship-channel'));
  await inView(page, suspension);
});

test('AC-M18-39: a tap in the channel says to keep it clear; below the road beside it, outside the build area', async ({ page }) => {
  await enter(page, suspension, true);
  const fingers = await Fingers.on(page);
  await byTestId(page, 'material-steel').tap();
  const before = await design(page);
  for (const [point, words] of [
    [{ x: 16, y: -2 }, 'Keep the ship channel clear'],
    [{ x: 3, y: -2 }, 'Outside the build area'],
  ] as const) {
    await fingers.tap(await toScreen(page, point));
    await expect(byTestId(page, 'message')).toHaveText(words);
    await expect(byTestId(page, 'message')).toBeVisible();
    expect((await editor(page)).placing).toBeNull();
    expect(await design(page)).toEqual(before);
  }
});

for (const draft of [cantilever, suspension]) {
  test(`AC-M18-42: ${draft.name} opens whole, with its own materials in one row; hint 4 loads the reference and the truck passes`, async ({ page }) => {
    test.setTimeout(120_000); // one whole crossing
    await enter(page, draft);
    await inView(page, draft);
    const buttons = page.locator('[data-testid^="material-"]:visible');
    const row = await buttons.evaluateAll(bs => bs.map(b => ({ id: b.getAttribute('data-testid'), y: b.getBoundingClientRect().top })));
    expect(row.map(b => b.id).sort()).toEqual(draft.materials.map(m => `material-${m}`).sort());
    expect(Math.max(...row.map(b => b.y)) - Math.min(...row.map(b => b.y))).toBeLessThanOrEqual(2);
    await loadSolution(page, 'tap');
    const d = await design(page);
    expect(d.joints).toEqual(draft.reference.joints);
    expect(d.members.map(({ id, a, b, material }) => ({ id, a, b, material }))).toEqual(draft.reference.members);
    expect((await level(page)).pierSlots.filter(s => s.bought).map(s => s.id).sort()).toEqual(draft.reference.piers ?? []);
    expect(await runTest(page)).toMatchObject({ passed: true, vehicle: 'heavy truck' });
    await expect(byTestId(page, 'result-status')).toHaveText('Passed!');
  });
}

test('AC-M18-42: both Cantilever pier slots show $2,200 and are bought and sold by tap', async ({ page }) => {
  await enter(page, cantilever);
  const piers = await drawnPiers(page);
  expect(piers.map(p => p.id).sort()).toEqual(['P1', 'P2']);
  for (const p of piers) expect(p.tag ?? '').toContain('$2,200');
  expect((await pierTapAreas(page)).map(a => a.id).sort()).toEqual(['P1', 'P2']);
  const fingers = await Fingers.on(page);
  const bought = () => page.evaluate(() => window.__bridgeTest!.getLevel().pierSlots.filter(s => s.bought).map(s => s.id));
  const cost = () => page.evaluate(() => window.__bridgeTest!.getCost());
  for (const [id, x] of [['P1', 10], ['P2', 22]] as const) {
    // In the slot's column, between the build area's bottom (-4) and the riverbed (-6).
    const at = await toScreen(page, { x, y: -5 });
    await fingers.tap(at);
    await expect.poll(bought, `${id} bought by tap`).toContain(id);
    expect(await cost()).toBe(2200);
    await byTestId(page, 'tool-erase').tap();
    await fingers.tap(at);
    await expect.poll(bought, `${id} sold`).not.toContain(id);
    expect(await cost()).toBe(0);
    await byTestId(page, 'tool-build').tap();
  }
});

test('AC-M18-42: nine level tiles numbered 1 to 9, each 44 px or more and reachable, then one Coming soon', async ({ page }) => {
  await useWorldStarsOn(page, NINE);
  await openSelect(page, build.url(), { size: IPAD_LANDSCAPE });
  const world = page.locator('[data-testid="level-pack"][data-pack="world"]');
  const tiles = world.locator('[data-testid="level-tile"]');
  await expect(tiles).toHaveCount(9);
  expect(await tiles.evaluateAll(ts => ts.map(t => t.getAttribute('data-level-id')))).toEqual(NINE);
  expect(await tiles.locator('.level-number').allInnerTexts()).toEqual(NINE.map((_, i) => String(i + 1)));
  await expect(world.locator('[data-testid="level-soon"]')).toHaveCount(1);
  for (let i = 0; i < 9; i++) {
    const t = tiles.nth(i);
    await t.scrollIntoViewIfNeeded();
    const box = (await t.boundingBox())!;
    expect(Math.min(box.width, box.height), NINE[i]).toBeGreaterThanOrEqual(44);
    expect(await hiddenBy(t), `${NINE[i]} is cut off`).toBeLessThanOrEqual(0.5);
  }
});

test('AC-M18-42: Cable-stayed and Cantilever lead on; the Suspension is last and leads to a nine-entry Bridge book', async ({ page }) => {
  test.setTimeout(240_000); // three whole crossings
  await enter(page, { ...cantilever, id: 'cable-stayed', name: 'Cable-stayed' });
  const files = worldFiles();
  const solve = async (id: string) => {
    const raw = files.find(f => f.id === id)!.json.reference;
    await page.evaluate(json => window.__bridgeTest!.loadDesign(json), JSON.stringify(raw));
    expect((await runTest(page)).passed, id).toBe(true);
  };
  expect(files.map(f => f.id)).toEqual(NINE);
  for (const [id, next] of [['cable-stayed', 'Cantilever'], ['cantilever', 'Suspension']] as const) {
    await solve(id);
    await expect(byTestId(page, 'result-next')).toHaveText(`Next level: ${next}`);
    await byTestId(page, 'result-next').tap();
    await expect(byTestId(page, 'level-title')).toContainText(next);
  }
  await solve('suspension');
  await expect(byTestId(page, 'result-next')).toBeHidden();
  await byTestId(page, 'result-bridge-book').tap();
  await expect(byTestId(page, 'bridge-book')).toBeVisible();
  await expect(byTestId(page, 'bridge-book-entry')).toHaveCount(9);
});
