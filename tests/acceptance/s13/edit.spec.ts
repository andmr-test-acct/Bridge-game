// AC-S13-06: in Destroy it's Edit, nothing covers Back or Back to Destroy it (B-016). No new test hooks: destroy-back,
// destroy-done-edit, left-rail, left-rail-toggle, level-note and getDrawnStructure.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { drawnStructure } from '../../support/hook-m14';
import { startLevelById } from '../../support/level-by-id';
import { openFreeBuild } from '../../support/free-build';
import { IPAD_LANDSCAPE } from '../../support/touch';
import { choose, d, open, press } from '../s04/room';
import { boot, cleared, list, openRow } from '../s01/ui';
import { savedBridges, type BridgeSpec } from './support';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });

type Box = { x: number; y: number; width: number; height: number };
const SITES: { name: string; spec: BridgeSpec }[] = [
  { name: 'River crossing', spec: { site: 'river', name: 'River bridge' } },
  { name: 'Heavy river', spec: { site: 'heavy', name: 'Lorry bridge', vehicle: 'heavy-truck' } },
  { name: 'Stone viaduct', spec: { site: 'viaduct', name: 'Viaduct bridge' } },
];
const TOUCH = [IPAD_LANDSCAPE, { width: 1180, height: 820 }];
const LAPTOPS = [{ width: 1280, height: 720 }, { width: 1280, height: 800 }, { width: 1366, height: 768 }];

const toggle = (p: Page) => byTestId(p, 'left-rail-toggle');
const note = (p: Page) => byTestId(p, 'level-note');
const box = async (p: Page, testid: string): Promise<Box> => (await p.getByTestId(testid).filter({ visible: true }).boundingBox())!;
const meet = (a: Box, b: Box) => a.x < b.x + b.width - 0.5 && b.x < a.x + a.width - 0.5 && a.y < b.y + b.height - 0.5 && b.y < a.y + a.height - 0.5;
const barBottom = (p: Page) => p.locator('.top-bar').evaluate((e) => e.getBoundingClientRect().bottom);

/** Back and Back to Destroy it are where they have always been: under the top bar at the left, side by side. */
async function backsInPlace(page: Page): Promise<Box[]> {
  const bar = await barBottom(page);
  const back = await box(page, 'destroy-back'), done = await box(page, 'destroy-done-edit');
  expect(Math.abs(back.x - 12)).toBeLessThanOrEqual(1);
  expect(back.y).toBeGreaterThanOrEqual(bar + 7);
  expect(back.y).toBeLessThanOrEqual(bar + 9);
  expect(done.x - back.x - back.width).toBeGreaterThanOrEqual(7);
  expect(done.x - back.x - back.width).toBeLessThanOrEqual(9);
  expect(Math.abs(done.y - back.y)).toBeLessThanOrEqual(1);
  return [back, done];
}

/** A press anywhere on each button reaches that button. */
async function pressable(page: Page, ids: string[]) {
  for (const id of ids) {
    const wrong = await page.getByTestId(id).filter({ visible: true }).evaluate((el) => {
      const r = el.getBoundingClientRect();
      const misses: string[] = [];
      // Inside the rounded corners, which take no press.
      for (const fx of [0.1, 0.3, 0.5, 0.7, 0.9]) {
        for (const fy of [0.2, 0.5, 0.8]) {
          const x = r.left + r.width * fx, y = r.top + r.height * fy;
          const hit = document.elementFromPoint(x, y);
          if (!hit || !el.contains(hit)) misses.push(`${Math.round(x)},${Math.round(y)} ${hit?.className}`);
        }
      }
      return misses;
    });
    expect(wrong, `every press on ${id} works it`).toEqual([]);
  }
}

async function clear(page: Page, open_: boolean) {
  await expect(note(page))[open_ ? 'toBeVisible' : 'toBeHidden']();
  const backs = await backsInPlace(page);
  const ids = ['destroy-back', 'destroy-done-edit', 'left-rail-toggle', ...(open_ ? ['level-note'] : [])];
  const boxes = await Promise.all(ids.map((id) => box(page, id)));
  for (let i = 0; i < ids.length; i++)
    for (let j = i + 1; j < ids.length; j++) expect(meet(boxes[i], boxes[j]), `${ids[i]} and ${ids[j]} overlap`).toBe(false);
  await pressable(page, ['destroy-back', 'destroy-done-edit', 'left-rail-toggle']);
  const below = Math.max(...backs.map((b) => b.y + b.height));
  for (let i = 2; i < ids.length; i++) expect(boxes[i].y, `${ids[i]} is below the Back buttons`).toBeGreaterThanOrEqual(below - 0.5);
  return backs;
}

