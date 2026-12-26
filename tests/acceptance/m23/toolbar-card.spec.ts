// The new toolbar (H+ Light): the tip comes back at the bottom, Select a piece, and one thing at the bottom (AC-M23-84 to 86). When Select a piece is
// offered, and when the line goes, is toolbar-card.test.ts. Contract: support/toolbar-page.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, clickAt, cost, design, editor, useTestBuild } from '../../support/game';
import { MAIN_IDS } from '../../support/hook-m20';
import { useDesign } from '../../support/loop';
import { expectTouchable } from '../../support/touch';
import { roadOnly } from '../m17/support/engineer';
import { focused, toResult } from '../m20/support/test-run';
import { bottom, contextOf, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, press, right, type Box, type View } from '../m20/support/toolbar';
import { listOf, triangles } from './support/fix';
import { again, failOn, fixMarks, goTo, levelOf, openFix, pause, rowWords, said, wrong } from './support/fix-page';
import { onPiece } from './support/forces-page';
import { box, cameraOf, covers, cutOffIn, freeRect, inside, moving, pressScene, sceneBoxes, wait, words } from './support/page';
import { say, T } from './support/toolbar-words';

const build = useTestBuild();
const STEEL = 'stronger-stuff';
const RIVER = 'river-crossing';
const CANYON = 'the-canyon';
const wood = triangles(levelOf(STEEL), 1, 'wood');
const steel = triangles(levelOf(STEEL), 1, 'steel');
/** It holds and costs too much, and the level has nothing cheaper than its wood. */
const ALL_WOOD = triangles(levelOf('wider-gap'), 1.5, 'wood', [], true);
const LEVELS = [...MAIN_IDS, 'stone-arch', 'stone-viaduct', 'railway-truss'];
const note = (page: Page) => byTestId(page, 'fix-note');
/** Only a road, which falls at once on every level. */
const bare = (id: string) => roadOnly(triangles(levelOf(id), 1, 'wood'));

