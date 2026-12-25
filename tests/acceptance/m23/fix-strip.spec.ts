// "Help me fix it" on the screen: the button, and the strip along the bottom (AC-M23-40, 41, 42, 46, 50). Contract: support/fix-page.ts. The words for
// every failure, and when each shows, are the logic tests' (fix-words, fix-tips, fix-game).
import { expect, test, type Page } from '@playwright/test';
import { diagnosisFixture } from '../../support/diagnosis';
import { failFixture } from '../../support/explain';
import { openFreeBuild } from '../../support/free-build';
import { byTestId, useTestBuild } from '../../support/game';
import { openApp, result, runTest, useDesign } from '../../support/loop';
import { expectTouchable } from '../../support/touch';
import { kept, RIVER } from '../m17/support/engineer';
import { openFirstCrossing } from '../m19/support/guide';
import { focused, toResult } from '../m20/support/test-run';
import { bottom, contextOf, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, press, type View } from '../m20/support/toolbar';
import { FIX, listOf, onLowerSupports, STEPS, triangles } from './support/fix';
import { again, failOn, fixState, goTo, levelOf, mustShow, openFix, pause, rowWords, said, wrong } from './support/fix-page';
import { box, cameraOf, covers, cutOffIn, inside, watchLabels } from './support/page';

const build = useTestBuild();
const STEEL = 'stronger-stuff';
const panel = (page: Page) => byTestId(page, 'fix-panel');
/** The main buttons on show, on the whole screen. */
const mains = (page: Page) => page.locator('button.primary:visible').evaluateAll((all) => all.map((e) => e.getAttribute('data-testid')));

