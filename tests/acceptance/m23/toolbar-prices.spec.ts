// The new toolbar (H+ Light): the prices on the buttons, and the picked piece (AC-M23-80, 81). Which price each says is toolbar-prices.test.ts. Contract:
// support/toolbar-page.ts.
import { expect, test } from '@playwright/test';
import { byTestId, cost, design, editor, useTestBuild } from '../../support/game';
import { useDesign } from '../../support/loop';
import { contextOf, IPAD_VIEW, LAPTOP, openToolbar, press, type View } from '../m20/support/toolbar';
import { money } from '../m20/support/test-run';
import { triangles } from './support/fix';
import { failOn, fixMarks, goTo, levelOf, openFix, pause } from './support/fix-page';
import { onPiece, openForces, pickPiece } from './support/forces-page';
import { pressScene } from './support/page';
import { FIVE, FOUR, openFive, priceOf, roundJoint, roundPiece, roundPoint, startAsNew, ticked } from './support/toolbar-page';
import { perMetre, T } from './support/toolbar-words';

const build = useTestBuild();
const STEEL = 'stronger-stuff';
const wood = triangles(levelOf(STEEL), 1, 'wood');
const NAMES: Record<string, string> = { road: 'Road', wood: 'Wood', steel: 'Steel', cable: 'Cable', masonry: 'Stone' };
/** A wooden piece 2 m long, between two tops. */
const TOP = 'M18';

