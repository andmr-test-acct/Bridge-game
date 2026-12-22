// M19a revision (slice 2), 2026-12-22: the hanger is deleted by a tap with the Erase tool, and a joint by press and hold; the Delete button is gone (AC-M19-01, 03).
// WF-12 Build on a tablet (docs/TESTING.md §5), with iPad emulation: pan and zoom with two fingers,
// drag-place a truss including joining onto a member's span, delete with the Erase tool, undo // M19a revision
// and redo; the design and the cost display stay consistent throughout.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, cost, design, openLevel, toScreen, useTestBuild } from '../support/game';
import type { Vec2 } from '../support/hook';
import { Fingers, IPAD, IPAD_LANDSCAPE } from '../support/touch';

const build = useTestBuild();
test.use(IPAD);

async function expectCostShown(page: Page) {
  const c = await cost(page);
  await expect(byTestId(page, 'hud-cost')).toHaveText(new RegExp(`\\$${c.toLocaleString('en-US')}`));
}

test('WF-12: build on a tablet', async ({ page }) => {
  await openLevel(page, build.url());
  await page.setViewportSize(IPAD_LANDSCAPE);
  const fingers = await Fingers.on(page);
  const at = (p: Vec2) => toScreen(page, p);

  // 1. Two fingers: pan, then pinch in.
  const cam0 = await page.evaluate(() => window.__bridgeTest!.getCamera());
  await fingers.gesture(
    [
      { x: 450, y: 400 },
      { x: 550, y: 400 },
    ],
    [
      { x: 400, y: 380 },
      { x: 560, y: 380 },
    ],
  );
  const cam1 = await page.evaluate(() => window.__bridgeTest!.getCamera());
  expect(cam1.zoom).toBeGreaterThan(cam0.zoom);
  expect((await design(page)).members).toHaveLength(0);
  await page.evaluate(() => window.__bridgeTest!.setCamera({ center: { x: 4, y: -1 }, zoom: 60 }));

  // 2. Drag-place a deck and a triangle with one finger.
  await byTestId(page, 'material-road').tap();
  await fingers.drag(await at({ x: 0, y: -2 }), await at({ x: 2, y: -2 }));
  await fingers.drag(await at({ x: 2, y: -2 }), await at({ x: 4, y: -2 }));
  await byTestId(page, 'material-wood').tap();
  await fingers.drag(await at({ x: 0, y: -2 }), await at({ x: 1, y: -1 }));
  await fingers.drag(await at({ x: 1, y: -1 }), await at({ x: 2, y: -2 }));
  expect((await design(page)).members).toHaveLength(4);
  await expectCostShown(page);

  // ... and join a hanger onto the middle of the first deck member: it splits there.
  await fingers.drag(await at({ x: 1, y: -1 }), await at({ x: 1.04, y: -2.03 }));
  let d = await design(page);
  expect(d.members).toHaveLength(6);
  const split = d.joints.find((j) => j.x === 1 && j.y === -2);
  expect(split, 'a joint where the hanger meets the deck').toBeDefined();
  expect(d.members.filter((m) => m.a === split!.id || m.b === split!.id)).toHaveLength(3);
  await expectCostShown(page);

  // 3. Delete the hanger with the Erase tool. // M19a revision
  await byTestId(page, 'tool-erase').tap(); // M19a revision
  await fingers.tap(await at({ x: 1, y: -1.5 }));
  expect((await design(page)).members).toHaveLength(5);
  await expectCostShown(page);

  // ... and press and hold the apex, a free joint, for 0.5 s: it goes with its two members; one undo brings them back. // M19a revision
  const held = await design(page); // M19a revision
  const apex = held.joints.find((j) => j.x === 1 && j.y === -1)!; // M19a revision
  expect(held.members.filter((m) => m.a === apex.id || m.b === apex.id), 'fixture check: two members on the apex').toHaveLength(2); // M19a revision
  const finger = await at(apex); // M19a revision
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 200); // M19a revision: the hold is timed on the stopped fake clock
  await fingers.down([finger]); // M19a revision
  await page.clock.runFor(550); // M19a revision
  await expect.poll(async () => (await design(page)).joints.some((j) => j.id === apex.id), 'the joint goes while the finger is still down').toBe(false); // M19a revision
  await fingers.up(); // M19a revision
  await page.clock.resume(); // M19a revision
  expect((await design(page)).members, 'its members go with it, and only those').toEqual(held.members.filter((m) => m.a !== apex.id && m.b !== apex.id)); // M19a revision
  await expectCostShown(page); // M19a revision
  await byTestId(page, 'undo').tap(); // M19a revision
  await expect.poll(() => design(page), 'one undo').toEqual(held); // M19a revision
  await expectCostShown(page); // M19a revision

  // 4. Undo and redo.
  await byTestId(page, 'undo').tap();
  expect((await design(page)).members).toHaveLength(6);
  await expectCostShown(page);
  await byTestId(page, 'redo').tap();
  d = await design(page);
  expect(d.members).toHaveLength(5);
  await expectCostShown(page);
  await byTestId(page, 'undo').tap();
  await byTestId(page, 'undo').tap(); // undo the join: the deck member is whole again
  d = await design(page);
  expect(d.members).toHaveLength(4);
  expect(d.joints.find((j) => j.x === 1 && j.y === -2)).toBeUndefined();
  await expectCostShown(page);
});
