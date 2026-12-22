// M19a acceptance, slice 2: the Erase tool with a mouse, laptop 1280 x 720 (AC-M19-01). Touch is in erase-touch.spec.ts.
//
// Contract (docs/acceptance/M19-usability.md, AC-M19-01):
//   data-testid="tool-erase"  after "tool-select" in the toolbar, with an <svg> eraser icon, the accessible name "Erase", the title
//                             "Erase tool (E): click a piece to remove it", and aria-pressed "true" while Erase is on
//   scene canvas              its CSS cursor is an image (an eraser: `cursor: url(…) …`) while Erase is over a piece
//   tests/support/hook-m19.ts getErase(): the pieces drawn faded and how, and the hold's ring; getEditor().tool may be 'erase'
// The 0.5 s hold is timed on the page's fake clock, stopped (support/slice2-erase.ts): the press lasts exactly as long as the test says.
// Not covered, because the criterion says two things: a click on an anchor that has members at it ("an anchor … removes nothing", but
// "a short press on a joint … goes to the nearest member"). The anchor clicked here has none.
import { expect, test } from '@playwright/test';
import { byTestId, clickAt, design, editor, useTestBuild } from '../../support/game';
import { INK } from '../../support/hook-m14';
import { eraseInfo, toolInUse } from '../../support/hook-m19';
import { advance, allBut, expectNoEdit, IN_P1, jointIds, LAPTOP, memberIds, mouseDownAt, near, ON_T2, openWith, PIER, stopClock, TRUSS } from './support/slice2-erase';

const build = useTestBuild();
const SCENE = '[data-testid="scene-canvas"]';

test('AC-M19-01: Erase is a tool after Select; each click removes one member and Erase stays on, with the mirror tool on or off', async ({ page }) => {
  await openWith(page, build.url(), LAPTOP, 'first-crossing', TRUSS);
  const erase = byTestId(page, 'tool-erase');
  await expect(erase).toBeVisible();
  await expect(erase).toHaveAccessibleName('Erase');
  await expect(erase).toHaveAttribute('title', 'Erase tool (E): click a piece to remove it');
  await expect(erase.locator('svg'), 'an icon').toHaveCount(1);
  await expect(erase).toHaveAttribute('aria-pressed', 'false');
  const order = await page.locator('.toolbar button').evaluateAll((bs) => bs.map((b) => b.getAttribute('data-testid')));
  expect(order.indexOf('tool-erase'), 'straight after Select').toBe(order.indexOf('tool-select') + 1);

  await erase.click();
  await expect(erase).toHaveAttribute('aria-pressed', 'true');
  for (const id of ['tool-build', 'tool-select']) await expect(byTestId(page, id)).toHaveAttribute('aria-pressed', 'false');

  // Nothing to remove: the anchor A3 (no members here), the left bank, the sky.
  const before = await design(page);
  for (const [what, p] of [['an anchor', { x: 0, y: -2 }], ['the bank', { x: -2, y: -1.2 }], ['the sky', { x: 4, y: 3.2 }]] as const) {
    await clickAt(page, p);
    await expectNoEdit(page, before, what);
  }

  // A road member, then a wood one, without picking the tool again.
  await clickAt(page, { x: 1, y: 0 });
  expect(await memberIds(page)).toEqual(allBut(TRUSS, ['M1']));
  await clickAt(page, { x: 4, y: 1.5 });
  expect(await memberIds(page)).toEqual(allBut(TRUSS, ['M1', 'M14']));
  expect(await jointIds(page), 'every joint still has a member').toEqual(before.joints.map((j) => j.id));

  // With the mirror tool on: M13 goes, its reflection M15 stays.
  await byTestId(page, 'mirror-toggle').click();
  expect((await editor(page)).mirror, 'fixture check: the mirror tool is on').toBe(true);
  await clickAt(page, { x: 2, y: 1.5 });
  expect(await memberIds(page)).toEqual(allBut(TRUSS, ['M1', 'M14', 'M13']));
  await expect(erase).toHaveAttribute('aria-pressed', 'true');

  // Take T1's other two members: the joint left with none goes too (AC-M3-13).
  await clickAt(page, { x: 0.5, y: 0.75 });
  expect(await jointIds(page), 'T1 still has M6').toContain('T1');
  await clickAt(page, { x: 1.5, y: 0.75 });
  expect(await memberIds(page)).toEqual(allBut(TRUSS, ['M1', 'M14', 'M13', 'M5', 'M6']));
  expect(await jointIds(page), 'T1 went with its last member').not.toContain('T1');
});

