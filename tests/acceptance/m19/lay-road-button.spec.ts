// M19a slice 2 acceptance: the Lay road button (AC-M19-06). It uses Editor.layRoad from the slice before; nothing here
// depends on the grid size a level opens on.
//
// Contract (docs/acceptance/M19-usability.md, AC-M19-06 and decisions 3 and 11):
//   data-testid="lay-road" in the toolbar, reading "Lay road", between the materials and "mirror-toggle" (M20a revision;
//   it was in the old Delete button's place). Title when enabled: "Lay Road across the gap in 2 m pieces
//   (one undo)". Disabled with any Road member on the bridge: "There's already road on the bridge. Undo or Clear to lay it
//   again." On a world-pack level (the Stone arch): "The road is part of this puzzle: lay it piece by piece." Also disabled
//   in Test mode, in the replay and in the compare view.
import { expect, test, type Page } from '@playwright/test';
import { fastForwardUntil } from '../../support/clock';
import { byTestId, cost, design, useTestBuild } from '../../support/game';
import { revealTo, showGuide } from '../../support/help';
import { useDesign } from '../../support/loop';
import { openReplay } from '../../support/replay';
import { startLevelById } from '../../support/level-by-id';
import { Fingers, IPAD, IPAD_LANDSCAPE, mid } from '../../support/touch';
import { openForToolbar } from './support/slice2-toolbar'; // M20a revision

const build = useTestBuild();

const TITLE = 'Lay Road across the gap in 2 m pieces (one undo)';
const HAS_ROAD = "There's already road on the bridge. Undo or Clear to lay it again.";
const PUZZLE = 'The road is part of this puzzle: lay it piece by piece.';

const layRoad = (page: Page) => byTestId(page, 'lay-road');
const roads = async (page: Page) => (await design(page)).members.filter((m) => m.material === 'road');

async function expectEnabled(page: Page, where: string) {
  await expect(layRoad(page), `${where}: shown`).toBeVisible();
  await expect(layRoad(page), `${where}: enabled`).toBeEnabled();
  await expect(layRoad(page), `${where}: title`).toHaveAttribute('title', TITLE);
}

test('AC-M19-06: laptop: "Lay road" sits between the materials and Mirror; on First crossing it lays 4 pieces for $800, then is disabled until Undo', async ({ page }) => {
  await openForToolbar(page, build.url(), 'laptop', 'first-crossing');
  await expect(layRoad(page)).toHaveText('Lay road');
  await expectEnabled(page, 'an empty bridge');

  // M20a revision: after the materials and before Mirror, on their row (AC-M20-17). It was beside Erase, in Delete's old place.
  const lay = (await layRoad(page).boundingBox())!;
  const cable = (await byTestId(page, 'material-cable').boundingBox())!;
  const mirror = (await byTestId(page, 'mirror-toggle').boundingBox())!;
  expect(lay.x, 'to the right of the materials').toBeGreaterThanOrEqual(cable.x + cable.width);
  expect(lay.x + lay.width, 'to the left of Mirror').toBeLessThanOrEqual(mirror.x + 0.5);
  expect(Math.abs(lay.y - cable.y), 'on their row').toBeLessThanOrEqual(0.5);

  await layRoad(page).click();
  expect(await roads(page)).toHaveLength(4);
  expect((await design(page)).members, 'road and nothing else').toHaveLength(4);
  await expect(byTestId(page, 'hud-cost')).toHaveText('$800');
  await expect(layRoad(page)).toBeDisabled();
  await expect(layRoad(page)).toHaveAttribute('title', HAS_ROAD);

  await byTestId(page, 'undo').click();
  expect((await design(page)).members, 'one undo removes all four').toHaveLength(0);
  await expectEnabled(page, 'after Undo');

  // Wood alone doesn't disable it; any one Road piece does.
  await useDesign(page, { schemaVersion: 1, joints: [{ id: 'J1', x: 1, y: 1 }], members: [{ id: 'M1', a: 'A1', b: 'J1', material: 'wood' }] });
  await expectEnabled(page, 'wood only');
  await useDesign(page, { schemaVersion: 1, joints: [{ id: 'J1', x: 2, y: 0 }], members: [{ id: 'M1', a: 'A1', b: 'J1', material: 'road' }] });
  await expect(layRoad(page), 'one hand-placed piece of road').toBeDisabled();
  await expect(layRoad(page)).toHaveAttribute('title', HAS_ROAD);
});

