// M19a revision (slice 2), 2026-12-22: the Delete button is gone; the Erase tool sells the pier (AC-M19-01, 03).
// Revised 2026-12-16 for M16b (AC-M16-11): the Build tool's tap-to-sell and tap-to-buy test taps below the build area.
// Revised 2026-12-16 for M16a (the user agreed; M16-pier-placement.md, "Changes to earlier criteria" and "Frozen copies"): this file plays River crossing and Heavy river as they were before M16 (useFrozenRivers, tests/support/m16-frozen-browser.ts).
// M9 acceptance: select a bought pier with the Select tool, then Delete sells it (AC-M9-24, decision 16, added
// Revised 2026-11-30 for AC-M13-09: on a level with one pier slot the message after selling names no ID ("The pier was sold…").
// 2026-11-29 from M9 play-testing).
//
// Contract (docs/acceptance/M09-explanations.md, AC-M9-24; hook addition in tests/support/hook-m09-amend.ts):
//   With the Select tool, a click or tap inside a bought pier's block (x ± 0.5 m from bottomY up to y), away from any
//   joint (AC-M12-03 joint radius) and member (member radius), selects it: getEditor().selection is
//   { kind: 'pier', id: 'P1' }. A joint near it wins first, then a member, so the pier's top is selected as anchor
//   joint P1 (which can't be deleted). The selected block is outlined in #5a2d82 (M23 revision, AC-M23-81), 3 px wide, over the filled pier. An
//   unbought slot can't be selected (nothing selected, nothing bought). Esc, a click on empty space or selecting
//   something else clears the selection.
//   Delete, Backspace or the toolbar's "delete" button (enabled) sells it with Editor.sellPier: the pier, its members
//   and any joints left with no member go as one undo step; the cost drops by all of that; the selection clears. Undo
//   brings it all back, deep-equal; Redo sells it again. "message" then reads, also after the Build tool's tap:
//     "Pier P1 sold. Undo brings it back."                                          (no members attached)
//     "Pier P1 sold, with 1 member attached to it. Undo brings them back."          (one)
//     "Pier P1 sold, with 4 members attached to it. Undo brings them back."         (several)
//   Selecting and selling are disabled in Test mode, on the result panel and in the replay. Selling is an edit: saved
//   as the last design (AC-M6-15); with no members left the origin becomes the player's (AC-M8-07); the visit doesn't
//   end (AC-M8-23).
// Touch: iPad landscape only (decision 10).
// Hook: getEditor() (selection kind 'pier'), getLevel().pierSlots[i].bought, getDesign() (origin, M8), getCost(),
// getHints() (M8).
import { expect, test, type Page } from '@playwright/test';
import { designCost, type Design } from '../../../src/core/design';
import { anchorsWithPiers, pierCost } from '../../../src/core/level';
import { byTestId, clickAt, cost, design, toScreen, useTestBuild } from '../../support/game';
import type { Vec2 } from '../../support/hook';
import { designM8, hints } from '../../support/hook-m08';
import { editorM9b } from '../../support/hook-m09-amend';
import { hexToRgb, money, nextFrame, pixelAt, unlockAll, type DesignJson, type LevelJson } from '../../support/help';
import { openReplay } from '../../support/replay';
import { useDesign } from '../../support/loop';
import { Fingers, IPAD, IPAD_LANDSCAPE } from '../../support/touch';
import { startLevelById } from '../../support/level-by-id';
import { RIVER_CROSSING } from '../../support/level-ids';
import { frozenRiverJson, useFrozenRivers } from '../../support/m16-frozen-browser';

const build = useTestBuild();
useFrozenRivers();
const SELECTION_COLOUR = '#5a2d82'; // M23 revision (AC-M23-81; the user agreed 2026-12-26), was #ffb300
const river = (): LevelJson => frozenRiverJson();
const slotOf = (level: LevelJson) => level.pierSlots![0];

