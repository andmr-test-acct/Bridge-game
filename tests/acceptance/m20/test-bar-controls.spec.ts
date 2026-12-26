// M20b acceptance: Pause, Play and Slow-mo (AC-M20-30, the browser half), and changing from the toolbar to the Test bar and back
// (AC-M20-31). Contract: support/test-run.ts. The focus moves to a bar itself ("sim-bar", or `.toolbar`), not to a button in it.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, useTestBuild } from '../../support/game';
import { simM7 } from '../../support/hook-m07';
import { screen } from '../../support/loop';
import { focused, openWith, sim, startAndHold, toResult } from './support/test-run';
import { contextOf, LAPTOP, MAIN_VIEWS, press, type Box, type View } from './support/toolbar';

const build = useTestBuild();
const state = async (page: Page) => {
  const s = await sim(page);
  return s && { paused: s.paused, speed: s.speed };
};
const icon = (page: Page, id: string) => byTestId(page, id).locator('svg').getAttribute('data-icon');

/** Two quick presses at the same place: a double click, or a double tap. */
async function pressTwice(page: Page, view: View, id: string) {
  const b = (await byTestId(page, id).boundingBox()) as Box;
  const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
  if (!view.touch) return page.mouse.dblclick(x, y);
  await page.touchscreen.tap(x, y);
  await page.touchscreen.tap(x, y);
}