test('AC-M19-01: the member under the mouse is drawn faded, with a dashed dark outline, and the cursor is an eraser', async ({ page }) => {
  await openWith(page, build.url(), LAPTOP, 'first-crossing', TRUSS);
  const cursor = () => page.locator(SCENE).evaluate((c) => getComputedStyle(c).cursor);
  const over = await near(page, { x: 4, y: 1.5 });
  await byTestId(page, 'tool-select').click();
  await page.mouse.move(over.x, over.y);
  expect(await cursor(), 'fixture check: not with Select').not.toContain('url(');

  await byTestId(page, 'tool-erase').click();
  await page.mouse.move(over.x, over.y);
  await expect.poll(async () => (await eraseInfo(page)).faded.map((f) => `${f.kind} ${f.id}`)).toEqual(['member M14']);
  const [m14] = (await eraseInfo(page)).faded;
  expect(m14.alpha, 'faded').toBeLessThan(1);
  expect(m14.alpha, 'but still there').toBeGreaterThan(0);
  expect(m14.outline?.colour.toLowerCase(), 'the toolbar’s dark ink').toBe(INK);
  expect(m14.outline?.dash.length, 'dashed').toBeGreaterThan(0);
  expect(await cursor()).toContain('url(');

  const sky = await near(page, { x: 4, y: 3.2 });
  await page.mouse.move(sky.x, sky.y);
  await expect.poll(async () => (await eraseInfo(page)).faded, 'nothing faded over the sky').toEqual([]);
  expect(await memberIds(page), 'looking removes nothing').toEqual(allBut(TRUSS, []));
});

test('AC-M19-01: a click on a bought pier sells it with its members in one undo step; a member over it wins, and an unbought slot does nothing', async ({ page }) => {
  await openWith(page, build.url(), LAPTOP, 'river-crossing', PIER);
  const start = await design(page);
  await byTestId(page, 'tool-erase').click();
  await clickAt(page, { x: 4, y: -3.2 }); // P2's slot, inside the build area
  await clickAt(page, { x: 4, y: -4.5 }); // and below it, where the Build tool would buy it
  await expectNoEdit(page, start, 'an unbought slot');

  // M7 crosses P1's column: it goes, not the pier.
  await clickAt(page, { x: 8, y: -2 });
  expect(await memberIds(page)).toEqual(allBut(PIER, ['M7']));
  const before = await design(page);

  const at = await near(page, IN_P1);
  await page.mouse.move(at.x, at.y);
  await expect.poll(async () => (await eraseInfo(page)).faded.filter((f) => f.kind !== 'joint').map((f) => `${f.kind} ${f.id}`).sort(), 'the pier and what goes with it').toEqual(['member M1', 'member M2', 'member M3', 'member M4', 'pier P1']);
  for (const f of (await eraseInfo(page)).faded) expect(f.alpha, `${f.kind} ${f.id}`).toBeLessThan(1);

  await page.mouse.click(at.x, at.y);
  expect(await memberIds(page)).toEqual(['M5', 'M6', 'M8']);
  const bought = () => page.evaluate(() => window.__bridgeTest!.getLevel().pierSlots.filter((s) => s.bought).map((s) => s.id));
  expect(await bought()).toEqual([]);
  await expect(byTestId(page, 'message')).toHaveText('The pier was sold, with 4 members attached to it. Undo brings them back.');
  expect(await toolInUse(page)).toBe('erase');
  await byTestId(page, 'undo').click();
  expect(await design(page), 'one undo').toEqual(before);
  expect(await bought()).toEqual(['P1']);
});

test('AC-M19-01: holding a free joint for 0.5 s removes it and its members in one undo step, with a ring that fills; letting go sooner is a click', async ({ page }) => {
  await openWith(page, build.url(), LAPTOP, 'first-crossing', TRUSS);
  const before = await design(page);
  await byTestId(page, 'tool-erase').click();
  // 4 px along M14 from T2: inside the joint's radius (12 px), and on M14 and no other member.
  const t2 = await near(page, { x: 3, y: 1.5 }, 4);
  await stopClock(page);

  // Just under: the ring is most of the way round, T2 and its members are faded, nothing has gone.
  await mouseDownAt(page, t2);
  await advance(page, 150);
  const early = (await eraseInfo(page)).hold;
  await advance(page, 290);
  const { faded, hold } = await eraseInfo(page);
  expect(early?.jointId).toBe('T2');
  expect(early!.progress).toBeGreaterThan(0);
  expect(hold?.jointId).toBe('T2');
  expect(hold!.progress, 'filling').toBeGreaterThan(early!.progress);
  expect(hold!.progress, 'about 440 ms of 500').toBeGreaterThan(0.7);
  expect(hold!.progress).toBeLessThan(1);
  expect(faded.map((f) => `${f.kind} ${f.id}`).sort()).toEqual(['joint T2', ...ON_T2.map((id) => `member ${id}`)].sort());
  for (const f of faded) expect(f.alpha, `${f.kind} ${f.id}`).toBeLessThan(1);
  expect(await design(page), 'nothing gone at 440 ms').toEqual(before);

  // Let go: that was a click, on the nearest member.
  await page.mouse.up();
  await advance(page, 300);
  expect(await memberIds(page)).toEqual(allBut(TRUSS, ['M14']));
  expect((await eraseInfo(page)).hold).toBeNull();
  await page.keyboard.press('Control+z');
  expect(await design(page)).toEqual(before);

  // Just over: it goes while still held. A 2 px wobble is still holding. Letting go removes nothing more.
  await mouseDownAt(page, t2);
  await advance(page, 200);
  await page.mouse.move(t2.x + 2, t2.y);
  await advance(page, 350);
  expect(await memberIds(page), 'gone by 550 ms').toEqual(allBut(TRUSS, ON_T2));
  expect(await jointIds(page)).not.toContain('T2');
  await page.mouse.up();
  await advance(page, 100);
  expect(await memberIds(page), 'letting go removes nothing more').toEqual(allBut(TRUSS, ON_T2));
  expect(await toolInUse(page)).toBe('erase');
  await page.keyboard.press('Control+z');
  expect(await design(page), 'one undo').toEqual(before);
});