/** Inside P1's block, well away from every joint and member (the nearest member is 3 m above). */
const IN_BLOCK: Vec2 = { x: 8.3, y: -3 };
/** Revised 2026-12-16 for AC-M16-11 (M16b): the Build tool buys and sells only below the build area (y < -4); the frozen pier's bed is at -6. */
const BELOW_BUILD: Vec2 = { x: 8.3, y: -5 };
/** Empty space, in the river beside the block. */
const EMPTY_SPACE: Vec2 = { x: 4, y: -3 };

/** The reference: the pier, with four members on it (M4, M12, M16, M20). */
const FULL = (): DesignJson => structuredClone(river().reference);
/** The pier with one member on it, to a joint that has no other member. */
const ONE = (): DesignJson => ({ schemaVersion: 1, piers: ['P1'], joints: [{ id: 'J1', x: 9, y: 1 }], members: [{ id: 'M1', a: 'P1', b: 'J1', material: 'wood' }] });
/** The pier on its own. */
const BARE = (): DesignJson => ({ schemaVersion: 1, piers: ['P1'], joints: [], members: [] });

/** What selling P1 leaves, worked out here: no pier, none of its members, no joint left without a member. */
function sold(d: DesignJson): DesignJson {
  const members = d.members.filter((m) => m.a !== 'P1' && m.b !== 'P1');
  const used = new Set(members.flatMap((m) => [m.a, m.b]));
  const out: DesignJson = { ...structuredClone(d), members, joints: d.joints.filter((j) => used.has(j.id)) };
  out.piers = (d.piers ?? []).filter((p) => p !== 'P1');
  if (!out.piers.length) delete out.piers;
  return out;
}
const costOf = (level: LevelJson, d: DesignJson) => designCost(d as unknown as Design, anchorsWithPiers(level, d.piers)) + pierCost(level, d.piers);
const attached = (d: DesignJson) => d.members.filter((m) => m.a === 'P1' || m.b === 'P1').length;
const soldMessage = (n: number) => (n === 0 ? 'The pier was sold. Undo brings it back.' : `The pier was sold, with ${n} member${n === 1 ? '' : 's'} attached to it. Undo brings them back.`);

const bought = (page: Page) => page.evaluate(() => window.__bridgeTest!.getLevel().pierSlots![0].bought);
const selection = async (page: Page) => (await editorM9b(page)).selection;
const sim = (page: Page) => page.evaluate(() => window.__bridgeTest!.getSim());

/** River crossing, with a design loaded, the camera on the pier and the Select tool on. */
async function onRiver(page: Page, d: DesignJson) {
  await unlockAll(page, build.url());
  await startLevelById(page, RIVER_CROSSING);
  await useDesign(page, d);
  await page.evaluate(() => window.__bridgeTest!.setCamera({ center: { x: 8, y: -1.5 }, zoom: 40 }));
  await byTestId(page, 'tool-select').click();
  expect(await bought(page), 'fixture check: the design buys the pier').toBe(!!d.piers?.includes('P1'));
}

async function selectPier(page: Page) {
  await clickAt(page, IN_BLOCK);
  expect(await selection(page), 'the pier is selected').toEqual({ kind: 'pier', id: 'P1' });
}

// ---- Selecting it ----

