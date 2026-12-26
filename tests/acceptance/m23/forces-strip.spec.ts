// Force Analysis's strip on the screen (AC-M23-64, 65, 67, 68, 69, 70, 71): where it sits, what it covers, picking and pointing, the scale, the key, the
// tag, and a bridge that can move. What it says about each piece is the logic tests' (forces-views, forces-moment). Contract: support/forces-page.ts.
import { expect, test, type Page } from '@playwright/test';
import { openFreeBuild } from '../../support/free-build';
import { analysis, byTestId, design, editor, moveTo, placeMember, useTestBuild } from '../../support/game';
import { revealTo, showGuide } from '../../support/help';
import { drawnStructure } from '../../support/hook-m14';
import { drawnVehicles } from '../../support/hook-m14b';
import { openApp, useDesign } from '../../support/loop';
import { expectTouchable, Fingers } from '../../support/touch';
import { roadOnly } from '../m17/support/engineer';
import { expectGuide, openFirstCrossing } from '../m19/support/guide';
import { bottom, contextOf, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, press, type View } from '../m20/support/toolbar';
import { triangles } from './support/fix';
import { fixMarks, levelOf, pause, wrong } from './support/fix-page';
import { bridgeBoxes, cutOff, forces, mouseAway, onPiece, openAsNew, openCustom, openForces, openFromTest, pickPiece, said, show, strip, whiteIn } from './support/forces-page';
import { fill, HUNG, HUNG_LEVEL, W } from './support/forces-words';
import { box, cameraOf, covers, inside } from './support/page';

const build = useTestBuild();
const STEEL = 'stronger-stuff';
const wood = triangles(levelOf(STEEL), 1, 'wood');
const VIEWS = ['hard', 'pull', 'all'] as const;
const railBottom = async (page: Page) => {
  const rail = page.locator('.left-rail');
  return (await rail.isVisible()) ? bottom((await rail.boundingBox())!) : 0;
};
/** The strip is along the bottom, on the screen and whole; the left panel ends above it; the bar across the top has gone. */
async function expectPlaced(page: Page, view: View, max: number, where: string) {
  const b = await box(page, 'forces-panel');
  expect(inside(b, { x: 0, y: 0, ...view.size }), `${where}: on the screen`).toBe(true);
  expect(view.size.height - bottom(b), `${where}: along the bottom`).toBeLessThanOrEqual(12);
  expect(b.width, `${where}: the whole way across`).toBeGreaterThan(view.size.width - 40);
  expect(b.height, `${where}: its height`).toBeLessThanOrEqual(max + 0.5);
  expect(await railBottom(page), `${where}: the left panel ends above it`).toBeLessThanOrEqual(b.y + 1);
  const bar = byTestId(page, 'analysis-bar');
  if (await bar.isVisible()) expect((await bar.boundingBox())!.y, `${where}: no bar across the top`).toBeGreaterThanOrEqual(b.y);
  return b;
}
const expectClear = async (page: Page, where: string) => {
  const b = await box(page, 'forces-panel');
  const { height } = page.viewportSize()!;
  expect((await bridgeBoxes(page)).filter(([, x]) => covers(b, x) || x.y > height).map(([name]) => name), `${where}: covered`).toEqual([]);
};