/** No part of the bridge or its supports is under the note or its button. */
async function bridgeClear(page: Page) {
  const { members, anchors } = await drawnStructure(page);
  expect(members.length, 'fixture: the bridge is drawn').toBeGreaterThan(3);
  expect(anchors.length, 'fixture: supports, with any piers').toBeGreaterThanOrEqual(2);
  const covers = [await box(page, 'level-note'), await box(page, 'left-rail-toggle')];
  const points = members.flatMap((m) => Array.from({ length: 21 }, (_, i) => ({
    what: `piece ${m.id}`, x: m.from.x + (m.to.x - m.from.x) * (i / 20), y: m.from.y + (m.to.y - m.from.y) * (i / 20),
  })));
  for (const a of anchors)
    for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]])
      points.push({ what: `support ${a.id}`, x: a.at.x + (dx * a.size) / 2, y: a.at.y + (dy * a.size) / 2 });
  const under = points.filter((p) => covers.some((c) => p.x > c.x && p.x < c.x + c.width && p.y > c.y && p.y < c.y + c.height));
  expect([...new Set(under.map((p) => p.what))], 'covered by the note or its button').toEqual([]);
}

for (const [device, sizes, touch] of [['iPad', TOUCH, true], ['laptop', LAPTOPS, false]] as const) {
  test.describe(device, () => {
    test.use({ hasTouch: touch, viewport: sizes[0] });
    for (const { name, spec } of SITES) {
      test(`AC-S13-06: ${device}: ${name}'s note never covers the Back buttons or the bridge, open or hidden`, async ({ page }) => {
        await open(page, build.url(), savedBridges([spec]));
        await choose(page, spec.name!);
        for (const size of sizes) {
          await test.step(`${size.width} x ${size.height}`, async () => {
            await page.setViewportSize(size);
            await page.clock.runFor(100);
            await press(page, 'edit');
            await expect(d(page, 'done-edit')).toBeVisible();
            // The note's own Hide and Show last across visits.
            if ((await toggle(page).getAttribute('aria-expanded')) === 'false') await toggle(page).click();
            await expect(note(page)).toContainText(/pier/i);
            await page.clock.runFor(100);
            const before = await clear(page, true);
            await bridgeClear(page);
            await toggle(page).click();
            expect(await clear(page, false), 'Hide moves neither Back button').toEqual(before);
            await toggle(page).click();
            expect(await clear(page, true), 'Show moves neither Back button').toEqual(before);
            await byTestId(page, 'analysis-toggle').click();
            await page.clock.runFor(100);
            await expect(byTestId(page, 'forces-panel'), 'fixture: Force Analysis is open').toBeVisible();
            await clear(page, true);
            await toggle(page).click();
            await clear(page, false);
            await toggle(page).click();
            await byTestId(page, 'analysis-toggle').click();
            await press(page, 'done-edit');
            await expect(d(page, 'dock')).toBeVisible();
          });
        }
      });
    }
  });
}

test('AC-S13-06: with no note, Destroy it’s Edit is as it was', async ({ page }) => {
  await open(page, build.url(), savedBridges([{ site: 'soft', name: 'No piers' }]));
  await press(page, 'edit');
  await expect(d(page, 'done-edit')).toBeVisible();
  const without = async () => {
    await expect(note(page)).toBeHidden();
    await expect(byTestId(page, 'left-rail')).toBeHidden();
    await pressable(page, ['destroy-back', 'destroy-done-edit']);
  };
  // A saved bridge on another site, then the starter, whose Back and Back to Destroy it have Save a copy between them.
  await backsInPlace(page);
  await without();
  await press(page, 'done-edit');
  await choose(page, 'Starter bridge', true); // Revised 2027-01-01 (the user agreed)
  await press(page, 'edit');
  const back = await box(page, 'destroy-back');
  expect(Math.abs(back.x - 12)).toBeLessThanOrEqual(1);
  expect(Math.abs(back.y - (await barBottom(page)) - 8)).toBeLessThanOrEqual(1);
  await without();
});

/** Where the note has always been: straight under the top bar, at the left edge. */
async function noteWhereItWas(page: Page) {
  await expect(note(page)).toBeVisible();
  const rail = await box(page, 'left-rail');
  expect(Math.abs(rail.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(rail.y - (await barBottom(page)))).toBeLessThanOrEqual(1);
}

test('AC-S13-06: in the campaign, a named save’s Build and free build the note stays where it is', async ({ page }) => {
  const { spec } = SITES[1];
  // Soft ground (level 2): First crossing's opening would hide the note.
  await boot(page, build.url(), savedBridges([spec]), cleared);
  await startLevelById(page, 'soft-ground');
  await noteWhereItWas(page);
  await byTestId(page, 'levels-button').click();
  await boot(page, build.url(), savedBridges([spec]));
  await list(page);
  await openRow(page, 's1');
  await noteWhereItWas(page);
  await boot(page, build.url(), savedBridges([spec]));
  await openFreeBuild(page);
  await expect(page.locator('.top-bar')).toBeVisible();
  if (await note(page).isVisible()) await noteWhereItWas(page);
  else await expect(byTestId(page, 'left-rail')).toBeHidden();
});
