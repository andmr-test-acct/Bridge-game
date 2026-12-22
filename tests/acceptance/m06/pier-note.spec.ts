// M19a revision (slice 2), 2026-12-22: the level note teaches selling with the Erase tool (AC-M19-03).
// Revised 2026-12-16 for M16b (AC-M16-11): the purchase click is below the build area.
// M6 acceptance: the level note explains the pier (AC-M6-23).
// Revised 2026-11-30 for AC-M13-08 and AC-M13-09: the note teaches selling with the Select tool and Delete, and buying the pier attaches your joint at its top (reversing the last bullet of AC-M6-23); for AC-M13-07, Esc ends the chain after placing.
// Contract: data-testid="level-note" under the toolbar in Build; messages appear in data-testid="message".
import { expect, test } from '@playwright/test';
import { byTestId, clickAt, loadFixture, openLevel, useTestBuild } from '../../support/game';
import { openApp } from '../../support/loop';

const build = useTestBuild();

test('AC-M6-23: on a level with a pier slot, the note says how to buy and sell the pier, and that a joint at its top attaches when you buy it (AC-M13-09)', async ({ page }) => {
  await openLevel(page, build.url(), loadFixture('levels/m6-valid.json')); // pier slot P1 at (6, -2), $1,500
  const note = byTestId(page, 'level-note');
  await expect(note).toBeVisible();
  await expect(note).toContainText(
    "To buy the pier ($1,500), tap or click its dashed outline. To sell it, tap it with the Erase tool, or tap it again with the Build tool. A joint you've already built at its top attaches to it when you buy it.", // M19a revision
  );

  // Hidden while a test runs.
  await byTestId(page, 'test-start').click();
  await expect(note).toBeHidden();
  await byTestId(page, 'sim-reset').click();
  await expect(note).toBeVisible();
});

test('AC-M6-23: buying the pier under one of your joints attaches it, and says so (AC-M13-08)', async ({ page }) => {
  await openLevel(page, build.url(), loadFixture('levels/m6-valid.json'));
  await page.evaluate(() => window.__bridgeTest!.setCamera({ center: { x: 6, y: -1 }, zoom: 45 }));
  // Build a wood member ending exactly where the pier's top will be, before buying it.
  await clickAt(page, { x: 6, y: 0 });
  await clickAt(page, { x: 6, y: -2 });
  await page.keyboard.press('Escape'); // AC-M13-07: end the chain
  const joint = (await page.evaluate(() => window.__bridgeTest!.getDesign())).joints.find((j) => j.x === 6 && j.y === -2)!;
  expect(joint).toBeDefined();
  // Revised 2026-12-16 for AC-M16-11 (M16b): with the Build tool a press inside the build area (y >= -4) starts a member; a pier is bought from its part below the build area (the slot's bottom is -6).
  await clickAt(page, { x: 6.2, y: -4.5 });
  expect((await page.evaluate(() => window.__bridgeTest!.getLevel().pierSlots))[0].bought).toBe(true);
  const message = byTestId(page, 'message');
  await expect(message).toBeVisible();
  await expect(message).toHaveText('Pier bought. Your joint at its top is now attached to it.');
  // The joint is attached: its member now ends on the pier, and the joint is gone.
  const d = await page.evaluate(() => window.__bridgeTest!.getDesign());
  expect(d.joints.some((j) => j.id === joint.id)).toBe(false);
  expect(d.members.some((m) => m.a === 'P1' || m.b === 'P1')).toBe(true);
});

test('AC-M6-23: a level without a pier shows just its description; the note is hidden on the menus', async ({ page }) => {
  await openApp(page, build.url());
  await expect(byTestId(page, 'level-note')).toBeHidden();
  await byTestId(page, 'menu-play').click();
  await expect(byTestId(page, 'level-note')).toBeHidden();
  await byTestId(page, 'level-tile').first().click();
  const note = byTestId(page, 'level-note');
  await expect(note).toBeVisible();
  await expect(note).not.toContainText(/pier/i);
  expect((await note.textContent())!.length).toBeGreaterThan(10);
});