test('AC-M9-24: a click inside a bought pier’s block selects it, outlined in purple; Esc, a click on empty space, or selecting something else clears it', async ({ page }) => {
  await onRiver(page, FULL());
  await page.mouse.move(2, 2);
  await nextFrame(page);
  // Just inside the block's right edge, where a 3 px outline over the edge is drawn.
  const edge = await toScreen(page, { x: 8.5, y: -3 });
  const at = { x: edge.x - 1, y: edge.y };
  const plain = await pixelAt(page, at);

  await selectPier(page);
  await expect(byTestId(page, 'delete'), 'no Delete button').toHaveCount(0); // M19a revision
  await page.mouse.move(2, 2);
  await nextFrame(page);
  const outlined = await pixelAt(page, at);
  const want = hexToRgb(SELECTION_COLOUR);
  expect(Math.max(...plain.map((c, i) => Math.abs(c - want[i]))), 'fixture check: the edge isn’t the selection colour before').toBeGreaterThan(40);
  for (let i = 0; i < 3; i++) expect(Math.abs(outlined[i] - want[i]), `the outline in ${SELECTION_COLOUR} (channel ${i}): ${outlined}`).toBeLessThanOrEqual(30);

  await page.keyboard.press('Escape');
  expect(await selection(page), 'Esc').toBeNull();
  await selectPier(page);
  await clickAt(page, EMPTY_SPACE);
  expect(await selection(page), 'a click on empty space').toBeNull();
  await selectPier(page);
  await clickAt(page, { x: 11, y: 0 }); // the middle of road member M17 (J4 to J5)
  expect(await selection(page), 'selecting something else').toEqual({ kind: 'member', id: 'M17' });
  expect(await bought(page), 'selecting sells nothing').toBe(true);
});

test('AC-M9-24: a joint or member near the click still wins: the pier’s top is anchor joint P1 (which can’t be deleted), a member along its top is the member', async ({ page }) => {
  await onRiver(page, FULL());
  const before = await design(page);
  // 0.14 m from the top (6 px at zoom 40, inside the 12 px joint radius), also inside the block.
  await clickAt(page, { x: 8.1, y: -0.1 });
  expect(await selection(page), 'the pier’s top, as a joint').toEqual({ kind: 'joint', id: 'P1' });
  await page.keyboard.press('Delete');
  expect(await bought(page)).toBe(true);
  expect(await design(page)).toEqual(before);

  // 2 px from road member M16 (P1 to J4), 18 px from the pier's top: inside the block, but the member wins.
  await clickAt(page, { x: 8.45, y: -0.05 });
  expect(await selection(page), 'the member along the top').toEqual({ kind: 'member', id: 'M16' });
});

test('AC-M9-24: an unbought slot can’t be selected: a click on its outline selects nothing and buys nothing', async ({ page }) => {
  const empty: DesignJson = { schemaVersion: 1, joints: [], members: [] };
  await onRiver(page, empty);
  const before = { cost: await cost(page), design: await design(page) };
  for (const p of [IN_BLOCK, { x: 7.5, y: -3 }, { x: 8, y: -5.9 }]) {
    await clickAt(page, p);
    expect(await selection(page), `at (${p.x}, ${p.y})`).toBeNull();
    expect(await bought(page), 'nothing bought').toBe(false);
  }
  expect(await cost(page)).toBe(before.cost);
  expect(await design(page)).toEqual(before.design);
  await page.keyboard.press('Delete'); // M19a revision
  expect(await design(page), 'nothing to delete').toEqual(before.design); // M19a revision
});

// ---- Selling it ----

for (const how of ['Delete', 'Backspace', 'the Erase tool'] as const) { // M19a revision
  test(`AC-M9-24: with the pier selected, ${how} sells it with its members and orphaned joints, as one undo step; Undo brings it back, Redo sells it again`, async ({ page }) => {
    const level = river();
    const d = ONE(); // its member's far joint J1 has no other member, so it goes too
    const after = sold(d);
    expect([attached(d), after.joints.length], 'fixture check: one member, and its joint left with none').toEqual([1, 0]);
    await onRiver(page, d);
    const before = { design: await design(page), cost: await cost(page) };
    expect(before.cost, 'fixture check: the cost as worked out here').toBe(costOf(level, d));
    await selectPier(page);
    if (how === 'the Erase tool') { // M19a revision
      await byTestId(page, 'tool-erase').click(); // M19a revision
      await clickAt(page, IN_BLOCK); // M19a revision
    } else await page.keyboard.press(how); // M19a revision

    expect(await bought(page), 'sold').toBe(false);
    const now = await design(page);
    expect(now.members, 'its member goes with it').toEqual([]);
    expect(now.joints, 'and the joint left with no member').toEqual([]);
    expect(await cost(page), 'the cost drops by the pier and its members').toBe(costOf(level, after));
    expect(before.cost - (await cost(page)), 'fixture check: at least the pier’s price').toBeGreaterThanOrEqual(slotOf(level).cost);
    await expect(byTestId(page, 'hud-cost')).toContainText(money(costOf(level, after)));
    expect(await selection(page), 'the selection is cleared').toBeNull();

    await byTestId(page, 'undo').click();
    expect(await bought(page), 'one Undo: the pier').toBe(true);
    expect(await design(page), 'one Undo: its members and joints, deep-equal').toEqual(before.design);
    expect(await cost(page)).toBe(before.cost);
    await byTestId(page, 'redo').click();
    expect(await bought(page), 'Redo sells it again').toBe(false);
    expect(await design(page)).toEqual(now);
  });
}

