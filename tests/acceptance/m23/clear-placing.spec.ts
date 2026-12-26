// The reach circle and the price, on the screen (AC-M23-55, 56, 61). Contract: support/clear-page.ts. What they say, and that it's true, is
// clear-placing.test.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, editor, toScreen, useTestBuild } from '../../support/game';
import { openFreeBuild } from '../../support/free-build';
import type { Vec2 } from '../../support/hook';
import { drawnStructure } from '../../support/hook-m14';
import { openApp } from '../../support/loop';
import { Fingers } from '../../support/touch';
import { openFirstCrossing } from '../m19/support/guide';
import { contextOf, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, press, type View } from '../m20/support/toolbar';
import { tooLong } from './support/clear';
import { drawnReach, expectWhole, frames, label, labelFaults, linesOf, readOut, sceneOf, watchSaid } from './support/clear-page';
import { box, covers, openLevelAs, pressScene, wait } from './support/page';

const build = useTestBuild();
const GROUND = 'soft-ground';
const O: Vec2 = { x: 0, y: 0 };
const FAR: Vec2 = { x: 3, y: 1 };
const NEAR: Vec2 = { x: 1, y: 1 };
const WOOD = tooLong(2);
const message = (page: Page) => byTestId(page, 'message');

async function openGround(page: Page, view: View): Promise<void> {
  await openLevelAs(page, build.url(), view, GROUND, { seen: `demo,discovery,${GROUND}` });
  await press(page, view, 'material-wood');
}
/** The circle is drawn round this point, 2 m across each way, inside the build area. */
async function expectCircle(page: Page, at: Vec2, metres: number, what: string): Promise<void> {
  const [c, p, q] = [await drawnReach(page), await toScreen(page, at), await toScreen(page, { x: at.x + metres, y: at.y })];
  expect(c, `${what}: the circle is there`).not.toBeNull();
  expect(Math.hypot(c!.at.x - p.x, c!.at.y - p.y), `${what}: round your start`).toBeLessThan(1);
  expect(Math.abs(c!.radius - (q.x - p.x)), `${what}: as far as it reaches`).toBeLessThan(1);
}

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW] as readonly View[]) {
  test.describe(view.name, () => {
    // One device pixel to a CSS one, on the iPad too: the layout is the same, and it draws four times as fast.
    test.use({ ...contextOf(view), deviceScaleFactor: 1 });

    test(`AC-M23-55: ${view.name}: a piece that’s too long: the circle and the message, whole, until the next press, after a ${view.touch ? 'tap' : 'click'} and after a drag`, async ({ page }) => {
      await openGround(page, view);
      const said = await watchSaid(page, 'message');
      await pressScene(page, view, O);
      await pressScene(page, view, FAR);
      const showing = async (what: string) => {
        await expect(message(page), what).toHaveText(WOOD.message);
        await expectCircle(page, O, 2, what);
      };
      await showing('at once');
      await expectWhole(page, 'message');
      expect(await readOut(page, 'message')).toBe(true);
      await wait(page, 8_000);
      await showing('8 seconds later');
      expect(await said(), 'AC-M23-61: read out once').toEqual([WOOD.message]);
      await pressScene(page, view, NEAR);
      expect((await design(page)).members, 'from the same start').toHaveLength(1);
      await expect(message(page)).toBeHidden();
      expect(await drawnReach(page)).toBeNull();
      await press(page, view, 'cancel-placement');

      const [a, b] = [await toScreen(page, O), await toScreen(page, FAR)];
      if (view.touch) await (await Fingers.on(page)).drag(a, b);
      else {
        await page.mouse.move(a.x, a.y);
        await page.mouse.down();
        await page.mouse.move(b.x, b.y, { steps: 6 });
        await expect(label(page), 'before you let go').toHaveText(WOOD.label);
        await page.mouse.up();
      }
      expect((await editor(page)).placing, 'nothing half done').toBeNull();
      await wait(page, 8_000);
      await showing('after a drag');
      await expect(label(page)).toBeHidden();
      await press(page, view, 'tool-select');
      await expect(message(page)).toBeHidden();
      expect(await drawnReach(page)).toBeNull();
    });

    test(`AC-M23-56: ${view.name}: near every edge of the scene the label is whole and covers neither end of the piece`, async ({ page }) => {
      test.setTimeout(90_000);
      await openGround(page, view);
      await press(page, view, 'left-rail-toggle'); // so that the scene goes to the edge
      const s = await sceneOf(page);
      const [cx, cy] = [s.x + s.width / 2, s.y + s.height / 2];
      const [l, r, t, b] = [s.x + 14, s.x + s.width - 14, s.y + 14, s.y + s.height - 14];
      const edges: Record<string, Vec2> = { left: { x: l, y: cy }, right: { x: r, y: cy }, top: { x: cx, y: t }, bottom: { x: cx, y: b }, 'bottom right': { x: r, y: b }, 'bottom left': { x: l, y: b }, 'top right': { x: r, y: t } };
      const fingers = view.touch ? await Fingers.on(page) : null;
      const end: Vec2 = { x: 4, y: 1 };
      let looked = 0;
      for (const [where, at] of Object.entries(edges)) {
        // The view is moved so that the piece's end is there.
        const now = await toScreen(page, end);
        await page.evaluate(([dx, dy]) => {
          const c = window.__bridgeTest!.getCamera();
          window.__bridgeTest!.setCamera({ center: { x: c.center.x + dx / c.zoom, y: c.center.y - dy / c.zoom } });
        }, [now.x - at.x, now.y - at.y]);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [0.5, 0], [0, 0.5]]) {
          const [from, to] = [await toScreen(page, { x: end.x + dx, y: end.y + dy }), await toScreen(page, end)];
          if (from.x < l - 1 || from.x > r + 1 || from.y < t - 1 || from.y > b + 1) continue;
          looked++;
          const how = `${where}, from ${dx}, ${dy}`;
          if (fingers) {
            await fingers.down([from]);
            await fingers.slide([from], [to], 3);
          } else {
            await page.mouse.click(from.x, from.y);
            await page.mouse.move(to.x, to.y);
          }
          expect((await linesOf(page, 'placement-tooltip')).length, `${how}: two lines`).toBe(2);
          expect(await labelFaults(page, { start: from, end: to }), how).toEqual([]);
          if (fingers) {
            await fingers.move([from]); // back to the start, which places nothing
            await fingers.up();
          }
          await page.keyboard.press('Escape');
          if (fingers) {
            // After a tap, the label by the start.
            await fingers.tap(to);
            await expect(label(page), how).toBeVisible();
            expect(await labelFaults(page, { start: to }), `${how}: after a tap`).toEqual([]);
            await page.keyboard.press('Escape');
          }
          expect((await editor(page)).placing, 'fixture check').toBeNull();
        }
      }
      expect(looked, 'fixture check: pieces looked at').toBeGreaterThan(25);
      expect((await design(page)).members).toHaveLength(0);
    });
  });
}

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M23-55: the circle is only an outline, inside the build area: supports, joints and everything outside it look the same', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openGround(page, LAPTOP);
    await page.evaluate(() => (window.__bridgeTest as unknown as { setSceneryClock(s: number): void }).setSceneryClock(0));
    const move = async (p: Vec2) => {
      const s = await toScreen(page, p);
      await page.mouse.move(s.x, s.y);
    };
    const canvas = byTestId(page, 'scene-canvas');
    /** Keep a copy of the scene, or say how far from the circle's line the points are that have changed since. */
    const snap = async (compare?: { at: Vec2; radius: number }) => {
      await frames(page);
      return canvas.evaluate((c, compare) => {
        const { width, height } = c as HTMLCanvasElement;
        const now = (c as HTMLCanvasElement).getContext('2d')!.getImageData(0, 0, width, height).data;
        const w = window as unknown as { __was?: Uint8ClampedArray };
        const was = w.__was;
        w.__was = now;
        if (!compare || !was) return null;
        const out = { onLine: 0, elsewhere: 0, box: [width, height, 0, 0] };
        for (let i = 0; i < now.length; i += 4) {
          if (Math.abs(now[i] - was[i]) + Math.abs(now[i + 1] - was[i + 1]) + Math.abs(now[i + 2] - was[i + 2]) < 12) continue;
          const [x, y] = [(i / 4) % width, Math.floor(i / 4 / width)];
          if (Math.abs(Math.hypot(x - compare.at.x, y - compare.at.y) - compare.radius) < 6) out.onLine++;
          else out.elsewhere++;
          out.box = [Math.min(out.box[0], x), Math.min(out.box[1], y), Math.max(out.box[2], x), Math.max(out.box[3], y)];
        }
        return out;
      }, compare);
    };
    // Refused by a drag, so there's no piece in hand: only the circle is new.
    await move(FAR);
    await snap();
    await page.mouse.move(...Object.values(await toScreen(page, O)) as [number, number]);
    await page.mouse.down();
    await move(FAR);
    await page.mouse.up();
    const c = (await drawnReach(page))!;
    const changed = (await snap(c))!;
    expect(changed.onLine, 'the line is drawn').toBeGreaterThan(200);
    expect(changed.elsewhere, 'nothing inside or outside it changes').toBeLessThan(10);
    const { area } = c;
    expect(area.x, 'fixture check: the circle would go outside the build area').toBeGreaterThan(c.at.x - c.radius);
    expect(changed.box[0], 'kept inside it').toBeGreaterThanOrEqual(area.x - 2);
    expect(changed.box[1]).toBeGreaterThanOrEqual(area.y - 2);
    expect(changed.box[2]).toBeLessThanOrEqual(area.x + area.width + 2);
    expect(changed.box[3]).toBeLessThanOrEqual(area.y + area.height + 2);
    // Dashed, in a dark or a light line: it reads in shades of grey.
    expect(changed.onLine / (4 * c.radius), 'and it isn’t a colour alone: a line you can see').toBeGreaterThan(0.5);
    await page.keyboard.press('Escape');
    await frames(page);
    expect(await drawnReach(page), 'Esc').toBeNull();
  });

  test('AC-M23-56: with Mirror the other half is drawn too; past the budget it’s in words; M by the keyboard updates the label at once', async ({ page }) => {
    await openLevelAs(page, build.url(), LAPTOP, 'first-crossing', { seen: 'demo' });
    await press(page, LAPTOP, 'material-wood');
    await pressScene(page, LAPTOP, O);
    const at = await toScreen(page, NEAR);
    await page.mouse.move(at.x, at.y);
    await expect(label(page)).toBeVisible();
    const previews = async () => (await drawnStructure(page)).members.filter((m) => m.id === null);
    expect(await previews()).toHaveLength(1);
    expect((await linesOf(page, 'placement-tooltip'))[0]).toBe('1.41 m · Wood · $71');
    await page.keyboard.press('m');
    expect((await linesOf(page, 'placement-tooltip'))[0]).toBe('1.41 m · Wood · $141 for both');
    const [mine, other] = await previews();
    const middle = (await toScreen(page, { x: 4, y: 0 })).x;
    for (const [p, q] of [[mine.from, other.from], [mine.to, other.to]]) {
      expect(Math.abs(p.x + q.x - 2 * middle), 'reflected').toBeLessThan(1);
      expect(Math.abs(p.y - q.y)).toBeLessThan(1);
    }
    expect(await readOut(page, 'placement-tooltip'), 'AC-M23-61: the price isn’t read out').toBe(false);
    await page.keyboard.press('Escape');
    expect(await previews(), 'cancelled').toHaveLength(0);

    // The same level with hardly any budget.
    await page.evaluate(() => {
      const l = window.__bridgeTest!.getLevel();
      window.__bridgeTest!.loadLevel({ schemaVersion: 1, id: 'tight', gridSpacing: 1, terrain: { banks: [] }, anchors: l.anchors, buildArea: l.buildArea, materials: ['road', 'wood'], budget: 50 });
    });
    await press(page, LAPTOP, 'material-wood');
    await pressScene(page, LAPTOP, O);
    const there = await toScreen(page, NEAR);
    await page.mouse.move(there.x, there.y);
    expect(await linesOf(page, 'placement-tooltip')).toEqual(['1.41 m · Wood · $71', '$21 over budget']);
    // Revised 2026-12-25 (the user's play-test; the user agreed): amber over budget, red only for a piece that can't be placed.
    await expect(label(page)).toHaveClass(/\bover\b/);
    await expect(label(page)).not.toHaveClass(/\binvalid\b/);
    const far = await toScreen(page, FAR);
    await page.mouse.move(far.x, far.y);
    await expect(label(page)).toHaveClass(/\binvalid\b/);
    await expect(label(page)).not.toHaveClass(/\bover\b/);
    await page.mouse.move(there.x, there.y);
    await page.mouse.click(there.x, there.y);
    expect((await design(page)).members, 'you can still place it').toHaveLength(1);
    await expect(byTestId(page, 'hud-over-budget')).toHaveText('Over by $21'); // M23 revision (AC-M23-87)
  });

  test('AC-M23-56: moving the pointer writes nothing to storage; free build has one line', async ({ page }) => {
    await openGround(page, LAPTOP);
    const state = async () => JSON.stringify([await design(page), (await editor(page)).canUndo, await page.evaluate(() => Object.entries(localStorage).sort())]);
    await pressScene(page, LAPTOP, O);
    const before = await state();
    await page.evaluate(() => {
      const w = window as unknown as { __writes: number };
      w.__writes = 0;
      const real = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k: string, v: string) {
        w.__writes++;
        real.call(this, k, v);
      };
    });
    for (let i = 0; i < 20; i++) {
      const s = await toScreen(page, { x: i / 6, y: Math.sin(i) });
      await page.mouse.move(s.x, s.y);
    }
    await expect(label(page), 'fixture check').toBeVisible();
    expect(await state()).toBe(before);
    expect(await page.evaluate(() => (window as unknown as { __writes: number }).__writes)).toBe(0);

    await page.reload();
    await openApp(page, build.url());
    await openFreeBuild(page);
    await press(page, LAPTOP, 'material-wood');
    await pressScene(page, LAPTOP, O);
    const s = await toScreen(page, NEAR);
    await page.mouse.move(s.x, s.y);
    expect(await linesOf(page, 'placement-tooltip')).toEqual(['1.41 m · Wood · $71']);
  });
});

