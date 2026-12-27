import { expect, test, type Page } from '@playwright/test';
import { positionsOf } from '../../../src/core/design';
import { failureLine } from '../../../src/scoring/banner';
import { toScreen, useTestBuild } from '../../support/game';
import { drawnStructure } from '../../support/hook-m14';
import { drawnVehicles, effects } from '../../support/hook-m14b';
import { setSceneryClock } from '../../support/hook-m14c';
import { openReplay, openWarren, testToResult } from '../../support/replay';
import { drawnGround } from '../s03/hook';
import { DEFAULT_LEVEL as SITE } from '../../../src/core/level';
import type { Design } from '../../../src/core/design';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { createEvents } from '../../../src/physics/events/engine';
import { loadFixture } from '../../support/game';
import { card, d, marks, press, recorded, scene, shake, state, step } from './room';

const build = useTestBuild();
test.use({ deviceScaleFactor: 1 });
const where = { id: 'M5', colour: '#b34f00', edge: '#ffffff' };

test('AC-S4-05: one chosen strength, one purple Shake it and the current and next strengths', async ({ page }) => {
  await scene(page, build.url());
  const dock = d(page, 'dock'), status = d(page, 'status');
  await expect(status).toHaveRole('status');
  await expect(status).toContainText(/Ready.*Severe earthquake/i);
  await expect(dock).toContainText('Earthquake');
// Revised 2026-12-26 (S5: Disaster button leads the dock; the user agreed)
  // Revised 2026-12-27 (S11: the row in groups, the big button last, and Put it back is Reset; the user agreed)
  await expect(dock.getByRole('button')).toHaveText([/Earthquake/, /Strong/, /Severe/, /Extreme/, /Traffic/, /Edit/, /Reset/, /Shake it!/]);
  await expect(dock.locator('[aria-pressed=true]').filter({ hasText: /Strong|Severe|Extreme/ })).toHaveText('Severe');
  expect(await dock.getByRole('button').evaluateAll(bs => bs.filter(b => getComputedStyle(b).backgroundColor === 'rgb(90, 45, 130)').map(b => b.id || b.textContent))).toHaveLength(1);
  await expect(d(page, 'shake')).toHaveCSS('background-color', 'rgb(90, 45, 130)');
  await shake(page);
  await step(page, 1);
  await expect(status).toContainText(/Severe earthquake.*Shaking/i);
  await expect(d(page, 'shake')).toHaveText('Shake again');
  await press(page, 'extreme');
  await expect(status).toContainText(/Now: Severe.*Next: Extreme/i);
  await step(page, 58);
  await d(page, 'shake').dispatchEvent('click');
  expect((await state(page))?.strength).toBe('severe');
  await step(page, 1);
  await press(page, 'shake');
  await step(page, 1);
  expect((await state(page))?.strength).toBe('extreme');
  await press(page, 'restore');
  await expect(d(page, 'shake')).toHaveText('Shake it!');
});

test('AC-S4-05: traffic off keeps the decided warning and removes the car', async ({ page }) => {
  await scene(page, build.url());
  await press(page, 'traffic');
  for (const frames of [0, 120, 260]) {
    if (frames === 120) await shake(page);
    await step(page, frames);
    await expect(d(page, 'status')).toContainText('Traffic off. A quake does much less to an empty road.');
    expect(await drawnVehicles(page)).toEqual([]);
  }
});

