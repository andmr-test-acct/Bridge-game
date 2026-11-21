// M6 acceptance: the level note explains the pier (AC-M6-23).
// Contract: data-testid="level-note" under the toolbar in Build; messages appear in data-testid="message".
import { expect, test } from '@playwright/test';
import { byTestId, clickAt, loadFixture, openLevel, useTestBuild } from '../../support/game';
import { openApp } from '../../support/loop';

const build = useTestBuild();

test('AC-M6-23: on a level with a pier slot, the note says how to buy and sell the pier and that it connects only once bought', async ({ page }) => {
  await openLevel(page, build.url(), loadFixture('levels/m6-valid.json')); // pier slot P1 at (6, -2), $1,500
  const note = byTestId(page, 'level-note');
  await expect(note).toBeVisible();
  await expect(note).toContainText(/tap .*dashed .*outline/i);
  await expect(note).toContainText('$1,500');
  await expect(note).toContainText(/tap it again to sell/i);
  await expect(note).toContainText(/only once it.s bought/i);

  // Hidden while a test runs.
  await byTestId(page, 'test-start').click();
  await expect(note).toBeHidden();
  await byTestId(page, 'sim-reset').click();
  await expect(note).toBeVisible();
});

test('AC-M6-23: buying the pier under one of your joints says that joint is not attached to it', async ({ page }) => {
  await openLevel(page, build.url(), loadFixture('levels/m6-valid.json'));
  await page.evaluate(() => window.__bridgeTest!.setCamera({ center: { x: 6, y: -1 }, zoom: 45 }));
  // Build a wood member ending exactly where the pier's top will be, before buying it.
  await clickAt(page, { x: 6, y: 0 });
  await clickAt(page, { x: 6, y: -2 });
  const joint = (await page.evaluate(() => window.__bridgeTest!.getDesign())).joints.find((j) => j.x === 6 && j.y === -2)!;
  expect(joint).toBeDefined();
  await clickAt(page, { x: 6.2, y: -4 }); // inside the outline: buy
  expect((await page.evaluate(() => window.__bridgeTest!.getLevel().pierSlots))[0].bought).toBe(true);
  const message = byTestId(page, 'message');
  await expect(message).toBeVisible();
  await expect(message).toContainText(joint.id);
  await expect(message).toContainText(/isn.t attached to the pier/i);
  // Nothing was connected for the player.
  const d = await page.evaluate(() => window.__bridgeTest!.getDesign());
  expect(d.joints.some((j) => j.id === joint.id)).toBe(true);
  expect(d.members.some((m) => m.a === 'P1' || m.b === 'P1')).toBe(false);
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
