// M19a revision (slice 2), 2026-12-22: AC-M3-24 uses the Erase tool in place of the Delete button (AC-M19-03).
// M19a revision, 2026-12-22 (AC-M19-04): the builder fixture (gridSpacing 1) now opens on 0.5 m, so AC-M3-16's cycle starts there.
// M3 acceptance: deleting, dragging and grid size.
import { expect, test } from '@playwright/test';
import { byTestId, clickAt, design, dragFromTo, editor, jointAt, openLevel, placeMember, useTestBuild } from '../../support/game';

const build = useTestBuild();

test.beforeEach(async ({ page }) => {
  await openLevel(page, build.url());
  await byTestId(page, 'material-wood').click();
});

test('AC-M3-13: deleting a member removes it and any joint left unconnected', async ({ page }) => {
  await placeMember(page, { x: 0, y: 0 }, { x: 1, y: 0 });
  await placeMember(page, { x: 1, y: 0 }, { x: 2, y: 0 });
  await byTestId(page, 'tool-select').click();
  await clickAt(page, { x: 0.5, y: 0 });
  expect((await editor(page)).selection?.kind).toBe('member');
  await page.keyboard.press('Delete');

  const d = await design(page);
  expect(d.members).toHaveLength(1);
  expect(jointAt(d, { x: 0, y: 0 }), 'orphan joint removed').toBeUndefined();
  expect(jointAt(d, { x: 1, y: 0 }), 'still-connected joint kept').toBeDefined();
  expect(d.joints).toHaveLength(2);
});

test('AC-M3-14: deleting a joint removes it and every member connected to it', async ({ page }) => {
  await placeMember(page, { x: 0, y: 0 }, { x: 1, y: 0 });
  await placeMember(page, { x: 1, y: 0 }, { x: 2, y: 0 });
  await placeMember(page, { x: 1, y: 0 }, { x: 1, y: 1 });
  await placeMember(page, { x: 2, y: 0 }, { x: 2, y: 1 }); // not connected to (1,0)
  await byTestId(page, 'tool-select').click();
  await clickAt(page, { x: 1, y: 0 });
  expect((await editor(page)).selection?.kind).toBe('joint');
  await page.keyboard.press('Delete');

  const d = await design(page);
  expect(jointAt(d, { x: 1, y: 0 })).toBeUndefined();
  expect(d.members).toHaveLength(1);
  expect(jointAt(d, { x: 2, y: 0 })).toBeDefined();
  expect(jointAt(d, { x: 2, y: 1 })).toBeDefined();
});

test('AC-M3-15: dragging a joint snaps it to the grid and its members follow', async ({ page }) => {
  await placeMember(page, { x: 0, y: 0 }, { x: 1, y: 0 });
  await placeMember(page, { x: 1, y: 0 }, { x: 2, y: 0 });
  await byTestId(page, 'tool-select').click();
  await dragFromTo(page, { x: 1, y: 0 }, { x: 1.1, y: 0.95 }); // snaps to (1,1)

  const d = await design(page);
  expect(jointAt(d, { x: 1, y: 1 }, 0), 'joint snapped exactly to (1,1)').toBeDefined();
  expect(jointAt(d, { x: 1, y: 0 })).toBeUndefined();
  for (const m of d.members) expect(m.length).toBeCloseTo(Math.SQRT2, 9);
});

test('AC-M3-15: a drop that would make a member too long puts the joint back', async ({ page }) => {
  await placeMember(page, { x: 0, y: 0 }, { x: 1, y: 0 });
  await byTestId(page, 'tool-select').click();
  const before = await design(page);
  await dragFromTo(page, { x: 1, y: 0 }, { x: 3, y: 0 }); // 3 m > wood max 2 m
  expect(await design(page)).toEqual(before);
});

test('AC-M3-15: a drop outside the build area puts the joint back', async ({ page }) => {
  await byTestId(page, 'grid-size').click(); // 0.5 m
  await placeMember(page, { x: 1, y: 2 }, { x: 2, y: 2 });
  await byTestId(page, 'tool-select').click();
  const before = await design(page);
  await dragFromTo(page, { x: 1, y: 2 }, { x: 1, y: 3.5 }); // y > 3, member would be 1.80 m (fine)
  expect(await design(page)).toEqual(before);
});

test('AC-M3-24: the Erase tool is the on-screen way to delete: the Delete button is gone, a click removes a member, and an anchor can’t be deleted', async ({ page }) => { // M19a revision (AC-M19-03)
  await expect(byTestId(page, 'delete'), 'no Delete button').toHaveCount(0); // M19a revision
  await placeMember(page, { x: 0, y: -2 }, { x: 1, y: -1 }); // from anchor A1
  await placeMember(page, { x: 1, y: -1 }, { x: 2, y: -1 });

  await byTestId(page, 'tool-select').click();
  await clickAt(page, { x: 0, y: -2 });
  expect((await editor(page)).selection?.id).toBe('A1');
  await page.keyboard.press('Delete'); // M19a revision
  expect((await design(page)).members, 'anchors cannot be deleted').toHaveLength(2); // M19a revision

  await byTestId(page, 'tool-erase').click(); // M19a revision
  await clickAt(page, { x: 1.5, y: -1 }); // M19a revision
  const d = await design(page); // M19a revision
  expect(d.members).toHaveLength(1); // M19a revision
  expect(jointAt(d, { x: 2, y: -1 }), 'the orphan joint goes too').toBeUndefined(); // M19a revision
});
test('AC-M3-16: grid size cycles 0.5 → 0.25 → 1 → 0.5 m and new points snap to it', async ({ page }) => { // M19a revision
  const sizes: number[] = [(await editor(page)).gridSize];
  for (let i = 0; i < 3; i++) {
    await byTestId(page, 'grid-size').click();
    sizes.push((await editor(page)).gridSize);
  }
  expect(sizes).toEqual([0.5, 0.25, 1, 0.5]); // M19a revision

  for (let i = 0; i < 3 && (await byTestId(page, 'grid-size').textContent()) !== 'Grid 0.25 m'; i++) await byTestId(page, 'grid-size').click(); // M19a revision
  await expect(byTestId(page, 'grid-size')).toHaveText('Grid 0.25 m'); // M19a revision
  await placeMember(page, { x: 0.27, y: 0.6 }, { x: 1.1, y: 0.6 });
  const d = await design(page);
  expect(jointAt(d, { x: 0.25, y: 0.5 }, 0)).toBeDefined();
  expect(jointAt(d, { x: 1, y: 0.5 }, 0)).toBeDefined();
});
