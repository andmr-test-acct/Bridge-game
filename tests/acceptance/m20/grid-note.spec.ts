import { openFreeBuild } from '../../support/free-build';
// M20a acceptance: the finer grid is introduced once, where it matters (AC-M20-24, the browser half; which level gets which message is
// grid-intro.test.ts). Contract: "grid-note" is the message, inside "level-note", under the level's description.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, clickAt, editor, useTestBuild } from '../../support/game';
import { startLevelById } from '../../support/level-by-id';
import { PROGRESS_KEY } from '../../support/m18-packs';
import { contextOf, LAPTOP, MAIN_VIEWS, openToolbar, press } from './support/toolbar';
import { viewWords } from '../../support/grid'; // Revised 2026-12-24 (the View button; the user agreed)

// Revised 2026-12-29 (M27: the Stone arch's walkthrough replaces its note, so the Stone viaduct and the Tied arch stand in for the
// Stone arch and the Stone viaduct here; the user agreed)
const build = useTestBuild();
const note = (page: Page) => byTestId(page, 'grid-note');
/** The full message, exactly: the user's own words. */
const FULL = 'This level starts with a finer 0.25 m grid. You can change it under View.';
const saved = (page: Page) => page.evaluate((k) => localStorage.getItem(k), PROGRESS_KEY);
const spaced = (s: string) => s.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();

for (const view of MAIN_VIEWS) {
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M20-24: ${view.name}: the Stone viaduct’s first visit has the message, true and in view; the next visit and a reload don’t`, async ({ page }) => {
      await openToolbar(page, build.url(), 'stone-viaduct');
      const progress = await saved(page);
      await expect(note(page)).toBeVisible();
      expect(spaced((await note(page).textContent())!)).toBe(FULL);
      await expect(byTestId(page, 'level-note'), 'under the description').toContainText("Build below the road. One ston");
      const bold = await note(page).evaluate((e) => [...e.querySelectorAll('*')].filter((x) => Number(getComputedStyle(x).fontWeight) >= 600).map((x) => x.textContent!.replace(/\u00a0/g, ' ')));
      expect(bold).toEqual(['0.25 m grid', 'View']);
      const seen = await note(page).evaluate((e) => {
        const r = e.getBoundingClientRect();
        return [0.1, 0.9].every((f) => e.closest('[data-testid="level-note"]')!.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height * f)));
      });
      expect(seen, 'nothing covers it').toBe(true);
      // The button it points to is there to be seen (AC-M20-25).
      await expect(byTestId(page, 'grid-size').locator('svg')).toBeVisible();
      await expect(byTestId(page, 'grid-size')).toHaveText(viewWords(0.25));

      // It blocks nothing, and stays for the visit.
      await clickAt(page, { x: 0, y: 0 });
      expect((await editor(page)).placing, 'you can build straight away').not.toBeNull();
      await page.keyboard.press('Escape');
      await press(page, view, 'grid-size');
      await press(page, view, 'grid-0.5');
      await expect(note(page), 'still there after a change of grid').toBeVisible();
      await byTestId(page, 'levels-button').click();
      expect(await saved(page), 'the saved progress is as it was').toBe(progress);

      await startLevelById(page, 'stone-viaduct');
      await expect(byTestId(page, 'level-note'), 'fixture check: the note itself').toBeVisible();
      await expect(note(page), 'not on the next visit').toHaveCount(0);
      await page.reload();
      await byTestId(page, 'menu-play').click();
      await startLevelById(page, 'stone-viaduct');
      await expect(byTestId(page, 'level-note')).toBeVisible();
      await expect(note(page), 'nor after a reload').toHaveCount(0);
    });
  });
}

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
  test('AC-M20-24: the Tied arch has a shorter reminder, once; levels on the 0.5 m grid and the sandbox have nothing', async ({ page }) => {
    await openToolbar(page, build.url(), 'first-crossing', 'm18-stars-1-to-8-and-two-stone');
    await expect(byTestId(page, 'level-note'), 'fixture check').toBeVisible();
    await expect(note(page), 'First crossing').toHaveCount(0);
    await byTestId(page, 'levels-button').click();
    await startLevelById(page, 'railway-truss');
    await expect(byTestId(page, 'grid-size')).toHaveText(viewWords(0.5));
    await expect(note(page), 'Railway truss').toHaveCount(0);
    await byTestId(page, 'levels-button').click();
    await startLevelById(page, 'stone-viaduct');
    expect(spaced((await note(page).textContent())!)).toBe(FULL);
    await byTestId(page, 'levels-button').click();
    await startLevelById(page, 'tied-arch');
    // The exact words are for the play-test: it's short, and names the grid.
    const short = spaced((await note(page).textContent())!);
    expect(short).toContain('0.25 m grid');
    expect(short.length).toBeLessThan(FULL.length * 0.7);
    await byTestId(page, 'levels-button').click();
    await startLevelById(page, 'tied-arch');
    await expect(byTestId(page, 'level-note')).toBeVisible();
    await expect(note(page), 'once only').toHaveCount(0);
    await byTestId(page, 'levels-button').click();
    await byTestId(page, 'level-select-back').click();
    await openFreeBuild(page);
    await expect(note(page), 'the sandbox').toHaveCount(0);
  });

  test('AC-M20-24: a left rail that’s folded away opens for the message', async ({ page }) => {
    await openToolbar(page, build.url(), 'first-crossing');
    const rail = byTestId(page, 'left-rail-toggle');
    await rail.click();
    await expect(rail, 'fixture check: folded').toHaveAttribute('aria-expanded', 'false');
    await byTestId(page, 'levels-button').click();
    await startLevelById(page, 'stone-viaduct');
    await expect(rail).toHaveAttribute('aria-expanded', 'true');
    await expect(note(page)).toBeVisible();
  });

  test('AC-M20-24: with the message showing, a revealed hint still has room', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await openToolbar(page, build.url(), 'stone-viaduct');
    await byTestId(page, 'hint-button').click();
    const panel = (await byTestId(page, 'hint-panel').boundingBox())!;
    const above = (await byTestId(page, 'level-note').boundingBox())!;
    await expect(note(page)).toBeVisible();
    expect(panel.y, 'under the note').toBeGreaterThanOrEqual(above.y + above.height);
    expect(panel.y + panel.height, 'on screen').toBeLessThanOrEqual(720);
    const cut = await byTestId(page, 'hint-panel').evaluate((p) => p.scrollHeight > p.clientHeight + 1 && !['auto', 'scroll'].includes(getComputedStyle(p).overflowY));
    expect(cut, 'it fits, or it scrolls').toBe(false);
  });
});
