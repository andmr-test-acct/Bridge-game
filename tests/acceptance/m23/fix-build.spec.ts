// Revised 2026-12-25 (M23, Clear and honest; the user agreed): one hint at a time, not hints 1 and 2 at once (AC-M23-54; clear-hints.spec.ts).
// "Help me fix it", back in Build: the tip's card and Show me a hint, on the screen (AC-M23-44, 48, 49, 50). Contract: support/fix-page.ts. When each
// comes, and what it changes, is fix-game.test.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, useTestBuild } from '../../support/game';
import { hints } from '../../support/hook-m08';
import { expectTouchable } from '../../support/touch';
import { savedRecord } from '../m17/support/engineer';
import { focused, toResult } from '../m20/support/test-run';
import { contextOf, controlBoxes, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, press, right, type Box, type View } from '../m20/support/toolbar';
import { FIX, listOf, triangles } from './support/fix';
import { failOn, goTo, levelOf, openFix, pause, rowWords, said, wrong } from './support/fix-page';
import { box, covers, cutOffIn, freeRect, inside, kNLabels, moving, openLevelAs, sceneBoxes, wait, watchLabels, words } from './support/page';
import { hintLeft } from '../../support/hint-label'; // M23 revision (AC-M23-88)

const build = useTestBuild();
const STEEL = 'stronger-stuff';
const wood = triangles(levelOf(STEEL), 1, 'wood');
const note = (page: Page) => byTestId(page, 'fix-note');
const NOTES: { id: string; design: () => unknown; words: string[] }[] = [
  { id: 'river-crossing', design: () => wrong('river-crossing'), words: rowWords('piece', 2, { list: listOf('stronger', 'taller', 'support') }) },
  { id: 'soft-ground', design: () => triangles(levelOf('soft-ground'), 1, 'wood'), words: rowWords('support', 2) },
  { id: STEEL, design: () => wood, words: rowWords('piece', 2, { list: listOf('stronger') }) },
  { id: 'cable-stays', design: () => wrong('cable-stays'), words: rowWords('slack', 2) },
];

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW] as readonly View[]) {
  test.describe(view.name, () => {
    // One device pixel to a CSS one, on the iPad too: the layout is the same, and it draws four times as fast.
    test.use({ ...contextOf(view), deviceScaleFactor: 1 });

    test(`AC-M23-48: ${view.name}: after a second fall a card at the bottom centre keeps the tip, whole, covering nothing; "Got it" closes it`, async ({ page }) => {
      test.setTimeout(90_000);
      await watchLabels(page);
      // Everywhere: the longest, and level 4, which has the least room.
      for (const n of view === LAPTOP ? NOTES : NOTES.slice(0, 2)) {
        await failOn(page, build.url(), view, n.id, n.design(), 2);
        await openFix(page, view);
        expect(await said(page), n.id).toEqual(n.words);
        await pause(page, view);
        await press(page, view, 'fix-back');
        await expect(note(page), n.id).toBeVisible();
        expect((await words(page, 'fix-note')).replace('Select a piece ', ''), n.id).toBe(`${n.words.join(' ')} ${FIX.strip.ok}`); // M23 revision (AC-M23-85)
        expect(await cutOffIn(page, 'fix-note'), n.id).toEqual([]);
        const c = await box(page, 'fix-note');
        const free = await freeRect(page);
        expect(inside(c, free), `${n.id}: in the scene`).toBe(true);
        expect(view.size.height - c.y - c.height, `${n.id}: at the bottom`).toBeLessThanOrEqual(16); // M23 revision (AC-M23-84)
        expect(Math.abs(c.x + c.width / 2 - (free.x + free.width / 2)), `${n.id}: in the middle`).toBeLessThan(0.2 * free.width);
        // What a level's card may not hide (AC-M23-04).
        const scene = await sceneBoxes(page);
        const others: [string, Box][] = [['the build area', scene.buildArea], ['the side note', await box(page, 'level-note')], ['Hide', await box(page, 'left-rail-toggle')], ...Object.entries(scene.supports), ...Object.entries(scene.tags), ...Object.entries(await controlBoxes(page)), ...(await kNLabels(page)).map((l, i): [string, Box] => [`"32 kN" ${i}`, l])];
        expect(others.filter(([, b]) => covers(c, b)).map(([name]) => name), `${n.id}: covered`).toEqual([]);
        expect(right(c)).toBeLessThanOrEqual(view.size.width);
        expect(await moving(page, ['fix-note'])).toEqual([]);
        expect(await focused(page), `${n.id}: it takes no focus`).not.toMatch(/^fix-note/);
        if (view.touch) await expectTouchable(page, note(page).locator('button'));
        await pause(page, view);
        await press(page, view, 'fix-note-ok');
        await expect(note(page), n.id).toBeHidden();
      }
    });

    test(`AC-M23-44: ${view.name}: Show me a hint, twice: Build, with hint 1, then hint 2 too, scrolled to it; no question, no hint 3, and the card stays away`, async ({ page }) => {
      test.setTimeout(60_000);
      const inView = () =>
        byTestId(page, 'hint-panel').evaluate((p) => {
          const [box, item] = [p.getBoundingClientRect(), p.querySelector('[data-testid="hint-item"][data-index="2"]')!.getBoundingClientRect()];
          // Whole, or from its first line when it's taller than the panel.
          return item.top >= box.top - 1 && (item.bottom <= Math.min(box.bottom, innerHeight) + 1 || item.top - box.top < 60);
        });
      for (const id of view === LAPTOP ? [STEEL, 'river-crossing'] : ['river-crossing']) {
        await failOn(page, build.url(), view, id, id === STEEL ? wood : wrong(id), 2);
        for (const seen of [1, 2]) {
          if (seen > 1) await pause(page, view);
          if (seen > 1) await toResult(page, view);
          await openFix(page, view);
          await pause(page, view);
          await press(page, view, 'fix-more');
          await expect(byTestId(page, 'hint-panel'), id).toBeVisible();
          await expect(byTestId(page, 'hint-item'), id).toHaveCount(seen);
        }
        await expect(byTestId(page, 'fix-panel')).toBeHidden();
        const { hints: texts } = levelOf(id) as unknown as { hints: { text: string[] } };
        const items = byTestId(page, 'hint-item');
        await expect(items, id).toHaveCount(2);
        for (const n of [0, 1]) await expect(items.nth(n)).toContainText(texts.text[n]);
        expect(await inView(), `${id}: hint 2 is in view`).toBe(true);
        await expect(byTestId(page, 'hint-confirm')).toBeHidden();
        await expect(note(page), id).toBeHidden();
        await expect(byTestId(page, 'hint-button')).toHaveText(hintLeft(2));
        expect(await hints(page)).toMatchObject({ revealed: 2 });
      }
      // Seen before, and the side panel folded: they're shown again.
      await pause(page, view);
      await press(page, view, 'left-rail-toggle');
      await expect(byTestId(page, 'hint-panel')).toBeHidden();
      await pause(page, view);
      await toResult(page, view);
      await openFix(page, view);
      await pause(page, view);
      await press(page, view, 'fix-more');
      await expect(byTestId(page, 'hint-panel')).toBeVisible();
      expect(await inView(), 'again').toBe(true);
      await expect(byTestId(page, 'hint-item')).toHaveCount(2);
    });
  });
}

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M23-44: with all four hints seen it brings back hints 1 and 2, asks nothing and turns no guide on', async ({ page }) => {
    await openLevelAs(page, build.url(), LAPTOP, STEEL, { seen: `demo,${STEEL}`, levels: { [STEEL]: savedRecord(0, null, null, 4) } });
    await page.evaluate((d) => window.__bridgeTest!.loadDesign(d), JSON.stringify(wood));
    await press(page, LAPTOP, 'hint-toggle');
    for (let i = 0; i < 2; i++) {
      if (i) await press(page, LAPTOP, 'result-back');
      await toResult(page, LAPTOP);
    }
    await openFix(page, LAPTOP);
    await press(page, LAPTOP, 'fix-more');
    await expect(byTestId(page, 'hint-item').nth(1)).toBeInViewport();
    await expect(byTestId(page, 'hint-confirm')).toBeHidden();
    expect(await hints(page)).toMatchObject({ revealed: 4, guide: 'off' });
  });

  test('AC-M23-48: the card stays while you build, hides in Force Analysis, and goes with Test; it’s read out once', async ({ page }) => {
    await failOn(page, build.url(), LAPTOP, STEEL, wood, 2);
    await openFix(page, LAPTOP);
    await press(page, LAPTOP, 'fix-back');
    await expect(note(page)).toBeVisible();
    expect(await note(page).evaluate((e) => !!e.closest('[role="status"], [aria-live="polite"]'))).toBe(true);
    const rewritten = note(page).evaluate(
      (e) =>
        new Promise<number>((done) => {
          let n = 0;
          new MutationObserver((list) => (n += list.length)).observe(e, { childList: true, characterData: true, subtree: true });
          setTimeout(() => done(n), 1_000);
        }),
    );
    for (let i = 0; i < 10; i++) {
      await page.mouse.move(700 + 20 * i, 500);
      await page.clock.runFor(150);
    }
    expect(await rewritten, 'written again').toBe(0);
    await press(page, LAPTOP, 'undo');
    await wait(page, 5_000);
    await expect(note(page), 'it stays').toBeVisible();
    await press(page, LAPTOP, 'analysis-toggle');
    await expect(note(page)).toBeHidden();
    await press(page, LAPTOP, 'analysis-toggle');
    await expect(note(page)).toBeVisible();
    await press(page, LAPTOP, 'redo');
    await press(page, LAPTOP, 'test-start');
    await expect(note(page)).toBeHidden();
    await press(page, LAPTOP, 'sim-reset');
    await expect(note(page), 'gone for good').toBeHidden();
  });

  test('AC-M23-49: with the network off, all of it works the same and saves nothing; only Show me a hint is saved, as hint 1', async ({ page }) => {
    await failOn(page, build.url(), LAPTOP, STEEL, wood, 2);
    await page.context().setOffline(true);
    const saved = () => page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
    const before = [await saved(), JSON.stringify(await design(page))];
    await openFix(page, LAPTOP);
    for (const step of ['where', 'why', 'rewatch', 'try'] as const) {
      await goTo(page, LAPTOP, step);
      if (step === 'why') await press(page, LAPTOP, 'fix-more');
      expect((await said(page)).every(Boolean), step).toBe(true);
    }
    expect([await saved(), JSON.stringify(await design(page))]).toEqual(before);
    await press(page, LAPTOP, 'fix-more');
    await expect(byTestId(page, 'hint-item')).toHaveCount(1);
    expect(JSON.stringify(await design(page)), 'the bridge is as it was').toBe(before[1]);
    expect(await saved()).not.toBe(before[0]);
    expect(await hints(page)).toMatchObject({ revealed: 1, visitAssisted: false });
  });
});
