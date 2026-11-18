// M3 acceptance: keyboard undo/redo and the mirror tool in the browser.
import { expect, test } from '@playwright/test';
import { byTestId, connects, design, editor, level, memberEnds, openLevel, placeMember, useTestBuild } from '../../support/game';

const build = useTestBuild();

test.beforeEach(async ({ page }) => {
  await openLevel(page, build.url());
  await byTestId(page, 'material-wood').click();
});

test('AC-M3-19: Ctrl+Z undoes; Ctrl+Y and Ctrl+Shift+Z redo', async ({ page }) => {
  await placeMember(page, { x: 0, y: 0 }, { x: 1, y: 0 });
  const count = async () => (await design(page)).members.length;

  await page.keyboard.press('Control+z');
  expect(await count()).toBe(0);
  await page.keyboard.press('Control+y');
  expect(await count()).toBe(1);
  await page.keyboard.press('Control+z');
  expect(await count()).toBe(0);
  await page.keyboard.press('Control+Shift+z');
  expect(await count()).toBe(1);
  expect((await editor(page)).canRedo).toBe(false);
});

test('AC-M3-20: with the mirror tool on, the reflected member is added too', async ({ page }) => {
  await byTestId(page, 'mirror-toggle').click();
  expect((await editor(page)).mirror).toBe(true);
  await expect(byTestId(page, 'mirror-toggle')).toHaveAttribute('aria-pressed', 'true');

  await placeMember(page, { x: 1, y: 0 }, { x: 2, y: 1 });
  const d = await design(page);
  const l = await level(page);
  expect(l.mirrorAxisX).toBe(4);
  expect(d.members).toHaveLength(2);
  const ends = d.members.map((m) => memberEnds(d, l, m));
  expect(ends.some((e) => connects(e, { x: 1, y: 0 }, { x: 2, y: 1 }))).toBe(true);
  expect(ends.some((e) => connects(e, { x: 7, y: 0 }, { x: 6, y: 1 }))).toBe(true);
});
