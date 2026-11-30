// M12 acceptance: drag to place, live snapping, visible snap target, Cancel, invalid release
// Revised 2026-11-30 for AC-M13-07: after a click-click placement the chain goes on from the last joint, so Esc ends it before the tap-tap placement.
// (AC-M12-01, 02, 05, 06, 07). Level m3-builder: anchors A1 (0, -2) and A2 (8, -2); camera 50 px/m.
//
// Contract: getEditor().snapTarget names what the end being placed will connect to ({ kind: 'joint' | 'member', id })
// or is null. While a click-click placement is in progress the toolbar shows data-testid="cancel-placement".
// The placement tooltip is data-testid="placement-tooltip"; messages appear in data-testid="message".
import { expect, test, type Page } from '@playwright/test';
import { byTestId, clickAt, connects, design, editor, level, memberEnds, openLevel, toScreen, useTestBuild } from '../../../support/game';
import type { Vec2 } from '../../../support/hook';
import { Fingers, IPAD } from '../../../support/touch';

const build = useTestBuild();
test.use(IPAD);

async function at(page: Page, p: Vec2) {
  return toScreen(page, p);
}

async function hover(page: Page, p: Vec2) {
  const s = await at(page, p);
  await page.mouse.move(s.x, s.y);
}

async function hasMember(page: Page, p: Vec2, q: Vec2) {
  const d = await design(page);
  const l = await level(page);
  return d.members.some((m) => connects(memberEnds(d, l, m), p, q));
}

test('AC-M12-01: drag to place, with a mouse and with a finger; click-click and tap-tap still work', async ({ page }) => {
  await openLevel(page, build.url());
  // Mouse drag A1 → (1, -1).
  const a = await at(page, { x: 0, y: -2 });
  const b = await at(page, { x: 1, y: -1 });
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(b.x, b.y, { steps: 8 });
  await page.mouse.up();
  expect((await design(page)).members).toHaveLength(1);
  expect(await hasMember(page, { x: 0, y: -2 }, { x: 1, y: -1 })).toBe(true);
  expect((await editor(page)).placing).toBeNull();

  // Finger drag (1, -1) → (2, -1).
  const fingers = await Fingers.on(page);
  await fingers.drag(await at(page, { x: 1, y: -1 }), await at(page, { x: 2, y: -1 }));
  expect((await design(page)).members).toHaveLength(2);
  expect(await hasMember(page, { x: 1, y: -1 }, { x: 2, y: -1 })).toBe(true);

  // Click, click and tap, tap.
  await clickAt(page, { x: 2, y: -1 });
  await clickAt(page, { x: 3, y: -1 });
  await page.keyboard.press('Escape'); // AC-M13-07: end the chain
  await fingers.tap(await at(page, { x: 3, y: -1 }));
  await fingers.tap(await at(page, { x: 4, y: -1 }));
  expect((await design(page)).members).toHaveLength(4);
  expect(await hasMember(page, { x: 3, y: -1 }, { x: 4, y: -1 })).toBe(true);
});

test('AC-M12-02: while dragging, the end snaps live and the preview and tooltip update before release; on touch the tooltip is above-left of the finger', async ({ page }) => {
  await openLevel(page, build.url());
  const fingers = await Fingers.on(page);
  const start = await at(page, { x: 0, y: -2 });
  await fingers.down([start]);
  const near = await at(page, { x: 1.1, y: -1.05 }); // snaps to (1, -1)
  await fingers.slide([start], [near]);
  let e = await editor(page);
  expect(e.preview).toMatchObject({ to: { x: 1, y: -1 }, valid: true });
  const tip = byTestId(page, 'placement-tooltip');
  await expect(tip).toBeVisible();
  await expect(tip).toContainText('1.41 m');
  const box = (await tip.boundingBox())!;
  expect(box.x + box.width, 'left of the finger').toBeLessThanOrEqual(near.x);
  expect(box.y + box.height, 'above the finger').toBeLessThanOrEqual(near.y);

  // Too long for wood: the reason shows before release.
  const far = await at(page, { x: 3, y: -2 });
  await fingers.slide([near], [far]);
  e = await editor(page);
  expect(e.preview?.valid).toBe(false);
  await expect(tip).toContainText(/max length/i);
  await fingers.up();
});

test('AC-M12-05: the joint or member span the end will connect to is reported (and highlighted) while placing', async ({ page }) => {
  await openLevel(page, build.url());
  await clickAt(page, { x: 0, y: -2 });
  await clickAt(page, { x: 2, y: -2 });
  await page.keyboard.press('Escape'); // AC-M13-07: end the chain, so the next click starts a new placement
  const d = await design(page);
  const member = d.members[0].id;
  const joint = d.joints[0].id;
  await clickAt(page, { x: 1, y: 0 });
  const target = async () => (await editor(page)).snapTarget;
  await hover(page, { x: 1.43, y: -1.97 });
  expect(await target()).toEqual({ kind: 'member', id: member });
  await hover(page, { x: 2.05, y: -2.05 });
  expect(await target()).toEqual({ kind: 'joint', id: joint });
  await hover(page, { x: 3, y: 1 });
  expect(await target()).toBeNull();
});

test('AC-M12-06: a Cancel button appears while placing; it, or tapping the start point again, cancels', async ({ page }) => {
  await openLevel(page, build.url());
  const cancel = byTestId(page, 'cancel-placement');
  await expect(cancel).toBeHidden();
  const fingers = await Fingers.on(page);
  const start = await at(page, { x: 0, y: -2 });
  await fingers.tap(start);
  expect((await editor(page)).placing).not.toBeNull();
  await expect(cancel).toBeVisible();
  await cancel.tap();
  expect((await editor(page)).placing).toBeNull();
  await expect(cancel).toBeHidden();

  await fingers.tap(start);
  await fingers.tap(start);
  expect((await editor(page)).placing).toBeNull();
  expect((await design(page)).members).toHaveLength(0);
});

test('AC-M12-07: releasing a drag where the member is not allowed places nothing, says why and leaves nothing half done', async ({ page }) => {
  await openLevel(page, build.url());
  const fingers = await Fingers.on(page);
  await fingers.drag(await at(page, { x: 0, y: -2 }), await at(page, { x: 3, y: -2 })); // 3 m of wood: too long
  expect((await design(page)).members).toHaveLength(0);
  expect((await editor(page)).placing).toBeNull();
  await expect(byTestId(page, 'message')).toBeVisible();
  await expect(byTestId(page, 'message')).toContainText(/max length/i);
});