/** From the result, to the card in Build. */
async function toCard(page: Page, view: View) {
  await openFix(page, view);
  await pause(page, view);
  await press(page, view, 'fix-back');
  await expect(note(page)).toBeVisible();
  await pause(page, view);
}
/** What it covers of the scene: every support, every price tag and the build area, less what the criterion allows on The canyon. */
async function covered(page: Page, card: Box, id: string, spare = 0) {
  const scene = await sceneBoxes(page);
  const { zoom } = await cameraOf(page);
  const area = { ...scene.buildArea, height: scene.buildArea.height - spare * zoom };
  const bar = (await page.locator('.top-bar').boundingBox())!;
  const out = [['the build area', area] as [string, Box], ...Object.entries(scene.supports), ...Object.entries(scene.tags)].filter(([, b]) => covers(card, b)).map(([name]) => name);
  // Moved up, but not under the toolbar.
  if (scene.buildArea.y < bottom(bar) - 0.5) out.push(`the toolbar covers ${Math.round(bottom(bar) - scene.buildArea.y)} px of the build area`);
  expect(scene.buildArea.height, `fixture check: ${id}`).toBeGreaterThan(20);
  return out;
}

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW] as readonly View[])
  test.describe(view.name, () => {
    test.use({ ...contextOf(view), deviceScaleFactor: 1 });

    for (const [part, ids] of [['the first seven levels', LEVELS.slice(0, 7)], ['the other six', LEVELS.slice(7)]] as const)
      test(`AC-M23-84: ${view.name}: ${part}: the card covers no support, price tag or part of the build area, with the left panel open or folded`, async ({ page }) => {
        test.setTimeout(120_000);
        for (const id of ids) {
          await failOn(page, build.url(), view, id, bare(id), 2);
          for (const folded of [false, true]) {
            if (folded) {
              await press(page, view, 'fix-note-ok');
              await pause(page, view);
              await press(page, view, 'left-rail-toggle');
              await pause(page, view);
              await toResult(page, view);
            }
            await toCard(page, view);
            const where = `${id}, the panel ${folded ? 'folded' : 'open'}`;
            const card = await box(page, 'fix-note');
            expect.soft(await covered(page, card, id, id === CANYON && !view.touch && folded ? 0.5 : 0), where).toEqual([]);
            expect.soft(view.size.height - bottom(card), `${where}: at the bottom`).toBeLessThanOrEqual(16);
          }
        }
      });

    test(`AC-M23-84: ${view.name}: at the bottom centre, with Try this's own words, whole, and its dark outline; nothing on the bridge is marked`, async ({ page }) => {
      test.setTimeout(90_000);
      const notes = [
        { id: RIVER, design: wrong(RIVER), words: rowWords('piece', 2, { list: listOf('stronger', 'taller', 'support') }), select: false },
        { id: STEEL, design: wood, words: rowWords('piece', 2, { list: listOf('stronger') }), select: true },
        { id: STEEL, design: steel, words: [T.dear.title, T.dear.cheaper], select: true },
        { id: 'wider-gap', design: ALL_WOOD, words: [T.dear.title, T.dear.shape], select: false },
      ];
      for (const n of notes) {
        await failOn(page, build.url(), view, n.id, n.design, n.words[0] === T.dear.title ? 1 : 2);
        await toCard(page, view);
        const c = await box(page, 'fix-note');
        const free = await freeRect(page);
        expect(inside(c, { x: 0, y: 0, ...view.size }), n.id).toBe(true);
        expect(view.size.height - bottom(c), `${n.id}: at the bottom`).toBeLessThanOrEqual(16);
        expect(Math.abs(c.x + c.width / 2 - free.x - free.width / 2), `${n.id}: in the middle`).toBeLessThan(0.2 * free.width);
        expect(await words(page, 'fix-note'), n.id).toBe([...n.words, ...(n.select ? [T.card.select] : []), T.card.ok].join(' '));
        expect(await cutOffIn(page, 'fix-note'), n.id).toEqual([]);
        expect(covers(c, (await page.locator('.left-rail').boundingBox())!), 'clear of the left panel').toBe(false);
        expect(await covered(page, c, n.id), n.id).toEqual([]);
        expect(await note(page).evaluate((e) => [getComputedStyle(e).borderTopWidth, getComputedStyle(e).borderTopColor])).toEqual(['2px', 'rgb(30, 27, 46)']);
        expect([await fixMarks(page), (await editor(page)).selection], 'nothing marked or picked').toEqual([[], null]);
        expect([await moving(page, ['fix-note']), /^fix-note/.test(await focused(page))]).toEqual([[], false]);
        if (n.select) {
          const [a, b] = [await box(page, 'fix-note-select'), await box(page, 'fix-note-ok')];
          expect([Math.abs(a.y + a.height / 2 - b.y - b.height / 2) < 2, Math.max(a.x, b.x) - Math.min(right(a), right(b)) < 40], 'Got it is beside it').toEqual([true, true]);
        } else await expect(byTestId(page, 'fix-note-select')).toBeHidden();
        if (view.touch) await expectTouchable(page, note(page).locator('button'));
        await press(page, view, 'fix-note-ok');
        await expect(note(page)).toBeHidden();
      }
    });

    test(`AC-M23-42: ${view.name}: over budget, the new tips and Why fit in the strip, whole`, async ({ page }) => {
      for (const [id, d, tip, why] of [[STEEL, steel, T.dear.cheaper, T.dear.whyCheaper], ['wider-gap', ALL_WOOD, T.dear.shape, T.dear.whyShape]] as const) {
        await failOn(page, build.url(), view, id, d);
        await openFix(page, view);
        expect(await said(page), id).toEqual([T.dear.title, tip]);
        const height = (await box(page, 'fix-panel')).height;
        expect(await cutOffIn(page, 'fix-panel'), `${id}, Try this`).toEqual([]);
        await goTo(page, view, 'why');
        expect(await said(page), id).toEqual(why);
        expect(await cutOffIn(page, 'fix-panel'), `${id}, Why`).toEqual([]);
        await goTo(page, view, 'try');
        expect((await box(page, 'fix-panel')).height, 'the same height again').toBeCloseTo(height, 0);
        expect(inside(await box(page, 'fix-panel'), { x: 0, y: 0, ...view.size })).toBe(true);
      }
    });

    test(`AC-M23-85: ${view.name}: Select a piece: the line takes the card's place; you pick, you change, and it says so for 3 seconds`, async ({ page }) => {
      await failOn(page, build.url(), view, STEEL, wood, 2);
      await toCard(page, view);
      const card = await box(page, 'fix-note');
      const before = JSON.stringify(await design(page));
      await press(page, view, 'fix-note-select');
      const line = byTestId(page, 'tool-line');
      await expect(line).toHaveText(say(T.card.ask, { touch: view.touch }));
      await expect(note(page)).toBeHidden();
      expect([(await editor(page)).tool, (await editor(page)).selection, await fixMarks(page), JSON.stringify(await design(page))]).toEqual(['select', null, [], before]);
      const placed = async (what: string) => {
        const b = await box(page, 'tool-line');
        expect([inside(b, { x: 0, y: 0, ...view.size }), covers(b, card), view.size.height - bottom(b) <= 30, Math.abs(b.x + b.width / 2 - card.x - card.width / 2) < 12], `${what}: in the card's place`).toEqual([true, true, true, true]);
        expect(covers(b, (await sceneBoxes(page)).buildArea), what).toBe(false);
      };
      await placed('the question');
      await pressScene(page, view, await page.evaluate((p) => window.__bridgeTest!.screenToWorld(p), await onPiece(page, 'M18')));
      expect(await words(page, 'tool-line')).toBe(say(T.line.piece));
      await placed('picked');
      const spent = await cost(page);
      await pause(page, view);
      await press(page, view, 'material-steel');
      await expect(line).toHaveText(say(T.card.changed, { material: 'steel' }));
      await placed('changed');
      expect(await cost(page)).toBe(spent + 200);
      await wait(page, 2_000);
      await expect(line, 'after 2 seconds').toBeVisible();
      await wait(page, 1_500);
      await expect(line, 'after 3.5').toBeHidden();
    });
  });