test('AC-S4-05: the first break immediately gets the campaign sentence and persistent Where outline', async ({ page }) => {
  await scene(page, build.url());
  const design = loadFixture<{ design: Design }>('sandbox/starter-bridge.json').design;
  const events = createEvents({ version: 1, kind: 'quake', strength: 'severe', startFrame: 0, seed: 1 });
  events.traffic.repeat = true;
  const sim = createSimulation(SITE, design, { events } as Parameters<typeof createSimulation>[2]);
  for (let i = 0; i < 215; i++) sim.step();
  const line = failureLine({ ...sim.result(), outcome: 'lose' }, sim.vehicles, () => 'car', { members: design.members, at: positionsOf(design, SITE.anchors), road: 0 });
  expect(line).toBeTruthy();
  await shake(page);
  await step(page, 214);
  expect(await marks(page)).toEqual([]);
  await expect(d(page, 'status')).not.toContainText('First break:');
  await step(page, 1);
  await expect(d(page, 'status')).toContainText('First break: ' + line);
  expect(await marks(page)).toMatchObject([where]);
  await step(page, 160);
  expect(await marks(page)).toMatchObject([where]);
  await press(page, 'restore');
  expect(await marks(page)).toEqual([]);
});

test('AC-S4-05: Strong stripes M5 above 90 percent and waits for another crossing without flag confetti', async ({ page }) => {
  await scene(page, build.url());
  await shake(page, 'strong');
  await step(page, 217);
  expect((await drawnStructure(page)).members.find(m => m.id === 'M5')).toMatchObject({ nearLimit: { kind: 'stripes', colour: '#ffffff' } });
  for (const n of [110, 4, 5, 30]) {
    await step(page, n);
    expect((await effects(page)).map(e => e.kind)).not.toContain('confetti');
  }
  await expect(d(page, 'status')).toContainText(/Shaking stopped.*waiting.*car.*cross/i);
});

const picture = async (p: Page) => {
  await drawnStructure(p);
  return p.getByTestId('scene-canvas').evaluate(e => (e as HTMLCanvasElement).toDataURL());
};
async function replayStart(page: Page) {
  await scene(page, build.url());
  await setSceneryClock(page, 0);
  await shake(page);
  await step(page, 600);
  await expect(d(page, 'skip')).toBeVisible();
  await expect(d(page, 'dock')).toBeHidden();
  await expect(d(page, 'card')).toBeHidden();
  await expect(page.getByTestId('replay-bar')).toBeHidden();
}

for (const touch of [false, true]) {
  test.describe(touch ? 'touch' : 'mouse', () => {
    test.use({ hasTouch: touch, viewport: { width: 1024, height: 768 } });
    test(`AC-S4-06: ${touch ? 'tap' : 'click'} on scene never skips and top-right Skip waits 0.8 seconds`, async ({ page }) => {
      await replayStart(page);
      const skip = d(page, 'skip');
      const box = (await skip.boundingBox())!;
      expect(box.x).toBeGreaterThan(768);
      expect(box.y).toBeLessThan(192);
      await page.clock.runFor(750);
      await skip.dispatchEvent('click');
      await expect(skip).toBeVisible();
      await page.clock.runFor(100);
      if (touch) await page.touchscreen.tap(500, 380);
      else await page.mouse.click(500, 380);
      await expect(skip).toBeVisible();
      if (touch) await skip.tap();
      else await skip.click();
      await expect(d(page, 'card')).toBeVisible();
    });
  });
}

test('AC-S4-06: Watch again repeats the slow recorded collapse without advancing the live run', async ({ page }) => {
  await replayStart(page);
  const before = await state(page);
  await expect(d(page, 'status')).toContainText(/Replay.*road/i);
  expect(await marks(page)).toMatchObject([where]);
  const first = await picture(page);
  await page.clock.runFor(1200);
  const later = await picture(page);
  expect(later === first).toBe(false);
  expect((await state(page))?.frame).toBe(before?.frame);
  await page.clock.runFor(1700);
  await expect(d(page, 'skip')).toBeVisible();
  await page.clock.runFor(10000);
  await expect(d(page, 'card')).toBeVisible();
  await page.clock.runFor(550);
  await press(page, 'watch');
  expect((await picture(page)) === first).toBe(true);
  await page.clock.runFor(1200);
  expect((await picture(page)) === later).toBe(true);
  await page.keyboard.press('Escape');
  await expect(d(page, 'card')).toBeVisible();
});

