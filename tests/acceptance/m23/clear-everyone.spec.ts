// Clear and honest, for everyone (AC-M23-61): without colour, read out once, big enough to tap, and still with Reduce Motion. By keyboard: the strip's
// hint button is in clear-hints.spec.ts, Mirror and Esc in clear-placing.spec.ts, the badge's button in clear-result.spec.ts. Contract:
// support/clear-page.ts.
import { expect, test, type Page } from '@playwright/test';
import { fastForwardUntil } from '../../support/clock';
import { byTestId, toScreen, useTestBuild } from '../../support/game';
import { useDesign } from '../../support/loop';
import { expectTouchable, Fingers } from '../../support/touch';
import { contextOf, IPAD_VIEW, LAPTOP, press } from '../m20/support/toolbar';
import { CLEAR, fill, tooLong } from './support/clear';
import { drawnReach, frames, label, linesOf, readOut, watchSaid } from './support/clear-page';
import { wrong } from './support/fix-page';
import { moving, openLevelAs, pressScene, wait } from './support/page';

const build = useTestBuild();
const GROUND = 'soft-ground';
const O = { x: 0, y: 0 };
const FAR = { x: 3, y: 1 };
const { message } = tooLong(2);
const open = async (page: Page, view = LAPTOP) => {
  await openLevelAs(page, build.url(), view, GROUND, { seen: `demo,discovery,${GROUND}` });
  await press(page, view, 'material-wood');
};

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M23-61: the refusal and the outcome are read out once each; the price isn’t, however far you move', async ({ page }) => {
    await open(page);
    const said = await watchSaid(page, 'message');
    await pressScene(page, LAPTOP, O);
    const prices = new Set<string>();
    for (let i = 1; i <= 12; i++) {
      const p = await toScreen(page, { x: i / 8, y: i / 12 });
      await page.mouse.move(p.x, p.y);
      prices.add((await linesOf(page, 'placement-tooltip'))[0]);
    }
    expect(prices.size, 'fixture check: the price changed').toBeGreaterThan(2);
    expect([await readOut(page, 'placement-tooltip'), await readOut(page, 'message')]).toEqual([false, true]);
    await pressScene(page, LAPTOP, FAR);
    for (let i = 0; i < 6; i++) {
      const p = await toScreen(page, { x: 1 + i / 10, y: 0.5 });
      await page.mouse.move(p.x, p.y);
      await wait(page, 700);
    }
    expect(await said()).toEqual([message]);
    await page.keyboard.press('Escape');

    await useDesign(page, wrong(GROUND));
    await press(page, LAPTOP, 'test-start');
    const outcome = await watchSaid(page, 'sim-status');
    await fastForwardUntil(page, () => byTestId(page, 'result-panel').isVisible(), 60_000, 100);
    expect(await outcome()).toEqual([fill(CLEAR.bar.fell, { vehicle: 'truck' })]);
    expect(await readOut(page, 'sim-status')).toBe(true);
  });

  test('AC-M23-61: with Reduce Motion the circle is there at once and stands still; it shows in shades of grey', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    /** The scene in shades of grey. */
    const grey = () =>
      byTestId(page, 'scene-canvas').evaluate((c) => {
        const { width, height } = c as HTMLCanvasElement;
        const { data } = (c as HTMLCanvasElement).getContext('2d')!.getImageData(0, 0, width, height);
        const all = window as unknown as { __grey: Uint8Array[] };
        const now = new Uint8Array(width * height);
        for (let i = 0; i < now.length; i++) now[i] = 0.299 * data[4 * i] + 0.587 * data[4 * i + 1] + 0.114 * data[4 * i + 2];
        (all.__grey ??= []).push(now);
      });
    // Refused by a drag, with the pointer in the same place before and after: only the circle is new.
    const [a, b] = [await toScreen(page, O), await toScreen(page, FAR)];
    await page.mouse.move(b.x, b.y);
    await frames(page);
    await grey();
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
    await page.mouse.move(b.x, b.y);
    await page.mouse.up();
    await frames(page);
    await grey();
    const c = (await drawnReach(page))!;
    await wait(page, 2_000);
    await frames(page);
    await grey();
    const seen = await page.evaluate((c) => {
      const [before, after, later] = (window as unknown as { __grey: Uint8Array[] }).__grey;
      const width = (document.querySelector('[data-testid="scene-canvas"]') as HTMLCanvasElement).width;
      let [shown, looked, moved] = [0, 0, 0];
      for (let deg = -80; deg <= 80; deg += 2) {
        const [cos, sin] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
        let most = 0;
        for (let r = c.radius - 4; r <= c.radius + 4; r += 0.5) {
          const [x, y] = [Math.round(c.at.x + r * cos), Math.round(c.at.y + r * sin)];
          if (x < c.area.x || y < c.area.y || x > c.area.x + c.area.width || y > c.area.y + c.area.height) continue;
          most = Math.max(most, Math.abs(after[y * width + x] - before[y * width + x]));
          if (Math.abs(later[y * width + x] - after[y * width + x]) > 6) moved++;
        }
        looked++;
        if (most >= 40) shown++;
      }
      return { shown: shown / looked, moved };
    }, c);
    expect(seen.shown, 'you can see most of the way round it').toBeGreaterThan(0.5);
    expect(seen.moved, 'it stands still').toBe(0);
    expect(await moving(page, ['message', 'placement-tooltip'])).toEqual([]);
    await expect(byTestId(page, 'message')).toHaveText(message);
  });
});

test.describe(IPAD_VIEW.name, () => {
  test.use(contextOf(IPAD_VIEW));

  test('AC-M23-61: by touch, Cancel and the materials are 44 px with the circle up, and neither the label nor the message stops a press on the scene', async ({ page }) => {
    await open(page, IPAD_VIEW);
    await pressScene(page, IPAD_VIEW, O);
    await pressScene(page, IPAD_VIEW, FAR);
    await expect(byTestId(page, 'message')).toHaveText(message);
    await expect(label(page)).toBeVisible();
    await expectTouchable(page, page.locator('[data-testid="cancel-placement"], [data-testid^="material-"]:visible'));
    for (const id of ['message', 'placement-tooltip']) {
      const b = (await byTestId(page, id).boundingBox())!;
      expect(await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.tagName, [b.x + b.width / 2, b.y + b.height / 2]), id).toBe('CANVAS');
    }
    await (await Fingers.on(page)).tap(await toScreen(page, { x: 1, y: 1 }));
    await expect(byTestId(page, 'message')).toBeHidden();
  });
});