for (const view of [LAPTOP, IPAD_VIEW] as readonly View[])
  test.describe(`${view.name}, level 1’s guide`, () => {
    test.use({ ...contextOf(view), deviceScaleFactor: 1 });

    test(`AC-M23-55: ${view.name}: with level 1’s guide open, its card hides neither the message nor the label`, async ({ page }) => {
      await openFirstCrossing(page, build.url());
      if (await byTestId(page, 'guide-start').isVisible()) await press(page, view, 'guide-start');
      await expect(byTestId(page, 'guide-panel')).toBeVisible();
      await press(page, view, 'material-wood');
      await pressScene(page, view, O);
      if (!view.touch) {
        const s = await toScreen(page, NEAR);
        await page.mouse.move(s.x, s.y);
      }
      await expect(label(page)).toBeVisible();
      expect(await linesOf(page, 'placement-tooltip'), 'fixture check: the new label').toHaveLength(2);
      const guide = await box(page, 'guide-panel');
      expect(covers(guide, await box(page, 'placement-tooltip')), 'the label').toBe(false);
      await pressScene(page, view, FAR);
      await expect(message(page)).toHaveText(WOOD.message);
      expect(covers(guide, await box(page, 'message')), 'the message').toBe(false);
      await expectCircle(page, O, 2, 'the circle');
    });
  });