test('AC-M19-06: "Clear the structure" (the road is kept) leaves Lay road disabled; "Clear everything" enables it again', async ({ page }) => {
  await openForToolbar(page, build.url(), 'laptop', 'first-crossing');
  await useDesign(page, {
    schemaVersion: 1,
    joints: [{ id: 'J1', x: 2, y: 0 }, { id: 'T1', x: 1, y: 1.5 }],
    members: [
      { id: 'M1', a: 'A1', b: 'J1', material: 'road' },
      { id: 'M2', a: 'A1', b: 'T1', material: 'wood' },
    ],
  });
  await byTestId(page, 'clear-design').click();
  await byTestId(page, 'clear-confirm-structure').click();
  expect((await design(page)).members.map((m) => m.material), 'fixture check: the road was kept').toEqual(['road']);
  await expect(layRoad(page)).toBeDisabled();
  await byTestId(page, 'clear-design').click();
  await byTestId(page, 'clear-confirm-everything').click();
  expect((await design(page)).members).toHaveLength(0);
  await expectEnabled(page, 'after Clear everything');
});

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-M19-06: offered in the sandbox; on the Stone arch it is there but disabled, with the puzzle title', async ({ page }) => {
  await openForToolbar(page, build.url(), 'laptop', 'sandbox');
  await expectEnabled(page, 'the sandbox');
  await byTestId(page, 'levels-button').click(); // "Menu" in the sandbox
  await byTestId(page, 'menu-play').click();
  await startLevelById(page, 'stone-arch');
  expect((await design(page)).members, 'fixture check: no road on the arch').toHaveLength(0);
  await expect(layRoad(page)).toBeVisible();
  await expect(layRoad(page)).toBeDisabled();
  await expect(layRoad(page)).toHaveAttribute('title', PUZZLE);
});

test('AC-M19-06: disabled in Test mode and in the replay, enabled again back in Build', async ({ page }) => {
  await openForToolbar(page, build.url(), 'laptop', 'first-crossing');
  await expectEnabled(page, 'before the test'); // an empty bridge, so road on the bridge isn't why it's disabled below
  await byTestId(page, 'test-start').click();
  await expect(layRoad(page), 'M20b revision: the toolbar isn’t shown').toBeHidden();
  await expect(layRoad(page), 'Test mode').toBeDisabled();
  const panel = byTestId(page, 'result-panel');
  await fastForwardUntil(page, () => panel.isVisible());
  await expect(panel).toBeVisible({ timeout: 30_000 });
  await openReplay(page);
  await expect(layRoad(page), 'M20b revision: nor in the replay').toBeHidden();
  await expect(layRoad(page), 'the replay').toBeDisabled();
  await byTestId(page, 'replay-build').click();
  await expectEnabled(page, 'back in Build');
});

test('AC-M19-06: disabled in the compare view', async ({ page }) => {
  await openForToolbar(page, build.url(), 'laptop', 'first-crossing');
  await revealTo(page, 4);
  await showGuide(page, 'full');
  await expectEnabled(page, 'before comparing');
  if (!(await byTestId(page, 'why-compare').isVisible())) await byTestId(page, 'why-toggle').click();
  await byTestId(page, 'why-compare').click();
  await expect(byTestId(page, 'compare-view')).toBeVisible();
  await expect(layRoad(page)).toBeVisible();
  await expect(layRoad(page), 'the compare view').toBeDisabled();
  await byTestId(page, 'compare-close').click();
  await expectEnabled(page, 'compare closed');
});

test.describe('by touch', () => {
  test.use(IPAD);

  test('AC-M19-06: iPad: tapping "Lay road" on River crossing adds 8 road pieces', async ({ page }) => {
    await openForToolbar(page, build.url(), 'ipad', 'river-crossing');
    expect(page.viewportSize()).toEqual(IPAD_LANDSCAPE);
    await expectEnabled(page, 'River crossing');
    const fingers = await Fingers.on(page);
    const b = (await layRoad(page).boundingBox())!;
    await fingers.tap(mid({ x: b.x, y: b.y }, { x: b.x + b.width, y: b.y + b.height }));
    await expect.poll(async () => (await roads(page)).length).toBe(8);
    expect((await design(page)).members).toHaveLength(8);
    expect(await cost(page)).toBe(1600);
  });
});