/** The longest tip and a soft support, each on a second fall; then a piece, too dear, a cable, stone and a train. Not levels 9 and 10. */
const FALLS: { id: string; design: () => unknown; row: keyof typeof FIX.rows | null; list?: string; falls?: 2 }[] = [
  { id: RIVER, design: () => wrong(RIVER), row: 'piece', list: listOf('stronger', 'taller', 'support'), falls: 2 },
  { id: 'soft-ground', design: () => triangles(levelOf('soft-ground'), 1, 'wood'), row: 'support', falls: 2 },
  { id: STEEL, design: () => triangles(levelOf(STEEL), 1, 'wood'), row: 'piece' },
  { id: STEEL, design: () => triangles(levelOf(STEEL), 1, 'steel'), row: null },
  { id: 'cable-stays', design: () => wrong('cable-stays'), row: 'slack' },
  { id: 'stone-arch', design: () => wrong('stone-arch'), row: 'stonePulled' },
  { id: 'railway-truss', design: () => wrong('railway-truss'), row: 'road' },
];

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW] as readonly View[]) {
  test.describe(view.name, () => {
    // One device pixel to a CSS one, on the iPad too: the layout is the same, and it draws four times as fast.
    test.use({ ...contextOf(view), deviceScaleFactor: 1 });

    // In lots, so that no test runs long. The smaller laptop has the first three.
    const falls = view === LAPTOP_SMALL ? FALLS.slice(0, 3) : FALLS;
    const lots = view === LAPTOP_SMALL ? 1 : 3;
    for (let lot = 0; lot < lots; lot++)
      test(`AC-M23-41: ${view.name}: in place of the result, along the bottom, the same height on each step, whole, and covering nothing that matters (${lot + 1} of ${lots})`, async ({ page }) => {
        test.setTimeout(90_000);
        await watchLabels(page);
        for (const { id, design, row, list, falls: n = 1 } of falls.filter((_, i) => i % lots === lot)) {
          await failOn(page, build.url(), view, id, design(), n);
          const r = (await result(page))!;
          expect(r.passed, `${id}: fixture check`).toBe(false);
          await openFix(page, view);
          await expect(byTestId(page, 'result-panel'), id).toBeHidden();
          expect(await said(page), id).toEqual(row ? rowWords(row, n, { line: r.banner!, list }) : [FIX.budget.title, FIX.budget.cheaper]);
          if (row) await expect(byTestId(page, 'fix-more')).toHaveText(n === 1 ? FIX.more.where : FIX.more.hint);
          else await expect(byTestId(page, 'fix-more')).toBeHidden();
          await expect(byTestId(page, 'fix-rewatch')).toBeVisible({ visible: !!row });
          const heights: number[] = [];
          for (const step of STEPS.filter((s) => row || s !== 'rewatch')) {
            await goTo(page, view, step);
            for (const s of STEPS) if (s !== step && (row || s !== 'rewatch')) await expect(byTestId(page, `fix-${s}`)).toHaveAttribute('aria-pressed', 'false');
            const b = await box(page, 'fix-panel');
            if (step !== 'why') heights.push(b.height);
            expect(inside(b, { x: 0, y: 0, ...view.size }), `${id}, ${step}: on the screen`).toBe(true);
            expect(view.size.height - bottom(b), `${id}, ${step}: along the bottom`).toBeLessThanOrEqual(12);
            expect(await cutOffIn(page, 'fix-panel'), `${id}, ${step}`).toEqual([]);
            const hidden = (await mustShow(page, r.failure)).filter(([, x]) => covers(b, x)).map(([name]) => name);
            expect(hidden, `${id}, ${step}: covered`).toEqual([]);
            expect(await mains(page), `${id}, ${step}: the only main button`).toEqual(['fix-back']);
            if (view.touch) await expectTouchable(page, panel(page).locator('button'));
          }
          expect(Math.max(...heights) - Math.min(...heights), `${id}: heights ${heights.join()}`).toBeLessThanOrEqual(1);
          // Nothing else says Back to build: the test's own button is away.
          await expect(page.getByRole('button', { name: FIX.strip.back }), id).toHaveCount(1);
        }
      });

    test(`AC-M23-41: ${view.name}: the view moves up for a lower support; with The physics open it’s at most half the screen, and scrolls inside`, async ({ page }) => {
      test.setTimeout(60_000);
      await watchLabels(page);
      // The longest text of all: a support that pulled out (the lower one, which the strip would cover), and a truss pulled apart along the bottom.
      for (const [id, design] of [['soft-ground', onLowerSupports(levelOf('soft-ground'))], ['railway-truss', wrong('railway-truss')]] as const) {
        await failOn(page, build.url(), view, id, design);
        const { failure } = (await result(page))!;
        if (id === 'soft-ground') expect(failure!.anchorId, 'fixture check: the lower one').toBe('A3');
        const seen = async (where: string) => {
          const strip = await box(page, 'fix-panel');
          expect((await mustShow(page, failure)).filter(([, x]) => covers(strip, x) || x.y + x.height > view.size.height).map(([name]) => name), `${id}, ${where}: covered`).toEqual([]);
        };
        const before = await cameraOf(page);
        await openFix(page, view);
        await goTo(page, view, 'where');
        await seen('where');
        if (id === 'soft-ground' && !view.touch) expect((await cameraOf(page)).center.y, 'the view has moved up (the iPad has room)').toBeLessThan(before.center.y);
        await goTo(page, view, 'why');
        await expect(byTestId(page, 'fix-physics')).toBeHidden();
        await expect(byTestId(page, 'fix-more')).toHaveText(FIX.more.physics);
        await pause(page, view);
        await press(page, view, 'fix-more');
        await expect(byTestId(page, 'fix-physics')).toBeVisible();
        const b = await box(page, 'fix-panel');
        expect(b.height, id).toBeLessThanOrEqual(view.size.height / 2 + 1);
        await seen('the physics');
        // The end of the text can be reached.
        const reach = await panel(page).evaluate((e) => {
          e.scrollTop = e.scrollHeight;
          const [p, end] = [e.getBoundingClientRect(), e.querySelector('[data-testid="fix-physics"]')!.getBoundingClientRect()];
          return { over: end.bottom - p.bottom, wide: e.scrollWidth - e.clientWidth };
        });
        expect(reach.over, `${id}: the last line shows`).toBeLessThanOrEqual(1);
        expect(reach.wide, `${id}: no scrolling sideways`).toBeLessThanOrEqual(1);
      }
    });

    test(`AC-M23-40: ${view.name}: after a fall: Back to build, Help me fix it, Replay, Level select, with Help me fix it the only main button; none after a pass`, async ({ page }) => {
      await failOn(page, build.url(), view, RIVER, wrong(RIVER));
      const buttons = () => page.locator('.result-actions button:visible').evaluateAll((all) => all.map((e) => e.getAttribute('data-testid')));
      expect(await buttons()).toEqual(['result-back', 'result-fix', 'result-replay', 'result-levels']);
      expect(await mains(page)).toEqual(['result-fix']);
      await expect(byTestId(page, 'result-fix')).toHaveText(FIX.strip.name);
      expect(await cutOffIn(page, 'result-panel')).toEqual([]);
      if (view.touch) await expectTouchable(page, page.locator('.result-actions button'));
      await again(page, view);
      await useDesign(page, kept(RIVER));
      await toResult(page, view);
      expect((await result(page))!.passed, 'fixture check').toBe(true);
      await expect(byTestId(page, 'result-fix')).toBeHidden();
    });
  });
}

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));
  const wood = triangles(levelOf(STEEL), 1, 'wood');

  test('AC-M23-41: Close and Esc go back to the result as it was; a press outside, and Back to build, go to Build', async ({ page }) => {
    await failOn(page, build.url(), LAPTOP, 'soft-ground', triangles(levelOf('soft-ground'), 1, 'wood'));
    const shot = async () => ({ camera: await cameraOf(page), result: await result(page), text: await byTestId(page, 'result-panel').textContent() });
    const before = await shot();
    for (const close of [() => press(page, LAPTOP, 'fix-close'), () => page.keyboard.press('Escape')]) {
      await openFix(page, LAPTOP);
      await goTo(page, LAPTOP, 'why');
      await press(page, LAPTOP, 'fix-more');
      await close();
      await expect(panel(page)).toBeHidden();
      await expect(byTestId(page, 'result-panel')).toBeVisible();
      expect(await shot()).toEqual(before);
      expect(await fixState(page)).toBeNull();
    }
    for (const leave of [() => page.mouse.click(700, 150), () => press(page, LAPTOP, 'fix-back')]) {
      await openFix(page, LAPTOP);
      await leave();
      await expect(panel(page)).toBeHidden();
      await expect(byTestId(page, 'result-panel')).toBeHidden();
      await expect(byTestId(page, 'test-start')).toBeVisible();
      await toResult(page, LAPTOP);
    }
  });

  test('AC-M23-40: in the replay’s bar it closes the replay and opens the strip; not after a pass', async ({ page }) => {
    await failOn(page, build.url(), LAPTOP, STEEL, wood);
    await press(page, LAPTOP, 'result-replay');
    const button = byTestId(page, 'replay-bar').getByTestId('replay-fix');
    await expect(button).toHaveText(FIX.strip.name);
    expect(await cutOffIn(page, 'replay-bar')).toEqual([]);
    await button.click();
    await expect(byTestId(page, 'replay-bar')).toBeHidden();
    await expect(panel(page)).toBeVisible();
    expect((await fixState(page))!.step).toBe('try');
    await press(page, LAPTOP, 'fix-close');
    await expect(byTestId(page, 'result-panel')).toBeVisible();
    // The browser's Back leaves the level, as from any result: the replay's own entry has gone.
    await page.goBack();
    await expect(byTestId(page, 'level-select')).toBeVisible();

    await failOn(page, build.url(), LAPTOP, RIVER, kept(RIVER));
    await press(page, LAPTOP, 'result-replay');
    await expect(byTestId(page, 'replay-bar')).toBeVisible();
    await expect(byTestId(page, 'replay-fix')).toBeHidden();
  });

  test('AC-M23-40: on a custom level and in the sandbox too, without a hint button there', async ({ page }) => {
    await failFixture(page, build.url(), 'long-wood-strut');
    expect(diagnosisFixture('long-wood-strut').expect.rule, 'fixture check').toBe('buckling');
    await openFix(page, LAPTOP);
    expect(await said(page)).toEqual(rowWords('piece', 1, { line: (await result(page))!.banner! }));

    await openApp(page, build.url());
    await openFreeBuild(page);
    await useDesign(page, { schemaVersion: 1, joints: [], members: [] });
    for (const fall of [1, 2] as const) {
      expect((await runTest(page)).passed).toBe(false);
      await openFix(page, LAPTOP);
      expect(await said(page), `the sandbox, fall ${fall}`).toEqual(rowWords('gap', fall));
      if (fall === 1) await expect(byTestId(page, 'fix-more')).toHaveText(FIX.more.where);
      else await expect(byTestId(page, 'fix-more')).toBeHidden();
      await press(page, LAPTOP, 'fix-back');
    }
  });

  test('AC-M23-40: "Explain" is nowhere: not on a button, nor in a name, a title or a sentence', async ({ page }) => {
    await failOn(page, build.url(), LAPTOP, STEEL, wood);
    let read = 0;
    const look = async (where: string) => {
      const texts = await page.locator('#ui').evaluate((ui) => {
        const shown = (e: Element) => e.getClientRects().length > 0;
        const all = [...ui.querySelectorAll('*')].filter(shown);
        const own = all.flatMap((e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent!.trim()));
        return [...own, ...all.flatMap((e) => ['aria-label', 'title', 'placeholder'].map((a) => e.getAttribute(a) ?? ''))].filter(Boolean);
      });
      read += texts.length;
      expect(texts.filter((t) => /\bexplain|\bexplanation/i.test(t)), where).toEqual([]);
    };
    await look('the result');
    await openFix(page, LAPTOP);
    for (const step of STEPS) {
      await goTo(page, LAPTOP, step);
      await look(step);
    }
    await press(page, LAPTOP, 'fix-close');
    await press(page, LAPTOP, 'result-replay');
    await look('the replay');
    await press(page, LAPTOP, 'replay-build');
    await press(page, LAPTOP, 'help-button');
    await look('Help');
    expect(read, 'fixture check: words were read').toBeGreaterThan(80);
  });

  test('AC-M23-50: a named region; opened by keyboard the focus goes to Try this, and on Close back to Help me fix it; by mouse it takes none', async ({ page }) => {
    await failOn(page, build.url(), LAPTOP, STEEL, wood);
    await expect(byTestId(page, 'result-fix')).toBeVisible();
    for (const close of ['Escape', 'Enter']) {
      await byTestId(page, 'result-fix').focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('region', { name: FIX.strip.name })).toBeVisible();
      expect(await focused(page)).toBe('fix-try');
      const reached: string[] = [];
      for (let i = 0; i < 6; i++) {
        await page.keyboard.press('Tab');
        reached.push(await focused(page));
      }
      expect(reached, 'every button of the strip, by Tab').toEqual(expect.arrayContaining(['fix-where', 'fix-why', 'fix-rewatch', 'fix-back', 'fix-close', 'fix-more']));
      if (close === 'Enter') await byTestId(page, 'fix-close').focus();
      await page.keyboard.press(close);
      await expect(panel(page)).toBeHidden();
      expect(await focused(page), `closed with ${close}`).toBe('result-fix');
    }
    await page.evaluate(() => (document.activeElement as HTMLElement).blur());
    await openFix(page, LAPTOP);
    expect(await focused(page), 'by mouse').not.toMatch(/^fix/);
  });

  test('AC-M23-50: each step’s title and text are read out once', async ({ page }) => {
    await failOn(page, build.url(), LAPTOP, STEEL, wood);
    await openFix(page, LAPTOP);
    const live = byTestId(page, 'fix-title').locator('xpath=ancestor::*[@aria-live="polite" or @role="status"][1]');
    await expect(live).toHaveCount(1);
    await expect(live.getByTestId('fix-text'), 'both in the one region').toHaveCount(1);
    expect(await live.locator('button').count(), 'no button is read out with them').toBe(0);
    await live.evaluate((e) => {
      const heard: string[] = [];
      (window as unknown as { __heard: string[] }).__heard = heard;
      new MutationObserver((list) => {
        for (const m of list) for (const n of m.type === 'characterData' ? [m.target] : [...m.addedNodes]) if (n.textContent!.trim()) heard.push(n.textContent!.trim());
      }).observe(e, { childList: true, characterData: true, subtree: true });
    });
    for (const step of ['why', 'where', 'try'] as const) {
      await page.evaluate(() => void ((window as unknown as { __heard: string[] }).__heard.length = 0));
      await goTo(page, LAPTOP, step);
      // New frames, and the mouse moving, write nothing again.
      for (let i = 0; i < 5; i++) {
        await page.mouse.move(600 + 20 * i, 300);
        await page.clock.runFor(200);
      }
      const heard = await page.evaluate(() => (window as unknown as { __heard: string[] }).__heard);
      expect(heard.join(' '), step).toBe((await said(page)).join(' '));
    }
  });

  test('AC-M23-40: level 1 with its guide on: "Close! Press Help me fix it…", which is outlined; the strip has the bottom to itself, and in Build the guide’s card shows', async ({ page }) => {
    await openFirstCrossing(page, build.url(), LAPTOP.size);
    await useDesign(page, triangles(levelOf('first-crossing'), 0.5, 'wood'));
    for (const fall of [1, 2]) {
      await toResult(page, LAPTOP);
      await expect(byTestId(page, 'guide-panel')).toContainText(FIX.guide);
      await expect(byTestId(page, 'result-fix')).toHaveAttribute('data-guide', 'true');
      await openFix(page, LAPTOP);
      await expect(byTestId(page, 'fix-back'), 'the next press').toHaveAttribute('data-guide', 'true');
      const guide = byTestId(page, 'guide-panel');
      if (await guide.isVisible()) expect(covers(await box(page, 'guide-panel'), await box(page, 'fix-panel')), 'the guide’s card is clear of the strip').toBe(false);
      await press(page, LAPTOP, 'fix-back');
      await expect(guide, `fall ${fall}: the guide’s card`).toBeVisible();
      await expect(byTestId(page, 'fix-note'), `fall ${fall}: and not the tip’s`).toBeHidden();
    }
  });
});
