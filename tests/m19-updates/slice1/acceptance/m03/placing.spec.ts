// M19a revision, 2026-12-22 (AC-M19-04): levels open on 0.5 m, so AC-M3-02 sets 0.25 m by reading the button.
// M3 acceptance: placing members (docs/acceptance/M03-builder.md).
import { expect, test } from '@playwright/test';
import {
  byTestId,
  clickAt,
  design,
  editor,
  expectDesignUnchanged,
  jointAt,
  level,
  memberEnds,
  moveTo,
  openLevel,
  placeMember,
  toScreen,
  useTestBuild,
} from '../../support/game';

const build = useTestBuild();

test.beforeEach(async ({ page }) => {
  await openLevel(page, build.url());
});

test('AC-M3-01: clicking two grid points places one wood member between two new joints', async ({ page }) => {
  await byTestId(page, 'material-wood').click();
  await placeMember(page, { x: 0, y: 0 }, { x: 2, y: 0 });

  const d = await design(page);
  expect(d.members).toHaveLength(1);
  expect(d.joints).toHaveLength(2);
  expect(d.members[0].material).toBe('wood');
  expect(d.members[0].length).toBeCloseTo(2, 9);
  expect(jointAt(d, { x: 0, y: 0 }, 0), 'joint exactly on (0,0)').toBeDefined();
  expect(jointAt(d, { x: 2, y: 0 }, 0), 'joint exactly on (2,0)').toBeDefined();
  expect((await editor(page)).placing, 'placement ends after the second click').toBeNull();
});

test('AC-M3-02: a click within the snap distance of an existing joint reuses it', async ({ page }) => {
  await byTestId(page, 'material-wood').click();
  await placeMember(page, { x: 0, y: 0 }, { x: 2, y: 0 });
  // Fine grid, so plain grid snapping would land on (2.25, 0.25), not on the joint.
  for (let i = 0; i < 3 && (await byTestId(page, 'grid-size').textContent()) !== 'Grid 0.25 m'; i++) await byTestId(page, 'grid-size').click(); // M19a revision
  expect((await editor(page)).gridSize).toBe(0.25);

  const near = { x: 2.14, y: 0.13 }; // ≈ 9.6 px from (2,0) at 50 px/m: inside the 12 px snap distance
  await placeMember(page, near, { x: 2, y: 1.5 }); // start near the joint
  await placeMember(page, { x: 1, y: 1 }, near); // end near the joint

  const d = await design(page);
  expect(d.members).toHaveLength(3);
  const at = d.joints.filter((j) => Math.hypot(j.x - 2, j.y) < 0.3);
  expect(at, 'exactly one joint at/near (2,0)').toHaveLength(1);
  const id = at[0].id;
  expect(d.members.filter((m) => m.a === id || m.b === id)).toHaveLength(3);
});

test('AC-M3-03: an over-length preview is invalid, explains why, and cannot be placed', async ({ page }) => {
  await byTestId(page, 'material-wood').click();
  await byTestId(page, 'grid-size').click(); // 0.5 m grid so 2.5 m is a grid point
  await clickAt(page, { x: 0, y: 0 });
  await moveTo(page, { x: 2.5, y: 0 });

  await expect.poll(async () => (await editor(page)).preview?.valid).toBe(false);
  expect((await editor(page)).preview?.reason).toContain('Max length 2.0 m');
  await expect(byTestId(page, 'placement-tooltip')).toBeVisible();
  await expect(byTestId(page, 'placement-tooltip')).toContainText('Max length 2.0 m');

  await clickAt(page, { x: 2.5, y: 0 });
  expect((await design(page)).members).toHaveLength(0);
});

test('AC-M3-04: joints outside the build area are rejected', async ({ page }) => {
  await byTestId(page, 'material-wood').click();
  const before = await design(page);

  // Starting outside (build area is x -1..9, y -3..3).
  await clickAt(page, { x: -2, y: 0 });
  expect((await editor(page)).placing).toBeNull();
  await expectDesignUnchanged(page, before);

  // Ending outside.
  await byTestId(page, 'grid-size').click(); // 0.5 m
  await clickAt(page, { x: 0, y: 2.5 });
  await moveTo(page, { x: 0, y: 3.5 });
  await expect.poll(async () => (await editor(page)).preview?.valid).toBe(false);
  expect((await editor(page)).preview?.reason ?? '').toMatch(/build area/i);
  await clickAt(page, { x: 0, y: 3.5 });
  await page.keyboard.press('Escape');
  await expectDesignUnchanged(page, before);
});

test('AC-M3-05: duplicate and zero-length members are rejected', async ({ page }) => {
  await byTestId(page, 'material-wood').click();
  await placeMember(page, { x: 0, y: 0 }, { x: 1, y: 0 });
  const before = await design(page);

  await placeMember(page, { x: 0, y: 0 }, { x: 1, y: 0 });
  await page.keyboard.press('Escape');
  await placeMember(page, { x: 1, y: 0 }, { x: 0, y: 0 });
  await page.keyboard.press('Escape');
  await expectDesignUnchanged(page, before);

  await placeMember(page, { x: 2, y: 1 }, { x: 2, y: 1 });
  await page.keyboard.press('Escape');
  await expectDesignUnchanged(page, before);
});

test('AC-M3-06: Esc cancels a placement in progress', async ({ page }) => {
  await byTestId(page, 'material-wood').click();
  const before = await design(page);
  await clickAt(page, { x: 0, y: 0 });
  expect((await editor(page)).placing).not.toBeNull();
  await page.keyboard.press('Escape');
  expect((await editor(page)).placing).toBeNull();
  await expectDesignUnchanged(page, before);
});

test('AC-M3-07: members connect to anchors, and anchors cannot be moved or deleted', async ({ page }) => {
  await byTestId(page, 'material-wood').click();
  await placeMember(page, { x: 0, y: -2 }, { x: 1, y: -1 }); // from anchor A1
  const d = await design(page);
  const l = await level(page);
  expect(d.members).toHaveLength(1);
  expect([d.members[0].a, d.members[0].b]).toContain('A1');
  expect(d.joints, 'the anchor is not duplicated as a joint').toHaveLength(1);
  expect(memberEnds(d, l, d.members[0])).toContainEqual({ x: 0, y: -2 });

  await byTestId(page, 'tool-select').click();
  // Try to drag anchor A1.
  const a = await toScreen(page, { x: 0, y: -2 });
  const b = await toScreen(page, { x: -1, y: 0 });
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(b.x, b.y, { steps: 8 });
  await page.mouse.up();
  // Try to delete it.
  await clickAt(page, { x: 0, y: -2 });
  await page.keyboard.press('Delete');

  expect((await level(page)).anchors).toEqual(l.anchors);
  expect(await design(page)).toEqual(d);
});