for (const view of MAIN_VIEWS) {
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M20-30: ${view.name}: one button pauses and plays; Slow-mo switches on and off, and leaves a paused test paused`, async ({ page }) => {
      await openWith(page, build.url(), 'river-crossing');
      await press(page, view, 'test-start');
      const slow = byTestId(page, 'sim-slowmo');
      await expect(byTestId(page, 'sim-pause')).toHaveText('Pause');
      expect(await icon(page, 'sim-pause')).toBe('pause');
      await expect(byTestId(page, 'sim-play'), 'one button, not two').toHaveCount(0);
      await expect(slow).toHaveAttribute('aria-pressed', 'false');
      const width = (await byTestId(page, 'sim-pause').boundingBox())!.width;

      await press(page, view, 'sim-pause');
      expect(await state(page)).toEqual({ paused: true, speed: 1 });
      await expect(byTestId(page, 'sim-play')).toHaveText('Play');
      expect(await icon(page, 'sim-play')).toBe('play');
      await expect(byTestId(page, 'sim-pause')).toHaveCount(0);
      expect((await byTestId(page, 'sim-play').boundingBox())!.width, 'its width doesn’t change').toBeCloseTo(width, 0);

      const at = (await simM7(page))!.frame;
      await press(page, view, 'sim-slowmo');
      expect(await state(page), 'Slow-mo while paused only changes the speed').toEqual({ paused: true, speed: 0.25 });
      await expect(slow, 'and shows it').toHaveAttribute('aria-pressed', 'true');
      await page.clock.runFor(500);
      expect((await simM7(page))!.frame, 'nothing has moved').toBe(at);
      await press(page, view, 'sim-play');
      expect(await state(page), 'Play goes on at that speed').toEqual({ paused: false, speed: 0.25 });
      await press(page, view, 'sim-slowmo');
      expect(await state(page), 'and off again, still running').toEqual({ paused: false, speed: 1 });
      await expect(slow).toHaveAttribute('aria-pressed', 'false');

      await press(page, view, 'sim-slowmo');
      await press(page, view, 'sim-reset');
      expect(await sim(page)).toBeNull();
      await expect(byTestId(page, 'test-speed'), 'the Speed you chose for the next test is as it was').toHaveText('Normal'); // M23 revision (AC-M23-78): a dial, with "Speed" in its name for screen readers
      await press(page, view, 'test-speed');
      await press(page, view, 'test-start');
      await expect(slow, 'a test started in slow motion').toHaveAttribute('aria-pressed', 'true');
      await press(page, view, 'sim-slowmo');
      expect(await state(page)).toEqual({ paused: false, speed: 1 });
      await press(page, view, 'sim-reset');
      await expect(byTestId(page, 'test-speed')).toHaveText('Slow-mo ¼×');
    });

    test(`AC-M20-31: ${view.name}: a double ${view.touch ? 'tap' : 'click'} counts once: on Test the test runs on, on Back to build nothing in the toolbar is pressed`, async ({ page }) => {
      await openWith(page, build.url(), 'river-crossing');
      const before = await design(page);
      await pressTwice(page, view, 'test-start');
      await page.clock.runFor(300);
      expect(await state(page), 'the test runs').toEqual({ paused: false, speed: 1 });

      const speed = await byTestId(page, 'test-speed').textContent();
      // Revised 2026-12-24 (the user agreed). By touch, taps here within 0.4 s of the first one on Test would still count as part of that double tap. In real time.
      if (view.touch) await page.waitForTimeout(450);
      await pressTwice(page, view, 'sim-reset');
      await page.clock.runFor(300);
      expect(await sim(page), 'back in Build, with no new test').toBeNull();
      expect(await screen(page)).toBe('build');
      expect(await design(page)).toEqual(before);
      expect(await byTestId(page, 'test-speed').textContent()).toBe(speed);
      await expect(byTestId(page, 'sim-bar')).toBeHidden();
      await expect(byTestId(page, 'test-start')).toBeVisible();
    });

    test(`AC-M20-31: ${view.name}: separate presses all count, however soon`, async ({ page }) => {
      await openWith(page, build.url(), 'river-crossing');
      await press(page, view, 'test-start');
      await press(page, view, 'sim-pause');
      expect(await state(page), 'Test, then Pause at once').toEqual({ paused: true, speed: 1 });
      await press(page, view, 'sim-reset');
      // Back to build and Test share a place, so by touch a second tap there counts once it's no longer a double tap.
      if (view.touch) await page.waitForTimeout(500);
      await press(page, view, 'test-start');
      expect(await state(page), 'Back to build, then Test again').toEqual({ paused: false, speed: 1 });
    });
  });
}

test.describe('laptop, by keyboard', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M20-30: P pauses and plays, S does what Slow-mo does, T does nothing during a test, and Esc goes back to Build', async ({ page }) => {
    await openWith(page, build.url(), 'river-crossing');
    await page.keyboard.press('t');
    const seen = [await state(page)];
    for (const key of ['s', 'p', 's', 's', 'p', 's', 't']) {
      await page.keyboard.press(key);
      seen.push(await state(page));
    }
    expect(seen).toEqual([
      { paused: false, speed: 1 },
      { paused: false, speed: 0.25 },
      { paused: true, speed: 0.25 },
      { paused: true, speed: 1 },
      { paused: true, speed: 0.25 },
      { paused: false, speed: 0.25 },
      { paused: false, speed: 1 },
      { paused: false, speed: 1 },
    ]);
    await page.keyboard.press('Escape');
    expect(await sim(page)).toBeNull();
    await expect(byTestId(page, 'test-start')).toBeVisible();
  });

  test('AC-M20-31: the focus moves to the bar that comes, never to a button that a second Enter would press; Tab goes on from its left', async ({ page }) => {
    await openWith(page, build.url(), 'river-crossing');
    await byTestId(page, 'test-start').focus();
    await page.keyboard.press('Enter');
    await expect.poll(() => focused(page)).toBe('sim-bar');
    await page.keyboard.press('Enter');
    expect(await state(page), 'a second Enter does nothing').toEqual({ paused: false, speed: 1 });
    const order: string[] = [];
    for (let i = 0; i < 4; i++) {
      await page.keyboard.press('Tab');
      order.push(await focused(page));
    }
    expect(order).toEqual(['fit-view', 'sim-pause', 'sim-slowmo', 'sim-reset']);
    await page.keyboard.press('Enter');
    expect(await sim(page), 'Enter on Back to build').toBeNull();
    const inToolbar = () => page.evaluate(() => [!!document.activeElement?.matches('.toolbar'), document.activeElement?.tagName]);
    await expect.poll(inToolbar).toEqual([true, 'DIV']);
    await page.keyboard.press('Enter');
    expect(await sim(page), 'a second Enter does nothing').toBeNull();
    await page.keyboard.press('Tab');
    expect(await focused(page)).toBe('levels-button');
  });

  test('AC-M20-31: the focus after a pass is on Next level, and moves to the toolbar on the way back; a test started by T leaves it alone', async ({ page }) => {
    await openWith(page, build.url(), 'soft-ground');
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.keyboard.press('t');
    expect(await sim(page), 'fixture check: T started it').not.toBeNull();
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
    await page.keyboard.press('Escape');
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);

    await toResult(page, LAPTOP);
    await expect(byTestId(page, 'result-next')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(byTestId(page, 'result-back')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect.poll(() => page.evaluate(() => !!document.activeElement?.matches('.toolbar'))).toBe(true);
  });

  test('AC-M20-31: screen readers meet one bar at a time, and the outcome in one place', async ({ page }) => {
    await openWith(page, build.url(), 'river-crossing');
    const tools = page.getByRole('toolbar', { name: 'Builder tools' });
    const controls = page.getByRole('toolbar', { name: 'Test controls' });
    await expect(tools).toHaveCount(1);
    await expect(controls).toHaveCount(0);
    await startAndHold(page, LAPTOP);
    await expect(controls).toHaveCount(1);
    await expect(tools).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Undo' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Back to build' })).toHaveCount(1);
    await expect(byTestId(page, 'sim-status')).toHaveAttribute('role', 'status');
    await expect(byTestId(page, 'sim-status')).toHaveText('');
    await press(page, LAPTOP, 'sim-reset');
    await toResult(page, LAPTOP);
    await expect(page.locator('[role="status"]').filter({ hasText: 'every vehicle made it across' })).toHaveCount(1);
  });

  test('AC-M20-31: a click beside the result panel, and the browser’s Back button, leave the Test bar too', async ({ page }) => {
    await openWith(page, build.url(), 'soft-ground');
    await toResult(page, LAPTOP);
    await page.mouse.click(700, 300);
    await expect(byTestId(page, 'sim-bar')).toBeHidden();
    await expect(byTestId(page, 'test-start')).toBeVisible();
    await startAndHold(page, LAPTOP);
    await page.goBack();
    await expect(byTestId(page, 'level-select')).toBeVisible();
    expect(await sim(page)).toBeNull();
    await expect(byTestId(page, 'sim-bar')).toBeHidden();
  });
});
