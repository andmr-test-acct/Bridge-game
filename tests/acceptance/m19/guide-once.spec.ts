import { openFreeBuild } from '../../support/free-build';
// M19b2 acceptance: the guide is shown once, and you can bring it back (AC-M19-19).
//
// Contract: tests/acceptance/m19/support/guide.ts. "finished" is First crossing passed, so bridge-game.guide is "done" from the
// pass. bridge-game.progress stays version 1. Revised 2026-12-23 (play-test): the welcome card.
// Guide fixes revision, 2026-12-23: after a real fall the card says the road folded, until you reload or leave.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, loadFixture, useTestBuild } from '../../support/game';
import { keepGuide } from '../../support/guide-flag';
import { hintItem, seedProgress } from '../../support/help';
import { hints, type ResultInfoM8 } from '../../support/hook-m08';
import { startLevelById } from '../../support/level-by-id';
import { openApp, result, useDesign } from '../../support/loop';
import { expectGuide, guideKey, mouseHand, openFirstCrossing, openWelcome, panel, test_, welcome } from './support/guide';
import { DONE, FOLDED_WOOD, FORCES, RETEST, ROAD, ROAD_GO_ON, TEST, WOOD } from './support/guide-texts';

const build = useTestBuild();
const fixture = (name: string) => loadFixture(`m19/${name}.json`);
const again = (page: Page) => byTestId(page, 'guide-again');

const reopen = async (page: Page, id = 'first-crossing') => {
  await byTestId(page, 'levels-button').click();
  await startLevelById(page, id);
};
const reload = async (page: Page) => {
  await page.reload();
  await openApp(page, build.url());
  await startLevelById(page, 'first-crossing');
};

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-M19-19: only First crossing shows it: not Wider gap, nor the sandbox', async ({ page }) => {
  await openFirstCrossing(page, build.url());
  await expectGuide(page, 1, ROAD);
  await reopen(page, 'wider-gap');
  await expect(byTestId(page, 'level-note'), 'fixture check: in Build').toBeVisible();
  await expect(welcome(page)).toBeHidden();
  await expect(panel(page)).toBeHidden();
  await expect(again(page)).toBeHidden();
  await page.goto(build.url());
  await openFreeBuild(page);
  await expect(byTestId(page, 'test-start'), 'fixture check: in the sandbox').toBeVisible();
  await expect(welcome(page)).toBeHidden();
  await expect(panel(page)).toBeHidden();
  await expect(again(page)).toBeHidden();
});

test('AC-M19-19: a level with a star doesn’t show it, but has "Show me the guide" under its note', async ({ page }) => {
  keepGuide(page);
  await seedProgress(page, build.url(), { 'first-crossing': { stars: 1, best: null, last: null } });
  await startLevelById(page, 'first-crossing');
  await expect(byTestId(page, 'level-note')).toBeVisible();
  await expect(panel(page)).toBeHidden();
  await expect(again(page)).toHaveText('Show me the guide'); // Revised 2026-12-23 (second play-test; the user agreed)
  const note = (await byTestId(page, 'level-note').boundingBox())!;
  const button = (await again(page).boundingBox())!;
  expect(button.y).toBeGreaterThanOrEqual(note.y + note.height - 1);
});

test('AC-M19-19: the welcome card shows only while nothing is built, and not again on a visit', async ({ page }) => {
  await openWelcome(page, build.url());
  await expect(welcome(page)).toBeVisible();
  // Not answered: it's there again next time.
  await reopen(page);
  await expect(welcome(page)).toBeVisible();
  // Placing a piece answers it, and taking the piece away doesn't bring it back on this visit.
  const hand = mouseHand(page);
  await hand.at({ x: 0, y: 0 });
  await hand.at({ x: 2, y: 0 });
  await page.keyboard.press('Escape');
  await expect(welcome(page)).toBeHidden();
  await expectGuide(page, 1, ROAD_GO_ON);
  await hand.press('undo');
  await expectGuide(page, 1, ROAD);
  await expect(welcome(page)).toBeHidden();
  // With a bridge there, a new visit goes straight to the step.
  await hand.press('lay-road');
  await reload(page);
  await expectGuide(page, 2, TEST);
  await expect(welcome(page)).toBeHidden();
});

test('AC-M19-19: "I\'ll work it out" does the same as Skip, and "Show me the guide" goes straight to the steps', async ({ page }) => {
  await openWelcome(page, build.url());
  expect(await guideKey(page), 'not set just by showing').toBeNull();
  await byTestId(page, 'guide-decline').click();
  await expect(welcome(page)).toBeHidden();
  await expect(panel(page)).toBeHidden();
  await expect(byTestId(page, 'level-note')).toBeVisible();
  expect(await guideKey(page)).toBe('done');
  await again(page).click();
  await expect(welcome(page)).toBeHidden();
  await expectGuide(page, 1, ROAD);
});