test('AC-M19-01: holding an anchor or a pier’s top does nothing; holding a member or the pier removes what a click does', async ({ page }) => {
  await openWith(page, build.url(), LAPTOP, 'river-crossing', PIER);
  const before = await design(page);
  await byTestId(page, 'tool-erase').click();
  await stopClock(page);
  const hold = async (p: { x: number; y: number }) => {
    await mouseDownAt(page, await near(page, p));
    await advance(page, 400);
    const ring = (await eraseInfo(page)).hold;
    await advance(page, 300);
    await page.mouse.up();
    await advance(page, 50);
    return ring;
  };
  for (const [what, p] of [['the anchor A1', { x: 0, y: 0 }], ['P1’s top', { x: 8, y: 0 }]] as const) {
    expect(await hold(p), `${what}: no ring`).toBeNull();
    await expectNoEdit(page, before, `holding ${what}`);
  }
  expect(await hold({ x: 1, y: 0 }), 'a member: no ring').toBeNull();
  expect(await memberIds(page)).toEqual(allBut(PIER, ['M8']));
  expect(await hold(IN_P1), 'a pier: no ring').toBeNull();
  expect(await memberIds(page), 'P1 is sold with M1 to M4').toEqual(['M5', 'M6', 'M7']);
});

test('AC-M19-01: dragging never erases: not across members, not from one, and not from a joint (more than 3 px cancels the hold)', async ({ page }) => {
  await openWith(page, build.url(), LAPTOP, 'first-crossing', TRUSS);
  const before = await design(page);
  await byTestId(page, 'tool-erase').click();
  await stopClock(page);

  // From the road's first piece along to its last: a drag, not a click, so not even the first piece goes.
  const from = await near(page, { x: 1, y: 0 });
  const to = await near(page, { x: 7, y: 0 });
  await mouseDownAt(page, from);
  await page.mouse.move(to.x, to.y, { steps: 12 });
  await advance(page, 50);
  await page.mouse.up();
  await expectNoEdit(page, before, 'a drag along the road');

  const t2 = await near(page, { x: 3, y: 1.5 });
  await mouseDownAt(page, t2);
  await advance(page, 200);
  expect((await eraseInfo(page)).hold?.jointId, 'fixture check: the hold had begun').toBe('T2');
  await page.mouse.move(t2.x + 5, t2.y);
  await advance(page, 800);
  expect((await eraseInfo(page)).hold, 'the ring is gone').toBeNull();
  await page.mouse.up();
  await expectNoEdit(page, before, 'a hold that moved 5 px');
});

// On its own, so that it alone fails if the user decides otherwise: the criterion says a drag pans "as in the other tools", but today a
// left-button drag pans in neither Build nor Select (Space, the middle or right button, or two fingers do). This follows its words.
test('AC-M19-01: with Erase on, a left-button drag on empty space, or one that cancels a hold, pans', async ({ page }) => {
  await openWith(page, build.url(), LAPTOP, 'first-crossing', TRUSS);
  const before = await design(page);
  await byTestId(page, 'tool-erase').click();
  for (const [what, p] of [['empty space', { x: 4, y: 3.2 }], ['a joint', { x: 3, y: 1.5 }]] as const) {
    const start = await near(page, p);
    await mouseDownAt(page, start);
    await page.mouse.move(start.x + 80, start.y + 30, { steps: 8 });
    await page.mouse.up();
    // The point that was pressed has moved with the pointer (to within the 3 px drag threshold).
    const now = await near(page, p);
    expect(Math.abs(now.x - (start.x + 80)), `${what}: moved across with the pointer`).toBeLessThanOrEqual(4);
    expect(Math.abs(now.y - (start.y + 30)), `${what}: moved down with the pointer`).toBeLessThanOrEqual(4);
    await expectNoEdit(page, before, `a drag from ${what}`);
  }
});