for (const view of [LAPTOP, IPAD_VIEW] as readonly View[])
  test.describe(view.name, () => {
    test.use({ ...contextOf(view), deviceScaleFactor: 1 });

    test(`AC-M23-80: ${view.name}: the name with its price ${view.touch ? 'under it' : 'beside it, and under it with five'}; Locked has no price, and its tooltip stays`, async ({ page }) => {
      /** Whether each price is under the name (else beside it), and wholly apart from it. */
      const under = (ids: readonly string[]) =>
        Promise.all(
          ids.map((id) =>
            byTestId(page, `material-${id}`).evaluate((e) => {
              const rects: DOMRect[] = [];
              const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
              for (let n = walk.nextNode(); n; n = walk.nextNode()) {
                const range = document.createRange();
                range.selectNodeContents(n);
                if (n.textContent!.trim()) rects.push(range.getBoundingClientRect());
              }
              const [name, price] = rects;
              return !price ? 'no price' : price.top >= name.bottom - 4 ? 'under' : price.left >= name.right ? 'beside' : 'mixed up';
            }),
          ),
        );
      await openToolbar(page, build.url(), STEEL);
      for (const id of FOUR) expect(await priceOf(page, id, NAMES[id]), id).toBe(id === 'cable' ? T.price.locked : perMetre(id));
      expect(await under(FOUR)).toEqual(FOUR.map(() => (view.touch ? 'under' : 'beside')));
      await expect(byTestId(page, 'material-cable')).toBeDisabled();
      await expect(byTestId(page, 'material-cable')).toHaveAttribute('title', 'Locked on this level');
      await press(page, view, 'tool-select');
      expect(await ticked(page), 'no tick in Select').toEqual([]);
      await pause(page, view);
      await press(page, view, 'material-steel');
      expect([(await editor(page)).tool, await ticked(page)]).toEqual(['build', ['steel']]);
      await page.evaluate(() => localStorage.clear());
      await openFive(page, build.url());
      for (const id of FIVE) expect(await priceOf(page, id, NAMES[id]), id).toBe(perMetre(id));
      expect(await under(FIVE), 'five').toEqual(FIVE.map(() => 'under'));
    });

    test(`AC-M23-81: ${view.name}: pick a piece, see what a change costs, change it, undo it: the budget moves by exactly that, and the piece stays picked`, async ({ page }) => {
      await openToolbar(page, build.url(), STEEL);
      // Its sloping pieces are 1.12 m long, so they don't cost whole dollars. By finger, a joint is always nearer than a piece that short.
      const low = view.touch ? wood : triangles(levelOf(STEEL), 0.5, 'wood');
      await useDesign(page, low);
      await press(page, view, 'tool-select');
      for (const id of view.touch ? ['M12', 'M15'] : ['M8', 'M9', 'M10', 'M11', 'M12', 'M13', 'M14']) {
        await pressScene(page, view, await page.evaluate((p) => window.__bridgeTest!.screenToWorld(p), await onPiece(page, id)));
        expect((await editor(page)).selection, 'fixture check').toEqual({ kind: 'member', id });
        const says = await priceOf(page, 'steel', 'Steel');
        const before = await cost(page);
        expect([await priceOf(page, 'wood', 'Wood'), await ticked(page)], id).toEqual([T.price.current, ['wood']]);
        await pause(page, view);
        await press(page, view, 'material-steel');
        const after = await cost(page);
        expect.soft(says, `${id}: from ${before} to ${after}`).toBe(`+$${after - before}`);
        await expect(byTestId(page, 'hud-cost')).toHaveText(money(after));
        expect([await priceOf(page, 'steel', 'Steel'), await ticked(page), (await editor(page)).selection]).toEqual([T.price.current, ['steel'], { kind: 'member', id }]);
        expect.soft(await priceOf(page, 'wood', 'Wood'), `${id}: and back`).toBe(`−$${after - before}`);
        await pause(page, view);
        await press(page, view, 'undo');
        await expect(byTestId(page, 'hud-cost')).toHaveText(money(before));
        expect.soft([await priceOf(page, 'steel', 'Steel'), await ticked(page), (await editor(page)).selection]).toEqual([says, ['wood'], { kind: 'member', id }]);
        await expect(byTestId(page, 'test-start'), 'nothing tests by itself').toBeVisible();
      }
    });

    test(`AC-M23-81: ${view.name}: Too long can’t be chosen`, async ({ page }) => {
      await openToolbar(page, build.url(), STEEL);
      await useDesign(page, { schemaVersion: 1, joints: [{ id: 'J1', x: 3, y: 0 }], members: [{ id: 'M1', a: 'A1', b: 'J1', material: 'steel' }] });
      await press(page, view, 'tool-select');
      await pressScene(page, view, { x: 1.5, y: 0 });
      const before = await design(page);
      // Whether the button is off, or pressing it says why, is the build's choice; AC-M3-12's test expects today's "Max length" message.
      for (const id of ['wood', 'road']) {
        const b = byTestId(page, `material-${id}`);
        expect(await priceOf(page, id, NAMES[id])).toBe(T.price.tooLong);
        const at = (await b.boundingBox())!;
        const mid = [at.x + at.width / 2, at.y + at.height / 2] as const;
        if (view.touch) await page.touchscreen.tap(...mid);
        else await page.mouse.click(...mid);
        expect([await design(page), await ticked(page), (await editor(page)).selection?.id]).toEqual([before, ['steel'], 'M1']);
      }
    });

    test(`AC-M23-81: ${view.name}: the picked piece has a purple outline with a white edge, close against it, in Build; a joint’s ring is purple`, async ({ page }) => {
      await openToolbar(page, build.url(), STEEL);
      await useDesign(page, wood);
      const none = { purple: false, white: false, close: false, orange: false };
      expect(await roundPiece(page, TOP), 'not picked').toEqual(none);
      await press(page, view, 'tool-select');
      await pressScene(page, view, await page.evaluate((p) => window.__bridgeTest!.screenToWorld(p), await onPiece(page, TOP)));
      const picked = { purple: true, white: true, close: true, orange: false };
      expect(await roundPiece(page, TOP), 'in Build').toEqual(picked);
      expect(await roundPiece(page, 'M24'), 'and no other').toEqual(none);
      const joint = wood.joints.find((j) => j.y === 1 && j.x === 5)!;
      await pressScene(page, view, joint);
      expect((await editor(page)).selection?.kind, 'fixture check').toBe('joint');
      expect(await roundJoint(page, joint.id)).toEqual({ purple: true, orange: false });
      expect(await roundPiece(page, TOP), 'let go').toEqual(none);

    });

    test(`AC-M23-81: ${view.name}: and so has the piece you pick in Force Analysis`, async ({ page }) => {
      await openForces(page, build.url(), view, STEEL, wood);
      const picked = { purple: true, white: true, close: true, orange: false };
      for (const which of ['hard', 'pull'] as const) {
        if (which === 'pull') await pause(page, view);
        if (which === 'pull') await press(page, view, 'forces-pull');
        await pause(page, view);
        await pickPiece(page, view, TOP);
        expect(await roundPiece(page, TOP), `in Force Analysis, ${which}`).toEqual(picked);
      }
    });
  });

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M23-81: a bought pier you pick in Build is outlined in purple, and no longer once you let go', async ({ page }) => {
    await openToolbar(page, build.url(), 'river-crossing');
    await useDesign(page, { schemaVersion: 1, joints: [], members: [], piers: ['P1'] });
    const slot = (await page.evaluate(() => window.__bridgeTest!.getLevel().pierSlots)).find((s) => s.id === 'P1')!;
    expect(await roundPoint(page, { x: slot.x, y: -3 }, 40), 'not picked').toEqual({ purple: false, orange: false, amber: false });
    await press(page, LAPTOP, 'tool-select');
    await pressScene(page, LAPTOP, { x: slot.x, y: -3 });
    expect((await editor(page)).selection, 'fixture check').toEqual({ kind: 'pier', id: 'P1' });
    await page.mouse.move(700, 130);
    expect(await roundPoint(page, { x: slot.x, y: -3 }, 40)).toEqual({ purple: true, orange: false, amber: false });
    await page.keyboard.press('Escape');
    expect(await roundPoint(page, { x: slot.x, y: -3 }, 40), 'let go').toEqual({ purple: false, orange: false, amber: false });
  });

  test('AC-M23-81: a support that gave way is dark orange in Where, and purple once Force Analysis has it picked', async ({ page }) => {
    startAsNew(page);
    await failOn(page, build.url(), LAPTOP, 'soft-ground', triangles(levelOf('soft-ground'), 1, 'wood'));
    await openFix(page, LAPTOP);
    await goTo(page, LAPTOP, 'where');
    const mark = async () => {
      const { from } = (await fixMarks(page))[0];
      return roundPoint(page, await page.evaluate((p) => window.__bridgeTest!.screenToWorld(p), from), 60);
    };
    expect((await fixMarks(page))[0], 'fixture check').toMatchObject({ kind: 'anchor', id: 'A1' });
    expect(await mark(), 'in Where').toEqual({ purple: false, orange: true, amber: false });
    const at = (await levelOf('soft-ground')).anchors.find((a) => a.id === 'A1')!;
    await press(page, LAPTOP, 'fix-more');
    await expect(byTestId(page, 'forces-panel')).toBeVisible();
    expect(await roundPoint(page, at, 60), 'in Force Analysis').toEqual({ purple: true, orange: false, amber: false });
  });
  test('AC-M23-81: in Where, what went wrong keeps its dark orange outline, and isn’t purple', async ({ page }) => {
    startAsNew(page);
    await failOn(page, build.url(), LAPTOP, STEEL, wood);
    await openFix(page, LAPTOP);
    await goTo(page, LAPTOP, 'where');
    expect(await roundPiece(page, 'M18')).toMatchObject({ purple: false, orange: true });
    // Then Force Analysis picks that piece for you to look at: it's purple there.
    await pause(page, LAPTOP);
    await press(page, LAPTOP, 'fix-more');
    await expect(byTestId(page, 'forces-panel')).toBeVisible();
    expect(await roundPiece(page, 'M18')).toMatchObject({ purple: true, orange: false });
  });
});