test('AC-M19-19: Skip is remembered in its own key; "Show me the guide" starts at your bridge’s step and keeps the bridge', async ({ page }) => {
  await openFirstCrossing(page, build.url());
  await expectGuide(page, 1, ROAD);
  expect(await guideKey(page), 'not set just by showing').toBeNull();
  await byTestId(page, 'guide-skip').click();
  expect(await guideKey(page)).toBe('done');
  await reload(page);
  await expect(byTestId(page, 'level-note')).toBeVisible();
  await expect(panel(page)).toBeHidden();

  await useDesign(page, fixture('one-triangle'));
  const before = await design(page);
  await again(page).click();
  await expectGuide(page, 3, WOOD);
  expect(await design(page), 'the bridge stays').toEqual(before);
});

test('AC-M19-19: leaving and returning, or reloading, picks up at the right step', async ({ page }) => {
  await openFirstCrossing(page, build.url());
  await mouseHand(page).press('lay-road');
  expect(await test_(page, mouseHand(page)), 'fixture check: fails').toBe(false);
  await byTestId(page, 'result-back').click();
  await expectGuide(page, 3, FOLDED_WOOD); // Guide fixes revision
  // The last test isn't saved: after a reload a road with no wood shows "test" again.
  await reload(page);
  expect((await design(page)).members.length, 'fixture check: the road was saved').toBe(4);
  await expectGuide(page, 2, TEST);

  await useDesign(page, fixture('one-triangle'));
  await reopen(page);
  expect((await design(page)).members.length, 'fixture check: the bridge is still there').toBe(6);
  await expectGuide(page, 3, WOOD);
});

// Unlike M19b1's Force Analysis prompt, which stays away until a reload, the guide counts an inspected piece per visit.
test('AC-M19-17: "inspected a piece" counts for this visit only: leave the level and the step is "forces" again', async ({ page }) => {
  await openFirstCrossing(page, build.url());
  await useDesign(page, fixture('joined-1.5m'));
  await expectGuide(page, 5, FORCES);
  const hand = mouseHand(page);
  await hand.press('analysis-toggle');
  await hand.look({ x: 1, y: 0 });
  await expect(byTestId(page, 'member-tooltip'), 'fixture check: inspected').toBeVisible();
  await expectGuide(page, 6, RETEST);

  await reopen(page);
  expect((await design(page)).members.length, 'fixture check: the bridge is still there').toBe(15);
  await expectGuide(page, 5, FORCES);
});

test('AC-M19-19: it isn’t a hint: hints work while it’s on, and the pass earns stars unassisted; passing finishes it', async ({ page }) => {
  await openFirstCrossing(page, build.url());
  await useDesign(page, fixture('joined-1.5m'));
  await expectGuide(page, 5, FORCES);
  expect((await hints(page)).revealed, 'the guide counts as no hint').toBe(0);
  await byTestId(page, 'hint-button').click();
  await expect(hintItem(page, 1)).toBeVisible();
  expect((await hints(page)).revealed).toBe(1);
  await expect(panel(page)).toBeVisible();

  expect(await test_(page, mouseHand(page))).toBe(true);
  await expectGuide(page, null, DONE);
  const r = (await result(page)) as ResultInfoM8;
  expect(r.assisted).toBe(false);
  expect(r.stars).toBe(3);
  expect(r.hintsUsed, 'only the one hint you asked for').toBe(1);
  expect(await guideKey(page)).toBe('done');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('bridge-game.progress')!) as { version: number });
  expect(saved.version).toBe(1);
  expect(saved, 'the flag isn’t in the progress').not.toHaveProperty('guide');

  await byTestId(page, 'result-back').click();
  await reopen(page);
  await expect(byTestId(page, 'level-note')).toBeVisible();
  await expect(panel(page)).toBeHidden();
});

test('AC-M19-19: with no storage, Skip is remembered until a reload, and nothing breaks', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException('denied', 'SecurityError');
      },
    });
  });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openFirstCrossing(page, build.url());
  await expectGuide(page, 1, ROAD);
  await byTestId(page, 'guide-skip').click();
  await reopen(page);
  await expect(byTestId(page, 'level-note')).toBeVisible();
  await expect(panel(page)).toBeHidden();
  await reload(page);
  await expect(welcome(page)).toBeVisible();
  expect(errors).toEqual([]);
});
