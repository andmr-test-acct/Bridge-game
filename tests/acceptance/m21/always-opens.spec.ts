import { openFreeBuild } from '../../support/free-build';
// M21 acceptance: the game always starts, and every level always opens (AC-M21-02).
//
// Contract (docs/acceptance/M21-save-resilience.md): a seeded `localStorage`; data-testid="storage-notice" for the words;
// a level with a damaged saved bridge opens empty with its toolbar, hud-cost $0 and Undo off.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, cost, design, placeMember, useTestBuild } from '../../support/game';
import { screen } from '../../support/loop';
import { notice, openById, pageErrors, seed, start, leaveLevel, WORDS } from './support/browser';
import { GOOD, record, save, UNKNOWN_JOINT } from './support/saves';

const build = useTestBuild();

test('AC-M21-02: with `last: {}` on First crossing and no star, the opening works and Play leads to level 1', async ({ page }) => {
  const errors = pageErrors(page);
  await seed(page, save({ 'first-crossing': record(0, {}) }));
  await page.setViewportSize({ width: 1024, height: 700 });
  await page.goto(build.url());
  await expect(byTestId(page, 'menu-play'), 'the opening shows its working buttons').toContainText('Build'); // Revised 2026-12-29 (M27 slice B)
  await expect(byTestId(page, 'menu-sandbox')).toBeVisible();
  await byTestId(page, 'menu-play').click();
  await openById(page, 'first-crossing');
  await expect(byTestId(page, 'test-start')).toBeVisible();
  expect((await design(page)).members).toEqual([]);
  await expect(notice(page)).toHaveText(WORDS.bridge);
  expect(errors).toEqual([]);
});

/** The level (or the sandbox) is open and empty, with its toolbar. */
async function expectOpenAndEmpty(page: Page) {
  await expect(byTestId(page, 'test-start'), 'the toolbar is there').toBeVisible();
  await expect(byTestId(page, 'undo')).toBeVisible();
  await expect(byTestId(page, 'undo')).toBeDisabled();
  const d = await design(page);
  expect([d.joints, d.members]).toEqual([[], []]);
  expect(await cost(page)).toBe(0);
  await expect(byTestId(page, 'hud-cost')).toContainText('$0');
}

/** Lay one road piece from the left anchor, start a test and go back to building. */
async function buildAndTest(page: Page) {
  const left = (await page.evaluate(() => window.__bridgeTest!.getLevel().anchors))[0];
  await placeMember(page, { x: left.x, y: left.y }, { x: left.x + 2, y: left.y });
  expect((await design(page)).members).toHaveLength(1);
  await byTestId(page, 'test-start').click();
  await expect(byTestId(page, 'sim-bar')).toBeVisible();
  await byTestId(page, 'sim-reset').click();
  await expect(byTestId(page, 'sim-bar')).toBeHidden();
}

const CASES = [
  { where: 'a level with stars', id: 'wider-gap', levels: { 'first-crossing': record(2), 'wider-gap': record(2, UNKNOWN_JOINT) }, words: WORDS.bridgeStars },
  { where: 'a level with no star', id: 'first-crossing', levels: { 'first-crossing': record(0, UNKNOWN_JOINT) }, words: WORDS.bridge },
  { where: 'the sandbox', id: null, levels: { sandbox: record(0, UNKNOWN_JOINT) }, words: WORDS.bridge },
] as const;

const openCase = async (page: Page, id: string | null) => {
  if (id) await openById(page, id);
  else {
    await openFreeBuild(page);
    await expect.poll(() => screen(page)).toBe('build');
  }
};

for (const c of CASES) {
  // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
  test(`AC-M21-02: a saved piece on an unknown joint, on ${c.where}: it opens empty with its toolbar, and you can build, test, leave and come back`, async ({ page }) => {
    const errors = pageErrors(page);
    await seed(page, save(c.levels));
    await start(page, build.url());
    await openCase(page, c.id);
    await expectOpenAndEmpty(page);
    await buildAndTest(page);
    await leaveLevel(page);
    if (!c.id) await expect(byTestId(page, 'main-menu')).toBeVisible();
    await openCase(page, c.id);
    expect((await design(page)).members, 'what you built is still there').toHaveLength(1);
    await page.reload();
    await expect(byTestId(page, 'main-menu')).toBeVisible();
    await openCase(page, c.id);
    expect((await design(page)).members, 'and after a reload').toHaveLength(1);
    expect(errors).toEqual([]);
  });

  // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
  test(`AC-M21-02: on ${c.where}, the notice says so, and goes when you change the design`, async ({ page }) => {
    await seed(page, save(c.levels));
    await start(page, build.url());
    await openCase(page, c.id);
    await expect(notice(page)).toHaveText(c.words);
    const left = (await page.evaluate(() => window.__bridgeTest!.getLevel().anchors))[0];
    await placeMember(page, { x: left.x, y: left.y }, { x: left.x + 2, y: left.y });
    await expect(notice(page)).toBeHidden();
  });

  // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
  test(`AC-M21-02: on ${c.where}, the notice goes when you leave the level`, async ({ page }) => {
    await seed(page, save(c.levels));
    await start(page, build.url());
    await openCase(page, c.id);
    await expect(notice(page)).toBeVisible();
    await leaveLevel(page);
    await expect(notice(page)).toBeHidden();
  });
}

test("AC-M21-02: the level's stars still show on its card", async ({ page }) => {
  const errors = pageErrors(page);
  await seed(page, save({ 'first-crossing': record(3, {}), 'wider-gap': record(2, GOOD) }));
  await start(page, build.url());
  await byTestId(page, 'menu-play').click();
  const tile = (id: string) => page.locator(`[data-testid="level-tile"][data-level-id="${id}"]`);
  await expect(tile('first-crossing')).toHaveAttribute('data-stars', '3');
  await expect(tile('wider-gap')).toHaveAttribute('data-stars', '2');
  await openById(page, 'first-crossing');
  await expect(byTestId(page, 'levels-button'), 'the toolbar is there').toBeVisible();
  await leaveLevel(page);
  await expect(tile('first-crossing')).toHaveAttribute('data-stars', '3');
  expect(errors).toEqual([]);
});