test('AC-S4-06: held replay marks the closest call and returns to the card', async ({ page }) => {
  await scene(page, build.url());
  await card(page, 'strong');
  await page.clock.runFor(550);
  await press(page, 'watch');
  await expect(d(page, 'status')).toContainText(/closest call.*road.*94%/i);
  expect(await marks(page)).toMatchObject([where]);
  await expect(d(page, 'card')).toBeHidden();
  await page.clock.runFor(8000);
  await expect(d(page, 'card')).toBeVisible();
});

test('AC-S4-06: reduced motion gives three stills, recorded offset at the break, steady camera and Skip', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await replayStart(page);
  const camera = () => page.evaluate(() => window.__bridgeTest!.getCamera());
  const initial = await camera();
  const frames = new Set<string>();
  for (const i of [1, 2, 3]) {
    if (i > 1) await press(page, 'next-still');
    await expect(d(page, 'status')).toContainText(`Still ${i} of 3`);
    const shot = await picture(page);
    frames.add(shot);
    await page.clock.runFor(1000);
    expect((await picture(page)) === shot).toBe(true);
    expect(await camera()).toEqual(initial);
    if (i === 2) {
      expect(await marks(page)).toMatchObject([where]);
      const offset = (await recorded(page, 215)).event!.offset;
      const expected = await toScreen(page, offset);
      const start = (await drawnGround(page)).roadEnds[0];
      expect(Math.abs(start.x - expected.x)).toBeLessThan(1);
      expect(Math.abs(start.y - expected.y)).toBeLessThan(1);
    }
  }
  expect(frames.size).toBe(3);
  await press(page, 'skip');
  await expect(d(page, 'card')).toBeVisible();
});

test('AC-S4-06: ordinary campaign replay retains its controls and no disaster labels or cards', async ({ page }) => {
  await openWarren(page, build.url(), 'wood', ['truck']);
  await testToResult(page);
  await expect(d(page, 'card')).toBeHidden();
  await expect(page.getByTestId('celebration')).toHaveCount(0);
  const replay = await openReplay(page);
  const bar = page.getByTestId('replay-bar');
  expect(await bar.locator('button').evaluateAll(bs => bs.map(b => b.dataset.testid))).toEqual(
    ['pause','play','slowmo','step-back','step-forward','prev-mark','jump-failure','next-mark','fix','close','build'].map(s => 'replay-' + s));
  await expect(bar).not.toContainText(/earthquake|disaster|skip|closest call/i);
  expect(replay.marks.every(m => ['break','failure','result'].includes(m.kind))).toBe(true);
});

// Identify clip boundaries by the ground actually drawn, without assuming a particular slow-motion rate.
for (const [strength, start, end] of [['severe', 167, 335], ['strong', 169, 265]] as const) {
  test(`AC-S4-06: ${strength} replay spans recorded frames ${start} to ${end}`, async ({ page }) => {
    if (strength === 'severe') await replayStart(page);
    else {
      await scene(page, build.url());
      await card(page, 'strong');
      await page.clock.runFor(550);
      await press(page, 'watch');
    }
    const position = async () => {
      await drawnStructure(page);
      return (await drawnGround(page)).roadEnds[0];
    };
    const first = await position();
    let last = first;
    for (let i = 0; i < 300 && (await state(page))?.replaying; i++) {
      last = await position();
      await page.clock.runFor(50);
    }
    await expect(d(page, 'card')).toBeVisible();
    for (const [point, k] of [[first, start], [last, end]] as const) {
      const distances = [];
      for (let j = k - 4; j <= k + 4; j++) {
        const expected = await toScreen(page, (await recorded(page, j)).event!.offset);
        distances.push(Math.hypot(point.x - expected.x, point.y - expected.y));
      }
      expect(Math.min(...distances), 'recorded ground at frame ' + k).toBeLessThan(0.5);
    }
  });
}