test('AC-M9-24: selling the reference’s pier takes its four members, and only those, in one step', async ({ page }) => {
  const level = river();
  const d = FULL();
  const after = sold(d);
  expect([attached(d), d.members.length - after.members.length, d.joints.length - after.joints.length], 'fixture check: four members on P1, no joint left bare').toEqual([4, 4, 0]);
  await onRiver(page, d);
  const before = await design(page);
  await selectPier(page);
  await page.keyboard.press('Delete');
  expect(await bought(page)).toBe(false);
  expect((await design(page)).members.map((m) => m.id)).toEqual(after.members.map((m) => m.id));
  expect(await cost(page)).toBe(costOf(level, after));
  await page.keyboard.press('Control+z');
  expect(await design(page), 'one Undo brings all four back').toEqual(before);
  expect(await bought(page)).toBe(true);
});

test('AC-M9-24: the message after selling, with no members, one member and four', async ({ page }) => {
  test.setTimeout(90_000);
  for (const d of [BARE(), ONE(), FULL()]) {
    await onRiver(page, d);
    await selectPier(page);
    await page.keyboard.press('Delete');
    expect(await bought(page)).toBe(false);
    await expect(byTestId(page, 'message'), `${attached(d)} attached`).toHaveText(soldMessage(attached(d)));
  }
  expect([soldMessage(0), soldMessage(1), soldMessage(4)], 'the criteria’s wording').toEqual([
    'The pier was sold. Undo brings it back.',
    'The pier was sold, with 1 member attached to it. Undo brings them back.',
    'The pier was sold, with 4 members attached to it. Undo brings them back.',
  ]);
});

// Decision 19: the "Pier P1 sold…" message also appears after the Build tool's tap-to-sell.
test('AC-M9-24: the Build tool’s tap, below the build area, still buys and sells the pier (AC-M6-04, AC-M16-11), and selling that way gives the same message', async ({ page }) => {
  const level = river();
  const d = FULL();
  await onRiver(page, d);
  await byTestId(page, 'tool-build').click();
  await clickAt(page, BELOW_BUILD);
  expect(await bought(page), 'the Build tool’s tap sells it').toBe(false);
  expect(await cost(page)).toBe(costOf(level, sold(d)));
  await expect(byTestId(page, 'message')).toHaveText(soldMessage(4));
  await clickAt(page, BELOW_BUILD);
  expect(await bought(page), 'and buys it again').toBe(true);
});

// ---- When it can't be selected ----