/** The longest words, on the widest and the tallest bridges: a heavy truck, soft supports, a low one, stone, and cables. Not levels 9 and 10. */
const BRIDGES: { id: string; design: () => unknown; picks: string[] }[] = [
  { id: 'heavy-river', design: () => wrong('heavy-river'), picks: ['M63', 'M1'] },
  { id: 'soft-ground', design: () => triangles(levelOf('soft-ground'), 1.5, 'wood', [], true), picks: ['M1'] },
  { id: 'stone-arch', design: () => wrong('stone-arch'), picks: ['M13', 'M1'] },
  { id: 'cable-stays', design: () => triangles(levelOf('cable-stays'), 1.5, 'wood'), picks: ['M19'] },
];

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW] as readonly View[])
  test.describe(view.name, () => {
    test.use({ ...contextOf(view), deviceScaleFactor: 1 });

    BRIDGES.forEach(({ id, design: d, picks }) =>
      test(`AC-M23-64: ${view.name}: ${id}: along the bottom, whole, one height for the first two views whatever is picked, and covering no part of the bridge`, async ({ page }) => {
        await openForces(page, build.url(), view, id, d());
        await expectClear(page, id);
        const heights: number[] = [];
        for (const which of VIEWS) {
          if (which !== 'hard') await show(page, view, which);
          await expect(strip(page).locator('button[aria-pressed="true"][data-testid^="forces-"]'), 'one view is on').toHaveText(W.strip.views[which]);
          for (const v of VIEWS) await expect(byTestId(page, `forces-${v}`)).toHaveText(W.strip.views[v]);
          await expect(byTestId(page, 'forces-close')).toHaveText(W.strip.close);
          const max = which === 'all' ? 200 : 160;
          const look = async (where: string) => {
            const b = await expectPlaced(page, view, max, `${id}, ${which}, ${where}`);
            if (which === 'all') return;
            heights.push(b.height);
            expect(await cutOff(page), `${id}, ${which}, ${where}`).toEqual([]);
          };
          await look('nothing picked');
          await expectClear(page, `${id}, ${which}`);
          if (view.touch) await expectTouchable(page, strip(page).locator('button'));
          if (which === 'all') continue;
          for (const m of picks) {
            await pause(page, view);
            await pickPiece(page, view, m);
            if (!view.touch) await mouseAway(page);
            await look(m);
          }
          await page.keyboard.press('Escape'); // leaves nothing selected
        }
        expect(Math.max(...heights) - Math.min(...heights), `heights ${heights.join()}`).toBeLessThanOrEqual(1);
      }),
    );

    test(`AC-M23-64: ${view.name}: after a test, and on a bridge that can move, it fits too; the vehicle stays in view`, async ({ page }) => {
      test.setTimeout(90_000);
      await openFromTest(page, build.url(), view, 'heavy-river', wrong('heavy-river'));
      expect((await drawnVehicles(page)).length, 'fixture check').toBe(1);
      await expectPlaced(page, view, 160, 'from the test');
      await expectClear(page, 'from the test');
      expect(await cutOff(page)).toEqual([]);
      await openForces(page, build.url(), view, STEEL, roadOnly(wood));
      for (const which of VIEWS) {
        if (which !== 'hard') {
          // The others are off while it can move: open on each through a bridge that stands.
          await useDesign(page, wood);
          await show(page, view, which);
          await useDesign(page, roadOnly(wood));
        }
        await expect(byTestId(page, 'forces-title')).toHaveText(W.moving.title);
        // Under All the forces the load case stays: with cables, a bridge can stand in one and not in another (AC-M23-72).
        await expect(byTestId(page, 'load-case')).toBeVisible({ visible: which === 'all' });
        await expectPlaced(page, view, which === 'all' ? 200 : 160, `moving, ${which}`);
        expect(await cutOff(page), `moving, ${which}`).toEqual([]);
      }
    });
  });

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M23-64: with the bridge near the bottom of the screen, the view moves up when it opens', async ({ page }) => {
    await openAsNew(page, build.url(), LAPTOP, STEEL);
    await useDesign(page, wood);
    const { center, zoom } = await cameraOf(page);
    // The supports 60 px above the bottom edge: under the strip.
    await page.evaluate((c) => window.__bridgeTest!.setCamera(c), { center: { x: center.x, y: (768 / 2 - 60) / zoom }, zoom });
    const low = await cameraOf(page);
    await press(page, LAPTOP, 'analysis-toggle');
    await expect(strip(page)).toBeVisible();
    await expectClear(page, 'panned down');
    const now = await cameraOf(page);
    expect(now.center.y, 'moved up').toBeLessThan(low.center.y);
  });

  test('AC-M23-64: Close, F and the toolbar’s button close it; the tools work while it’s open', async ({ page }) => {
    await openAsNew(page, build.url(), LAPTOP, STEEL);
    await useDesign(page, triangles(levelOf(STEEL), 0.5, 'wood'));
    for (const [open, close] of [['analysis-toggle', 'forces-close'], ['f', 'analysis-toggle'], ['analysis-toggle', 'f']]) {
      const go = (how: string) => (how === 'f' ? page.keyboard.press('f') : press(page, LAPTOP, how));
      await go(open);
      await expect(strip(page), `${open} opens it`).toBeVisible();
      await expect(byTestId(page, 'analysis-toggle')).toHaveAttribute('aria-pressed', 'true');
      await go(close);
      await expect(strip(page), `${close} closes it`).toBeHidden();
      expect((await analysis(page)).open).toBe(false);
    }
    await press(page, LAPTOP, 'analysis-toggle');
    const before = (await design(page)).members.length;
    await press(page, LAPTOP, 'material-wood');
    await press(page, LAPTOP, 'tool-build');
    await placeMember(page, { x: 2, y: 0 }, { x: 2, y: -1 });
    expect((await design(page)).members.length, 'a piece was placed').toBe(before + 1);
    await press(page, LAPTOP, 'undo');
    expect((await design(page)).members.length).toBe(before);
    await expect(strip(page), 'and it’s still open').toBeVisible();
    expect((await editor(page)).tool).toBe('build');
  });

  test('AC-M23-64: the view you used last, after a reload, and when storage is refused until the page closes', async ({ page }) => {
    await openForces(page, build.url(), LAPTOP, STEEL, wood, 'all');
    await page.reload();
    await openApp(page, build.url());
    const again = async () => {
      await press(page, LAPTOP, 'menu-play');
      await page.locator(`[data-testid="level-tile"][data-level-id="${STEEL}"]`).click();
      await press(page, LAPTOP, 'analysis-toggle');
      await expect(strip(page)).toBeVisible();
      return (await forces(page))!.view;
    };
    // The tests' own start helper may set the key, so read what the game had first.
    expect(['all']).toContain(await again());
    await page.evaluate(() => {
      Storage.prototype.setItem = () => {
        throw new Error('QuotaExceededError');
      };
    });
    await show(page, LAPTOP, 'pull');
    await press(page, LAPTOP, 'levels-button');
    await page.locator('[data-testid="level-tile"][data-level-id="first-crossing"]').click();
    await press(page, LAPTOP, 'analysis-toggle');
    expect((await forces(page))!.view).toBe('pull');
  });

  test('AC-M23-64: the compare view keeps today’s bar across the top, whatever view you use; closing it brings yours back', async ({ page }) => {
    test.setTimeout(90_000);
    await openForces(page, build.url(), LAPTOP, STEEL, wood);
    await revealTo(page, 4);
    await showGuide(page, 'full');
    await byTestId(page, 'why-toggle').click();
    await byTestId(page, 'why-compare').click();
    await expect(byTestId(page, 'compare-view')).toBeVisible();
    await expect(strip(page)).toBeHidden();
    const bar = await box(page, 'analysis-bar');
    const top = bottom((await page.locator('.top-bar').boundingBox())!);
    expect([Math.abs(bar.y - top) <= 1, bar.x, bar.width]).toEqual([true, 0, 1366]);
    expect(bar.height).toBeLessThanOrEqual(72.5);
    for (const id of ['load-case', 'analysis-legend', 'analysis-mode-scaled', 'analysis-mode-capacity', 'analysis-explainer']) await expect(byTestId(page, id), id).toBeVisible();
    await page.selectOption('[data-testid="load-case"]', 'vehicle');
    await expect(byTestId(page, 'vehicle-position')).toBeVisible();
    await byTestId(page, 'compare-close').click();
    await expect(strip(page)).toBeVisible();
    await expect(byTestId(page, 'analysis-bar')).toBeHidden();
    expect(await forces(page)).toMatchObject({ view: 'hard', source: 'estimate' });
  });

  test('AC-M23-64: in the sandbox and on a custom level too', async ({ page }) => {
    await openCustom(page, build.url(), LAPTOP, HUNG_LEVEL, HUNG);
    await pickPiece(page, LAPTOP, 'M3');
    await mouseAway(page);
    expect(await said(page)).toEqual([fill(W.hard.piece, { n: 122 }), fill(W.hard.over, { how: 'stretched', vehicle: 'heavy truck' })]);
    await openApp(page, build.url());
    await openFreeBuild(page);
    await useDesign(page, { schemaVersion: 1, joints: [], members: [] });
    await press(page, LAPTOP, 'analysis-toggle');
    await expect(strip(page)).toBeVisible();
    await expect(byTestId(page, 'forces-title')).toHaveText(W.hard.none.title);
  });

  test('AC-M23-65: by mouse, pointing shows a piece in the strip and leaving empties it; a press keeps it, with Where’s outline round it', async ({ page }) => {
    await openForces(page, build.url(), LAPTOP, STEEL, wood);
    await mouseAway(page);
    expect(await said(page)).toEqual([W.hard.none.title, W.hard.none.mouse]);
    expect(await fixMarks(page), 'nothing outlined').toEqual([]);
    const { members } = await analysis(page);
    const title = (id: string) => fill(W.hard.piece, { n: Math.round(100 * members.find((m) => m.id === id)!.utilisation) });
    const over = async (id: string) => {
      const p = await onPiece(page, id);
      await page.mouse.move(p.x, p.y);
    };
    await over('M18');
    await expect(byTestId(page, 'forces-title')).toHaveText(title('M18'));
    await mouseAway(page);
    await expect(byTestId(page, 'forces-title')).toHaveText(W.hard.none.title);
    await pickPiece(page, LAPTOP, 'M18');
    await mouseAway(page);
    await expect(byTestId(page, 'forces-title')).toHaveText(title('M18'));
    for (const which of ['hard', 'pull'] as const) {
      await show(page, LAPTOP, which);
      const marks = await fixMarks(page);
      expect(marks.map(({ kind, id }) => ({ kind, id })), which).toEqual([{ kind: 'member', id: 'M18' }]);
      const piece = (await drawnStructure(page)).members.find((m) => m.id === 'M18')!;
      expect(Math.hypot(marks[0].from.x - piece.from.x, marks[0].from.y - piece.from.y)).toBeLessThan(1);
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(marks[0].colour.slice(i, i + 2), 16));
      expect([r > 1.5 * g && g > b && r < 210, marks[0].edge], 'dark orange, with a white edge').toEqual([true, '#ffffff']);
    }
    await expect(byTestId(page, 'member-tooltip'), 'no tooltip with kN').toBeHidden();
    expect(await page.evaluate(() => [window.__bridgeTest!.getDrawnArrows().length, window.__bridgeTest!.getDrawnLabels().length])).toEqual([0, 0]);
  });

  test('AC-M23-65: the scale: its pointer at the piece’s share of the way to the limit, and stopped at the end past it', async ({ page }) => {
    await openForces(page, build.url(), LAPTOP, STEEL, wood);
    const { members } = await analysis(page);
    const seen = { under: 0, past: 0 };
    const centre = async (id: string) => {
      const b = await box(page, id);
      return b.x + b.width / 2;
    };
    await mouseAway(page);
    const pointer = byTestId(page, 'forces-scale-pointer');
    if (await pointer.count()) await expect(pointer, 'nothing to point at').toBeHidden();
    const scale = await box(page, 'forces-scale');
    const limit = await centre('forces-scale-limit');
    expect([limit > scale.x + scale.width / 2, limit <= scale.x + scale.width + 1], 'the limit’s mark is on the scale').toEqual([true, true]);
    for (const id of ['M1', 'M18', 'M10', 'M21', 'M24', 'M15']) {
      await pickPiece(page, LAPTOP, id);
      await mouseAway(page);
      const u = members.find((m) => m.id === id)!.utilisation;
      const at = await centre('forces-scale-pointer');
      if (u <= 1) {
        seen.under++;
        expect(Math.abs(at - (scale.x + u * (limit - scale.x))), `${id}, ${u}`).toBeLessThanOrEqual(3);
      } else {
        expect([at >= limit - 1, at <= scale.x + scale.width + 1], `${id}, ${u}`).toEqual([true, true]);
        if (u > 1.2) {
          seen.past++;
          expect(at, `${id}: at the end`).toBeGreaterThanOrEqual(scale.x + scale.width - 3);
        }
      }
    }
    expect([seen.under > 1, seen.past > 0], 'fixture check').toEqual([true, true]);
  });

  test('AC-M23-69: the keys: their words in order, a colour each, and stripes only near the limit', async ({ page }) => {
    await openForces(page, build.url(), LAPTOP, STEEL, wood);
    const key = byTestId(page, 'forces-key');
    for (const which of ['hard', 'pull'] as const) {
      await show(page, LAPTOP, which);
      const words = W[which].key;
      expect((await key.innerText()).replace(/\s+/g, ' ').trim(), which).toBe(Object.values(words).join(' '));
      for (const [k, text] of Object.entries(words)) {
        const entry = key.locator(`[data-key="${k}"], [data-key="both"]`).filter({ hasText: text });
        await expect(entry, k).toHaveCount(1);
        const swatches = await entry.locator('i').all();
        expect(swatches.length, `${which}, ${k}`).toBe(which === 'pull' && k === 'near' ? 2 : 1);
        for (const s of swatches) {
          const w = await whiteIn(page, s);
          if (k === 'near') expect([w.share > 0.15, w.share < 0.8, w.turns >= 3], `${which}, ${k}: ${JSON.stringify(w)}`).toEqual([true, true, true]);
          else if (k !== 'slack') expect(w.turns, `${which}, ${k}`).toBe(0);
        }
      }
    }
  });

  test('AC-M23-69: with stone on the level, today’s stone line shows in Stretched or squeezed?, and only there; without stone it doesn’t', async ({ page }) => {
    const STONE = 'Stone: red is squeezed, as it should be. A little blue (stretched) is allowed, but its limit is low.';
    for (const [id, stone] of [['stone-arch', true], [STEEL, false]] as const) {
      await openForces(page, build.url(), LAPTOP, id, wrong(id));
      const says = async () => (await strip(page).innerText()).replace(/\s+/g, ' ').includes(STONE);
      expect(await says(), `${id}, How hard?`).toBe(false);
      await show(page, LAPTOP, 'pull');
      expect(await says(), id).toBe(stone);
    }
  });

  test('AC-M23-67: the tag: From your test with a solid edge, Estimate with a dashed one', async ({ page }) => {
    await openFromTest(page, build.url(), LAPTOP, STEEL, wood);
    const tag = byTestId(page, 'forces-source');
    const edge = () => tag.evaluate((e) => getComputedStyle(e).borderTopStyle);
    await expect(tag).toHaveText(W.source.test);
    expect(await edge()).toBe('solid');
    await expect(byTestId(page, 'forces-title')).toHaveText(W.hard.broke[0]);
    await expect(byTestId(page, 'forces-text')).toHaveText(fill(W.hard.broke[1], { how: 'squeezed', vehicle: 'car' }));
    expect((await fixMarks(page)).map((m) => m.id)).toEqual(['M18']);
    await press(page, LAPTOP, 'material-steel');
    await expect(tag).toHaveText(W.source.estimate);
    expect(await edge()).toBe('dashed');
    await press(page, LAPTOP, 'undo');
    await expect(tag, 'not back').toHaveText(W.source.estimate);
    await show(page, LAPTOP, 'all');
    await expect(tag).toHaveText(W.source.estimate);
    await expect(byTestId(page, 'analysis-explainer'), 'with today’s line about what it models').toContainText('Self-weight + Car');
  });

  test('AC-M23-67: the support that gave way: outlined, and named so; the vehicle where it was', async ({ page }) => {
    await openFromTest(page, build.url(), LAPTOP, 'soft-ground', triangles(levelOf('soft-ground'), 1, 'wood'));
    expect(await said(page)).toEqual([W.hard.support[0], fill(W.hard.support[1], { vehicle: 'truck' })]);
    expect((await fixMarks(page)).map(({ kind, id }) => ({ kind, id }))).toEqual([{ kind: 'anchor', id: 'A1' }]);
  });

  test('AC-M23-68: the picked piece’s material changed: its title, scale and colour follow within 200 ms, and it stays picked', async ({ page }) => {
    await openForces(page, build.url(), LAPTOP, STEEL, wood);
    await pickPiece(page, LAPTOP, 'M18');
    await mouseAway(page);
    const before = await said(page);
    const fillOf = async () => (await drawnStructure(page)).members.find((m) => m.id === 'M18')!.fill;
    const colour = await fillOf();
    const took = await page.evaluate(async (old) => {
      const title = document.querySelector('[data-testid="forces-title"]')!;
      const t0 = performance.now();
      document.querySelector<HTMLElement>('[data-testid="material-steel"]')!.click();
      while (title.textContent === old && performance.now() - t0 < 2_000) await new Promise((r) => requestAnimationFrame(r));
      return performance.now() - t0;
    }, before[0]);
    expect(took).toBeLessThan(200);
    expect((await forces(page))!.picked).toEqual({ kind: 'member', id: 'M18' });
    const u = (await forces(page))!.share!;
    expect((await said(page))[0]).toBe(fill(W.hard.piece, { n: Math.round(100 * u) }));
    expect(await fillOf()).not.toBe(colour);
    expect((await fixMarks(page)).map((m) => m.id)).toEqual(['M18']);
  });

  test('AC-M23-70: a bridge that can move: the message, no scale, key, tag or vehicle, and the other two views off; mended, your view is back', async ({ page }) => {
    await openForces(page, build.url(), LAPTOP, STEEL, wood, 'pull');
    await useDesign(page, roadOnly(wood));
    await mouseAway(page);
    expect(await said(page)).toEqual([W.moving.title, fill(W.moving.more, { n: (await analysis(page)).freeJoints.length })]);
    for (const id of ['forces-scale', 'forces-key', 'forces-source']) await expect(byTestId(page, id), id).toBeHidden();
    await expect(byTestId(page, 'forces-pull')).toHaveAttribute('aria-pressed', 'true');
    for (const id of ['forces-hard', 'forces-all']) await expect(byTestId(page, id), id).toBeDisabled();
    expect(await drawnVehicles(page)).toEqual([]);
    expect(await fixMarks(page)).toEqual([]);
    await press(page, LAPTOP, 'undo');
    expect(await said(page)).toEqual(W.pull.none);
    expect((await forces(page))!.view).toBe('pull');
    for (const id of ['forces-hard', 'forces-all']) await expect(byTestId(page, id), id).toBeEnabled();
    await expect(byTestId(page, 'forces-key')).toBeVisible();
    await expect(byTestId(page, 'forces-source')).toHaveText(W.source.estimate);
  });

  test('AC-M23-71: Level 1’s guide with the strip open: its new words, clear of the strip; the step is done once you’ve pointed at a piece, in any view', async ({ page }) => {
    test.setTimeout(90_000);
    for (const which of VIEWS) {
      await page.evaluate(() => localStorage.clear()).catch(() => undefined);
      await page.goto('about:blank');
      await openFirstCrossing(page, build.url(), LAPTOP.size);
      await useDesign(page, triangles(levelOf('first-crossing'), 1, 'wood'));
      await mouseAway(page);
      await press(page, LAPTOP, 'analysis-toggle');
      await show(page, LAPTOP, which);
      await mouseAway(page);
      await expectGuide(page, 5, W.elsewhere.guide.mouse);
      expect(covers(await box(page, 'guide-panel'), await box(page, 'forces-panel')), 'the guide’s card is clear of the strip').toBe(false);
      await moveTo(page, { x: 3, y: 0 });
      await expectGuide(page, 6, 'Now press Test.');
    }
  });
});

