// AC-M18-34,36. getLevel() and getScenery() report towers in world coordinates.
// The cached draw reports 'towers' before 'road-members'. The real message element carries the flash.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, editor, level, loadFixture, toScreen, useTestBuild } from '../../support/game';
import { loadSolution, nextFrame, toScreenAll } from '../../support/help';
import { drawOrder } from '../../support/hook-m13';
import { drawnStructure } from '../../support/hook-m14';
import { scenery } from '../../support/hook-m14c';
import { untilCacheValid } from '../../support/hook-m14d';
import { runTest, screen } from '../../support/loop';
import { Fingers, IPAD, IPAD_LANDSCAPE } from '../../support/touch';
import { worldFiles } from '../../support/world-ids';
import { openSelect, tile } from '../m20/support/selector-page';
import { FIRST_SIX, useWorldStarsOn } from './support/m18c';

const draft = loadFixture<typeof import('../../fixtures/m18/cable-stayed-draft.json')>('m18/cable-stayed-draft.json');
const build = useTestBuild();
test.use(IPAD);
const refusal = "That's a tower: join to its anchors";

async function enter(page: Page, fixture = false) {
  await useWorldStarsOn(page, FIRST_SIX);
  // Exercise the editor independently of registration. The crossing always uses the shipped pack.
  const world = fixture ? [...worldFiles().slice(0, 6).map(f => f.json), draft] : undefined;
  await openSelect(page, build.url(), { size: IPAD_LANDSCAPE, world });
  const card = tile(page, draft.id);
  await expect(card, 'Cable-stayed follows six completed world levels').toHaveCount(1);
  await expect(card).toHaveAttribute('data-locked', 'false');
  await card.tap();
  await expect.poll(() => screen(page)).toBe('build');
  await nextFrame(page);
  expect((await level(page)).id).toBe(draft.id);
}

async function inView(page: Page) {
  const a = draft.buildArea;
  const corners = draft.towers.flatMap(t => [
    { x: t.x - t.width/2, y: t.bottomY }, { x: t.x + t.width/2, y: t.topY },
  ]);
  const canvas = (await byTestId(page, 'scene-canvas').boundingBox())!;
  for (const p of await toScreenAll(page, [...corners, draft.road.start, draft.road.end, { x: a.minX, y: a.minY }, { x: a.maxX, y: a.maxY }])) {
    expect(p.x).toBeGreaterThanOrEqual(-0.5);
    expect(p.y).toBeGreaterThanOrEqual(-0.5);
    expect(p.x).toBeLessThanOrEqual(canvas.width + 0.5);
    expect(p.y).toBeLessThanOrEqual(canvas.height + 0.5);
  }
}

test('AC-M18-34: both towers in cached scenery behind the bridge, with visible rock pins', async ({ page }) => {
  await enter(page, true);
  expect(await level(page)).toMatchObject({ towers: draft.towers });
  expect((await untilCacheValid(page)).cache.state).toBe('valid');
  expect(await scenery(page)).toMatchObject({ towers: draft.towers });
  const order = await drawOrder(page);
  expect(order).toContain('towers');
  expect(order.indexOf('road-members')).toBeGreaterThan(order.indexOf('towers'));
  await inView(page);
  const { anchors } = await drawnStructure(page);
  const base = anchors.find(a => a.id === 'A1')!;
  expect(base.size).toBeGreaterThan(0);
  for (const t of draft.anchors.slice(2)) {
    const pin = anchors.find(a => a.id === t.id)!;
    expect(pin).toMatchObject({ symbol: 'pin', ground: 'rock' });
    expect(pin.size).toBeGreaterThanOrEqual(base.size);
    const p = await toScreen(page, t);
    expect(Math.hypot(pin.at.x - p.x, pin.at.y - p.y)).toBeLessThan(1);
  }
});

test('AC-M18-34: a tap inside the column refuses even the first end of a cable', async ({ page }) => {
  await enter(page, true);
  const fingers = await Fingers.on(page);
  await byTestId(page, 'material-cable').tap();
  const before = await design(page);
  await fingers.tap(await toScreen(page, { x: 9, y: 3 }));
  await expect(byTestId(page, 'message')).toHaveText(refusal);
  await expect(byTestId(page, 'message')).toBeVisible();
  expect((await editor(page)).placing).toBeNull();
  expect(await design(page)).toEqual(before);
});

test('AC-M18-34: both tower tops snap by touch, a joint dragged into a tower stays put', async ({ page }) => {
  await enter(page, true);
  const fingers = await Fingers.on(page);
  await byTestId(page, 'material-cable').tap();
  for (const t of draft.anchors.slice(2)) {
    const p = await toScreen(page, t);
    await fingers.tap({ x: p.x + 27, y: p.y });
    await fingers.tap(await toScreen(page, { x: t.x - 3, y: 0 }));
    expect((await design(page)).members).toContainEqual(expect.objectContaining({ material: 'cable', a: t.id }));
    await byTestId(page, 'tool-select').tap();
    if (t.id === 'T1') await byTestId(page, 'material-cable').tap();
  }
  const before = await design(page);
  await fingers.drag(await toScreen(page, { x: 6, y: 0 }), await toScreen(page, { x: 9, y: 1 }));
  await expect(byTestId(page, 'message')).toHaveText(refusal);
  await expect(byTestId(page, 'message')).toBeVisible();
  expect(await design(page)).toEqual(before);
});

test('AC-M18-36: all three materials fit one row, Hint 4 loads the reference and the heavy truck passes', async ({ page }) => {
  test.setTimeout(120000);
  await enter(page);
  await inView(page);
  const buttons = page.locator('[data-testid^="material-"]:visible');
  const row = await buttons.evaluateAll(bs => bs.map(b => ({ id: b.getAttribute('data-testid'), y: b.getBoundingClientRect().top })));
  expect(row.map(b => b.id).sort()).toEqual(['material-cable', 'material-road', 'material-steel']);
  expect(Math.max(...row.map(b => b.y)) - Math.min(...row.map(b => b.y))).toBeLessThanOrEqual(2);
  await loadSolution(page, 'tap');
  const d = await design(page);
  expect(d.joints).toEqual(draft.reference.joints);
  expect(d.members.map(({ id, a, b, material }) => ({ id, a, b, material }))).toEqual(draft.reference.members);
  expect(await runTest(page)).toMatchObject({ passed: true, vehicle: 'heavy truck', stars: 2, cost: 19239 });
  await expect(byTestId(page, 'result-status')).toHaveText('Passed!');
  await expect(byTestId(page, 'bridge-card-name')).toHaveText('Millau Viaduct');
});
