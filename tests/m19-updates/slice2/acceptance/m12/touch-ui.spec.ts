// M19a revision (slice 2), 2026-12-22: AC-M12-16 deletes with the Erase tool in place of the toolbar button (AC-M19-01).
// M12 acceptance: hover has a touch equivalent (AC-M12-15), and the Select tool works by touch (AC-M12-16).
// Level m4-analysis with the king post: A1 (0, 0), J1 (2, 0), J2 (2, 2), A2 (4, 0); camera 80 px/m.
import { expect, test, type Page } from '@playwright/test';
import { analysis, byTestId, design, editor, loadDesignFixture, loadFixture, openLevel, toScreen, useTestBuild } from '../../support/game';
import type { Vec2 } from '../../support/hook';
import { Fingers, IPAD } from '../../support/touch';

const build = useTestBuild();
test.use(IPAD);
const PX = 1 / 80; // metres per pixel

async function openKingPost(page: Page) {
  await openLevel(page, build.url(), loadFixture('levels/m4-analysis.json'));
  await page.evaluate(() => window.__bridgeTest!.setCamera({ center: { x: 2, y: 1 }, zoom: 80 }));
  await loadDesignFixture(page, 'm4-king-post');
}

const screen = (page: Page, p: Vec2) => toScreen(page, p);

test('AC-M12-15: tapping a member shows its force tooltip; tapping empty space dismisses it', async ({ page }) => {
  await openKingPost(page);
  await byTestId(page, 'analysis-toggle').tap();
  await byTestId(page, 'tool-select').tap();
  const fingers = await Fingers.on(page);
  await fingers.tap(await screen(page, { x: 2, y: 1 })); // the hanger M5
  const tip = byTestId(page, 'member-tooltip');
  await expect(tip).toBeVisible();
  const m5 = (await analysis(page)).members.find((m) => m.id === 'M5')!;
  await expect(tip).toContainText(`${Math.abs(m5.force).toFixed(1)} kN`);
  await fingers.tap(await screen(page, { x: 3.5, y: 2.5 }));
  await expect(tip).toBeHidden();
});

test('AC-M12-16: by touch, the Select tool selects joints and members with the touch radii, drags joints and deletes', async ({ page }) => {
  await openKingPost(page);
  await byTestId(page, 'tool-select').tap();
  const fingers = await Fingers.on(page);

  // A joint, tapped 25 px away.
  await fingers.tap(await screen(page, { x: 2 + 25 * PX, y: 2 }));
  expect((await editor(page)).selection).toEqual({ kind: 'joint', id: 'J2' });

  // Drag J2 up 1 m: valid, so it moves.
  await fingers.drag(await screen(page, { x: 2, y: 2 }), await screen(page, { x: 2, y: 3 }));
  expect((await design(page)).joints.find((j) => j.id === 'J2')).toMatchObject({ x: 2, y: 3 });

  // Drag it too far (members over their maximum length): it stays, and the reason is shown.
  await fingers.drag(await screen(page, { x: 2, y: 3 }), await screen(page, { x: 2, y: 4.9 }));
  expect((await design(page)).joints.find((j) => j.id === 'J2')).toMatchObject({ x: 2, y: 3 });
  await expect(byTestId(page, 'message')).toBeVisible();

  // A member, tapped 15 px away, then removed with the Erase tool. // M19a revision
  await fingers.tap(await screen(page, { x: 1, y: 15 * PX }));
  expect((await editor(page)).selection).toEqual({ kind: 'member', id: 'M1' });
  await byTestId(page, 'tool-erase').tap(); // M19a revision
  await fingers.tap(await screen(page, { x: 1, y: 15 * PX })); // M19a revision
  expect((await design(page)).members.map((m) => m.id)).not.toContain('M1');
});