test.describe('iPad', () => {
  test.use({ ...contextOf(IPAD_VIEW), deviceScaleFactor: 1 });

  test('AC-M23-65: by touch: "Tap a piece to see.", a tap picks it, a tap on another picks that', async ({ page }) => {
    await openForces(page, build.url(), IPAD_VIEW, STEEL, wood);
    expect(await said(page)).toEqual([W.hard.none.title, W.hard.none.touch]);
    for (const id of ['M18', 'M3']) {
      await pause(page, IPAD_VIEW);
      await pickPiece(page, IPAD_VIEW, id);
      const u = (await forces(page))!.share!;
      expect((await said(page))[0]).toBe(fill(W.hard.piece, { n: Math.round(100 * u) }));
      expect((await fixMarks(page)).map((m) => m.id)).toEqual([id]);
    }
    await expect(byTestId(page, 'member-tooltip')).toBeHidden();
  });

  test('AC-M23-65: a tap picks a piece at the size a level opens at, also where the pieces are so short that a joint is always near; a drag still moves the joint', async ({ page }) => {
    test.setTimeout(90_000);
    // Today a finger within 28 px of a joint selects the joint, and on these levels a 2 m piece is under 56 px long.
    for (const [id, picks] of [['heavy-river', ['M1', 'M63', 'M20']], ['railway-truss', ['M6', 'M20', 'M40']], ['stone-arch', ['M13', 'M20']]] as const) {
      await openForces(page, build.url(), IPAD_VIEW, id, wrong(id));
      for (const m of picks) {
        await pause(page, IPAD_VIEW);
        await pickPiece(page, IPAD_VIEW, m);
      }
    }
    await openForces(page, build.url(), IPAD_VIEW, STEEL, wood);
    await pickPiece(page, IPAD_VIEW, 'M18');
    const joint = async () => (await design(page)).joints.find((j) => j.x < 2 && j.y > 0)!;
    const from = await joint();
    const [a, b] = await page.evaluate(([p, q]) => [window.__bridgeTest!.worldToScreen(p), window.__bridgeTest!.worldToScreen(q)], [from, { x: from.x + 0.5, y: from.y }]);
    await (await Fingers.on(page)).drag(a, b);
    expect((await joint()).x).toBe(from.x + 0.5);
    expect((await forces(page))!.picked, 'and your piece stays picked').toEqual({ kind: 'member', id: 'M18' });
  });
});
