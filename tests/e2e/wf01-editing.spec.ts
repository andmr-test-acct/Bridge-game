// M19a revision (slice 2), 2026-12-22: the journey also removes a member with the Erase tool (AC-M19-01).
// WF-01 Editing session (docs/TESTING.md §5): place members with grid snap,
// switch materials, use the mirror tool, change a material, drag a joint,
// delete, then undo and redo the whole session. Design and HUD stay
// consistent throughout.
import { expect, test, type Page } from '@playwright/test';
import { MATERIALS } from '../../src/core/materials'; // M19a revision
import { byTestId, clickAt, cost, design, dragFromTo, editor, jointAt, openLevel, placeMember, useTestBuild } from '../support/game';
import { setGrid } from '../support/grid'; // M20a revision

const build = useTestBuild();
const money = (n: number) => `$${n.toLocaleString('en-US')}`;

async function expectHudConsistent(page: Page) {
  const d = await design(page);
  await expect(byTestId(page, 'hud-cost')).toHaveText(money(await cost(page)));
  await expect(byTestId(page, 'hud-members')).toHaveText(String(d.members.length));
}

test('WF-01: editing session with snap, materials, mirror, drag, delete and full undo/redo', async ({ page }) => {
  await openLevel(page, build.url());
  await expectHudConsistent(page);

  // Road deck from the left anchor, then mirrored deck sections meeting in the middle.
  await byTestId(page, 'material-road').click();
  await placeMember(page, { x: 0, y: -2 }, { x: 2, y: -2 });
  await expectHudConsistent(page);
  await byTestId(page, 'mirror-toggle').click();
  await placeMember(page, { x: 2, y: -2 }, { x: 4, y: -2 }); // + (6,-2)–(4,-2)
  await expectHudConsistent(page);

  // Wood diagonals, mirrored.
  await byTestId(page, 'material-wood').click();
  await placeMember(page, { x: 0, y: -2 }, { x: 1, y: -1 }); // + (8,-2)–(7,-1)
  await byTestId(page, 'mirror-toggle').click();
  await placeMember(page, { x: 1, y: -1 }, { x: 2, y: -2 });
  await expectHudConsistent(page);

  let d = await design(page);
  expect(d.members).toHaveLength(6);
  expect(d.members.filter((m) => m.material === 'road')).toHaveLength(3);
  expect(jointAt(d, { x: 4, y: -2 }), 'mirrored halves share the centre joint').toBeDefined();
  expect(jointAt(d, { x: 7, y: -1 })).toBeDefined();

  // Change one diagonal to road.
  await byTestId(page, 'tool-select').click();
  await clickAt(page, { x: 1.5, y: -1.5 });
  await byTestId(page, 'material-road').click();
  d = await design(page);
  expect(d.members.filter((m) => m.material === 'road')).toHaveLength(4);
  await expectHudConsistent(page);

  // Drag the apex joint on a finer grid.
  await setGrid(page, 0.25); // M20a revision
  await dragFromTo(page, { x: 1, y: -1 }, { x: 1.05, y: -0.45 });
  d = await design(page);
  expect(jointAt(d, { x: 1, y: -0.5 }, 0)).toBeDefined();
  await expectHudConsistent(page);

  // Delete the right-hand deck section.
  await clickAt(page, { x: 5, y: -2 });
  expect((await editor(page)).selection?.kind).toBe('member');
  await page.keyboard.press('Delete');
  expect((await design(page)).members).toHaveLength(5);
  await expectHudConsistent(page);

  // Erase the mirrored diagonal on the right: one click, one member. // M19a revision
  const beforeErase = { design: await design(page), cost: await cost(page) }; // M19a revision
  await byTestId(page, 'tool-erase').click(); // M19a revision
  await clickAt(page, { x: 7.5, y: -1.5 }); // M19a revision
  const erased = await design(page); // M19a revision
  expect(erased.members, 'one member gone').toHaveLength(4); // M19a revision
  expect(beforeErase.design.members.filter((m) => !erased.members.some((n) => n.id === m.id)).map((m) => m.material)).toEqual(['wood']); // M19a revision
  expect(jointAt(erased, { x: 7, y: -1 }), 'and its joint, left with no member').toBeUndefined(); // M19a revision
  expect(Math.abs(beforeErase.cost - (await cost(page)) - Math.SQRT2 * MATERIALS.wood.costPerMetre), 'its cost comes off').toBeLessThanOrEqual(1); // M19a revision
  await expectHudConsistent(page); // M19a revision

  // Undo the whole session, then redo it.
  const final = await design(page);
  const finalCost = await cost(page);
  let undos = 0;
  while ((await editor(page)).canUndo) {
    await page.keyboard.press('Control+z');
    undos++;
    await expectHudConsistent(page);
    expect(undos).toBeLessThan(20);
  }
  expect(undos).toBe(8); // M19a revision: the Erase click is one more step
  expect(await design(page)).toMatchObject({ joints: [], members: [] }); // getDesign() also reports origin (M8)
  await expect(byTestId(page, 'hud-cost')).toHaveText('$0');

  for (let i = 0; i < undos; i++) await page.keyboard.press('Control+y');
  expect(await design(page)).toEqual(final);
  expect(await cost(page)).toBe(finalCost);
  await expectHudConsistent(page);
  await expect(byTestId(page, 'redo')).toBeDisabled();
});