test.describe(`${LAPTOP_SMALL.name}, the view`, () => {
  test.use(contextOf(LAPTOP_SMALL));
  // At this size the card would cover two of its price tags.
  const HEAVY = 'heavy-river';

  test('AC-M23-84: the view moves up when the card comes, and never by itself after that; Fit view frames it as usual', async ({ page }) => {
    // Two falls and no more: after a third, the offer of a hint comes when the card goes, and makes room for itself as today.
    await failOn(page, build.url(), LAPTOP_SMALL, HEAVY, bare(HEAVY));
    await again(page, LAPTOP_SMALL);
    const framed = await cameraOf(page);
    await toResult(page, LAPTOP_SMALL);
    const tested = await cameraOf(page);
    await toCard(page, LAPTOP_SMALL);
    const up = await cameraOf(page);
    expect([up.center.y < framed.center.y, up.center.x, up.zoom], 'moved straight up').toEqual([true, framed.center.x, framed.zoom]);
    const still = async (what: string) => expect(await cameraOf(page), what).toEqual(up);
    await press(page, LAPTOP_SMALL, 'material-wood');
    await clickAt(page, { x: 2, y: 0 });
    await clickAt(page, { x: 3, y: 1 });
    await page.keyboard.press('Escape');
    expect((await design(page)).members.length, 'fixture check: built').toBeGreaterThan(bare(HEAVY).members.length);
    await still('while you build');
    await press(page, LAPTOP_SMALL, 'fix-note-ok');
    await wait(page, 1_000);
    await still('after Got it');
    await clickAt(page, { x: 4, y: 0 });
    await clickAt(page, { x: 5, y: 1 });
    await page.keyboard.press('Escape');
    await press(page, LAPTOP_SMALL, 'undo');
    await still('and after another piece');
    await press(page, LAPTOP_SMALL, 'grid-size');
    await press(page, LAPTOP_SMALL, 'fit-view');
    const same = async (as: typeof framed, what: string) => {
      const now = await cameraOf(page);
      for (const [a, b] of [[now.center.x, as.center.x], [now.center.y, as.center.y], [now.zoom, as.zoom]]) expect(a, what).toBeCloseTo(b, 3);
    };
    await same(framed, 'Fit view');
    // And so does the next test: the same bridge falls in the same view as before the card came.
    await useDesign(page, bare(HEAVY));
    await toResult(page, LAPTOP_SMALL);
    await toCard(page, LAPTOP_SMALL);
    await toResult(page, LAPTOP_SMALL);
    await same(tested, 'the next test');
  });
});

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M23-86: what the game has to say shows just above the card, its line and Force Analysis’s strip, and one thing at a time is at the bottom', async ({ page }) => {
    const BOTTOM = ['result-panel', 'fix-panel', 'replay-bar', 'forces-panel', 'fix-note'];
    /** What's in the lowest 60 px of the screen, of the things that may be. */
    const there = async () => {
      const out: string[] = [];
      for (const id of [...BOTTOM, 'tool-line']) {
        const e = byTestId(page, id);
        if ((await e.count()) && (await e.isVisible()) && bottom((await e.boundingBox())!) > LAPTOP.size.height - 60) out.push(id);
      }
      return out;
    };
    /** Try to place a piece that's too long: "Max length 2.0 m…". */
    const refused = async (over: string) => {
      const b = await box(page, over);
      await press(page, LAPTOP, 'tool-build');
      await press(page, LAPTOP, 'material-wood');
      await clickAt(page, { x: 4, y: 1 });
      await clickAt(page, { x: 7, y: 1 });
      const message = byTestId(page, 'message');
      await expect(message, over).toContainText('Max length 2.0 m');
      const m = await box(page, 'message');
      const now = (await byTestId(page, over).isVisible()) ? await box(page, over) : b;
      expect([bottom(m) <= now.y + 0.5, now.y - bottom(m) <= 24, inside(m, { x: 0, y: 0, ...LAPTOP.size })], `just above ${over}: ${JSON.stringify([m, now])}`).toEqual([true, true, true]);
      await page.keyboard.press('Escape');
      await page.keyboard.press('Escape');
    };
    await failOn(page, build.url(), LAPTOP, STEEL, wood, 2);
    expect(await there()).toEqual(['result-panel']);
    await openFix(page, LAPTOP);
    expect(await there()).toEqual(['fix-panel']);
    await press(page, LAPTOP, 'fix-back');
    await expect(note(page)).toBeVisible();
    expect(await there()).toEqual(['fix-note']);
    await refused('fix-note');
    expect(await there()).toEqual(['fix-note']);
    await press(page, LAPTOP, 'analysis-toggle');
    expect(await there()).toEqual(['forces-panel']);
    await refused('forces-panel');
    await press(page, LAPTOP, 'analysis-toggle');
    expect(await there()).toEqual(['fix-note']);
    await press(page, LAPTOP, 'fix-note-select');
    expect(await there()).toEqual(['tool-line']);
    // A joint can't be dragged out of the build area: the game says why, above the line.
    const line = await box(page, 'tool-line');
    const [from, to] = await page.evaluate(() => [window.__bridgeTest!.worldToScreen({ x: 5, y: 1 }), window.__bridgeTest!.worldToScreen({ x: 5, y: 3 })]);
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 6 });
    await page.mouse.up();
    const message = byTestId(page, 'message');
    await expect(message).toBeVisible();
    expect(covers(await box(page, 'message'), line), 'not on top of the line').toBe(false);
    expect(bottom(await box(page, 'message'))).toBeLessThanOrEqual(line.y + 0.5);
  });
});
