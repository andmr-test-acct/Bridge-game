// M19a acceptance, slice 2: the Erase tool by touch, iPad landscape 1024 x 768 (AC-M19-01, "Touch").
//
// Contract: as erase.spec.ts. Taps are real touches (Fingers). A press on a joint is timed on the stopped fake clock.
import { expect, test } from '@playwright/test';
import type { Design } from '../../../src/core/design';
import { byTestId, design, useTestBuild } from '../../support/game';
import { eraseInfo, toolInUse } from '../../support/hook-m19';
import { Fingers, IPAD, IPAD_LANDSCAPE } from '../../support/touch';
import { advance, allBut, expectNoEdit, IN_P1, memberIds, near, ON_T2, openWith, PIER, stopClock, TRUSS } from './support/slice2-erase';

const build = useTestBuild();
test.use(IPAD);

/** The reference truss, and a 0.5 m wood piece on its own above it: at this zoom it's inside the 28 px joint radius all along. */
const WITH_SHORT: Design = {
  ...TRUSS,
  joints: [...TRUSS.joints, { id: 'S1', x: 4, y: 3 }, { id: 'S2', x: 4.5, y: 3 }],
  members: [...TRUSS.members, { id: 'M99', a: 'S1', b: 'S2', material: 'wood' }],
};

test('AC-M19-01: touch: a tap removes a road member, a second tap a wood member, and a two-finger pan between them nothing; a 0.5 m piece goes by a tap', async ({ page }) => {
  await openWith(page, build.url(), IPAD_LANDSCAPE, 'first-crossing', WITH_SHORT);
  const fingers = await Fingers.on(page);
  await byTestId(page, 'tool-erase').tap();
  expect(await toolInUse(page)).toBe('erase');

  await fingers.tap(await near(page, { x: 1, y: 0 }));
  await expect.poll(() => memberIds(page)).toEqual(allBut(WITH_SHORT, ['M1']));

  // Two fingers, both landing on road members.
  const [a, b] = [await near(page, { x: 3, y: 0 }), await near(page, { x: 5, y: 0 })];
  await fingers.gesture([a, b], [{ x: a.x + 60, y: a.y + 40 }, { x: b.x + 60, y: b.y + 40 }]);
  const moved = await near(page, { x: 3, y: 0 });
  expect(Math.abs(moved.x - (a.x + 60)), 'fixture check: that panned').toBeLessThanOrEqual(3);
  expect(await memberIds(page), 'the pan removed nothing').toEqual(allBut(WITH_SHORT, ['M1']));

  // 15 px above the top chord: inside a finger's 20 px member radius (a mouse's is 8 px).
  await fingers.tap(await near(page, { x: 4, y: 1.5 }, 0, -15));
  await expect.poll(() => memberIds(page)).toEqual(allBut(WITH_SHORT, ['M1', 'M14']));

  const [s1, s2] = [await near(page, { x: 4, y: 3 }), await near(page, { x: 4.5, y: 3 })];
  expect(s2.x - s1.x, 'fixture check: within the 28 px joint radius of both its ends').toBeLessThan(28);
  await fingers.tap({ x: (s1.x + s2.x) / 2, y: s1.y });
  await expect.poll(() => memberIds(page), 'the short piece').toEqual(allBut(WITH_SHORT, ['M1', 'M14', 'M99']));
  expect(await toolInUse(page)).toBe('erase');
});

test('AC-M19-01: touch: pressing and holding a joint for 0.5 s removes it with its members; sliding away or a second finger cancels', async ({ page }) => {
  await openWith(page, build.url(), IPAD_LANDSCAPE, 'first-crossing', TRUSS);
  const before = await design(page);
  const fingers = await Fingers.on(page);
  await byTestId(page, 'tool-erase').tap();
  const t2 = await near(page, { x: 3, y: 1.5 });
  await stopClock(page);

  // A slide past the 8 px threshold (20 px: Chromium itself holds back the first few px of a touch).
  await fingers.down([t2]);
  await advance(page, 200);
  expect((await eraseInfo(page)).hold?.jointId, 'fixture check: the hold had begun').toBe('T2');
  await fingers.slide([t2], [{ x: t2.x + 20, y: t2.y }], 4);
  await advance(page, 800);
  await fingers.up();
  await expectNoEdit(page, before, 'a hold that slid 20 px');

  // A second finger.
  const t2b = await near(page, { x: 3, y: 1.5 });
  const second = { x: t2b.x + 150, y: t2b.y - 60 };
  await fingers.down([t2b]);
  await advance(page, 300);
  expect((await eraseInfo(page)).hold?.jointId, 'fixture check: the hold had begun again').toBe('T2');
  await fingers.down([t2b, second]);
  await advance(page, 800);
  await fingers.up();
  await advance(page, 50);
  await expectNoEdit(page, before, 'a hold and a second finger');

  // Held still: not at 440 ms, gone at 550 ms, before the finger lifts.
  const t2c = await near(page, { x: 3, y: 1.5 });
  await fingers.down([t2c]);
  await advance(page, 440);
  expect(await design(page), 'nothing gone at 440 ms').toEqual(before);
  await advance(page, 110);
  await expect.poll(() => memberIds(page), 'gone by 550 ms').toEqual(allBut(TRUSS, ON_T2));
  await fingers.up();
  await advance(page, 50);
  expect(await memberIds(page), 'lifting removes nothing more').toEqual(allBut(TRUSS, ON_T2));
  await byTestId(page, 'undo').tap();
  await expect.poll(() => design(page), 'one undo').toEqual(before);
});

test('AC-M19-01: touch: a tap on an anchor with a member on it removes nothing; a tap on P1’s column on River crossing sells it with the members on it; one undo brings them all back', async ({ page }) => {
  await openWith(page, build.url(), IPAD_LANDSCAPE, 'river-crossing', PIER);
  const before = await design(page);
  const cost = () => page.evaluate(() => window.__bridgeTest!.getCost());
  const costBefore = await cost();
  const fingers = await Fingers.on(page);
  await byTestId(page, 'tool-erase').tap();
  await fingers.tap(await near(page, { x: 0, y: 0 }, 4)); // the anchor A1, on M8 too
  await expectNoEdit(page, before, 'a tap on the anchor A1');
  await fingers.tap(await near(page, IN_P1));
  await expect.poll(() => memberIds(page)).toEqual(['M5', 'M6', 'M7', 'M8']);
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().pierSlots.filter((s) => s.bought))).toEqual([]);
  await byTestId(page, 'undo').tap();
  await expect.poll(() => design(page)).toEqual(before);
  expect(await cost(), 'the pier is back too').toBe(costBefore);
});