test('AC-M9-24: selecting and selling are disabled in Test mode, on the result panel and in the replay', async ({ page }) => {
  test.setTimeout(90_000);
  await onRiver(page, FULL());
  const before = await design(page);
  await selectPier(page);
  const expectNoSale = async (where: string) => {
    await expect(byTestId(page, 'delete'), `${where}: no Delete button`).toHaveCount(0); // M19a revision
    await page.keyboard.press('Delete');
    await page.keyboard.press('Backspace');
    expect(await bought(page), `${where}: still bought`).toBe(true);
    expect(await design(page), `${where}: the design`).toEqual(before);
  };

  await byTestId(page, 'test-start').click();
  await expect.poll(() => sim(page).then((x) => x?.running ?? false), 'fixture check: Test mode').toBe(true);
  await page.keyboard.press('p'); // pause, so the run doesn't end during the checks
  await expect.poll(() => sim(page).then((x) => x?.paused ?? false)).toBe(true);
  await expectNoSale('Test mode');
  await page.keyboard.press('p');
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  await expectNoSale('the result panel');
  await openReplay(page);
  await expectNoSale('the replay');
  await byTestId(page, 'replay-build').click();
  expect(await bought(page)).toBe(true);
  expect(await design(page)).toEqual(before);

  // A click on the block in Test mode selects nothing.
  await page.keyboard.press('Escape');
  expect(await selection(page), 'fixture check: nothing selected').toBeNull();
  await byTestId(page, 'test-start').click();
  await expect.poll(() => sim(page).then((x) => x?.running ?? false)).toBe(true);
  await page.keyboard.press('p');
  await clickAt(page, IN_BLOCK);
  expect((await selection(page))?.kind, 'Test mode: the pier can’t be selected').not.toBe('pier');
  await page.keyboard.press('p');
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
});

// ---- It fits M8 ----

test('AC-M9-24: selling is an edit: saved as the last design; with no members left the origin is your own; the visit goes on', async ({ page }) => {
  test.setTimeout(90_000);
  const d: DesignJson = { ...ONE(), origin: 'solution' };
  await onRiver(page, d);
  expect((await designM8(page)).origin, 'fixture check: a design from the solution').toBe('solution');
  const visit = (await hints(page)).visitAssisted;
  await selectPier(page);
  await page.keyboard.press('Delete');
  expect(await bought(page)).toBe(false);
  expect((await designM8(page)).origin, 'no members left: your own').toBe('player');
  expect((await hints(page)).visitAssisted, 'the visit doesn’t end').toBe(visit);
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe('river-crossing');
  const left = await design(page);

  // The last design (AC-M6-15): leave the level and come back.
  await byTestId(page, 'levels-button').click();
  await startLevelById(page, RIVER_CROSSING);
  expect(await design(page), 'the sold design is the last design').toEqual(left);
  expect(await bought(page)).toBe(false);
});

// ---- Touch: iPad landscape (decision 10) ----

test.describe('AC-M9-24: by touch, in iPad landscape', () => {
  test.use(IPAD);

  test('AC-M9-24: a tap anywhere on the bought block selects the pier and the Erase tool sells it; a tap on an unbought slot selects nothing', async ({ page }) => { // M19a revision
    await page.setViewportSize(IPAD_LANDSCAPE);
    const level = river();
    await onRiver(page, FULL());
    const fingers = await Fingers.on(page);
    // Near the block's corners and middle, away from the members on its top (the touch member radius is 20 px: 0.5 m).
    for (const p of [IN_BLOCK, { x: 7.6, y: -1 }, { x: 8.4, y: -5 }]) {
      await page.keyboard.press('Escape');
      await fingers.tap(await toScreen(page, p));
      expect(await selection(page), `a tap at (${p.x}, ${p.y})`).toEqual({ kind: 'pier', id: 'P1' });
    }
    await byTestId(page, 'tool-erase').tap(); // M19a revision
    await fingers.tap(await toScreen(page, IN_BLOCK)); // M19a revision
    expect(await bought(page), 'sold by touch').toBe(false);
    expect(await cost(page)).toBe(costOf(level, sold(FULL())));
    await expect(byTestId(page, 'message')).toHaveText(soldMessage(4));

    // Now the slot isn't bought: a tap on it selects nothing and buys nothing.
    await byTestId(page, 'tool-select').tap(); // M19a revision
    await fingers.tap(await toScreen(page, IN_BLOCK));
    expect(await selection(page)).toBeNull();
    expect(await bought(page)).toBe(false);
  });
});
