// M7 acceptance: scrubbing (AC-M7-03), marks on the scrubber and Jump to failure (AC-M7-04), and playing, slow
// Revised 2026-11-30 for AC-M13-12: after a loss the replay has resultFrame + 121 frames (a 2 s play-on; it was 3 s).
// motion, stepping and keys (AC-M7-05).
//
// Contract (data-testid, see opening.spec.ts): "replay-scrubber" is an <input type="range"> with min 0,
// max frameCount − 1 and step 1, whose value is always getReplay().frame. "replay-clock" shows the frame's simulated
// time to two decimals ("12.35 s"). One "replay-mark" per mark (data-kind, data-frame), positioned on the scrubber
// track at its frame and filled with its colour (CSS background-color): failure in the stress colours' danger red,
// break in their warning yellow, result in dark grey. "replay-jump-failure" is shown only with a failure mark;
// "replay-prev-mark" and "replay-next-mark" are disabled when there is no mark in their direction.
// Keys: P plays or pauses, S plays in slow motion, "," steps back, "." steps forward, Esc goes back to the result
// panel. With the scrubber focused, ← → step one frame and Home / End go to the first / last frame; otherwise the
// arrow keys pan the camera (AC-M12-11).
//
// Scenarios (12 m gap, Warren truss): wood under the truck fails (the first failure a little over 2 s in, then
// more breaks in the play-on, several in one frame); steel under the car wins after about 5.5 s, so its replay is
// over 8 s long.
import { expect, test, type Page } from '@playwright/test';
import { STRESS_COLOURS } from '../../../../src/render/stress-colours';
import { byTestId, useTestBuild } from '../../../support/game';
import { replay } from '../../../support/hook-m07';
import type { ReplayInfo } from '../../../support/hook-m07';
import { runTest } from '../../../support/loop';
import { clickAndRead, failureMarkFrame, openReplay, openWarren, pauseReplay, replaySecondsOver, scrubber, seek, shown } from '../../../support/replay';

const build = useTestBuild();
const camera = (page: Page) => page.evaluate(() => window.__bridgeTest!.getCamera());
const blur = (page: Page) => page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
const clockText = (frame: number) => `${(frame / 60).toFixed(2)} s`;
const rgb = (hex: string) => `rgb(${parseInt(hex.slice(1, 3), 16)}, ${parseInt(hex.slice(3, 5), 16)}, ${parseInt(hex.slice(5, 7), 16)})`;

async function woodReplay(page: Page): Promise<ReplayInfo> {
  await openWarren(page, build.url(), 'wood', ['truck']);
  const r = await runTest(page);
  expect(r.failure?.memberId, 'fixture check: a member breaks').toBeTruthy();
  const opened = await openReplay(page);
  expect(failureMarkFrame(opened)).not.toBeNull();
  return opened;
}

async function steelReplay(page: Page): Promise<ReplayInfo> {
  await openWarren(page, build.url(), 'steel', ['car']);
  expect((await runTest(page)).outcome, 'fixture check: the car crosses').toBe('win');
  return openReplay(page);
}

/** The scrubber's value, read as the range input reports it. */
const scrubValue = async (page: Page) => Number(await scrubber(page).inputValue());

// ---- AC-M7-03 ----

test('AC-M7-03: the scrubber runs over every frame; its value, the clock and the state are always the frame shown', async ({ page }) => {
  const opened = await woodReplay(page);
  const last = opened.frameCount - 1;
  expect(opened.frameCount).toBe(opened.resultFrame + 121); // a loss: 2 s of play-on (AC-M13-12)
  await expect(scrubber(page)).toHaveAttribute('min', '0');
  await expect(scrubber(page)).toHaveAttribute('max', String(last));
  await expect(scrubber(page)).toHaveAttribute('step', '1');
  expect(await scrubValue(page)).toBe(opened.frame);

  for (const k of [0, 1, 59, 60, opened.resultFrame, opened.resultFrame + 1, last - 1, last]) {
    const r = await seek(page, k);
    expect(r.frame, `seek ${k}`).toBe(k);
    expect(r.time).toBe(k / 60);
    expect(await scrubValue(page)).toBe(k);
    await expect(byTestId(page, 'replay-clock')).toHaveText(clockText(k));
  }
  // The clock keeps going past the result during the play-on; the result mark shows when the result came.
  // Revised 2026-12-07 (AC-M13-12: the play-on after a loss is 2 s)
  expect(last / 60).toBeGreaterThan(opened.resultFrame / 60 + 1.9);
  expect(opened.marks.filter((m) => m.kind === 'result').map((m) => m.frame)).toEqual([opened.resultFrame]);
});

test('AC-M7-03: reaching a frame by any route shows the same state: scrubbing back and forth, stepping, jumping, playing', async ({ page }) => {
  const opened = await woodReplay(page);
  const last = opened.frameCount - 1;
  const b = failureMarkFrame(opened)!;

  for (const k of [b - 1, b, 100, last - 5]) {
    const direct = shown(await seek(page, k));
    await seek(page, 0);
    await seek(page, last);
    expect(shown(await seek(page, k)), `frame ${k}: back and forth`).toEqual(direct);
    await seek(page, k - 1);
    await byTestId(page, 'replay-step-forward').click();
    expect(shown((await replay(page))!), `frame ${k}: stepped forward`).toEqual(direct);
    await seek(page, k + 1);
    await byTestId(page, 'replay-step-back').click();
    expect(shown((await replay(page))!), `frame ${k}: stepped back`).toEqual(direct);
    if (k === b - 1) {
      await seek(page, last);
      await byTestId(page, 'replay-jump-failure').click();
      expect(shown((await replay(page))!), 'jumped to the failure').toEqual(direct);
    }
  }

  // Playing: play for a while, pause, and compare with scrubbing straight to that frame.
  await seek(page, 0);
  await byTestId(page, 'replay-play').click();
  await expect.poll(async () => (await replay(page))!.frame).toBeGreaterThan(30);
  await byTestId(page, 'replay-pause').click();
  const played = (await replay(page))!;
  await seek(page, last);
  expect(shown(await seek(page, played.frame)), `frame ${played.frame}: played`).toEqual(shown(played));
});

test('AC-M7-03: dragging, tapping the track and the keyboard all set the frame shown; dragging pauses playback', async ({ page }) => {
  const opened = await woodReplay(page);
  const last = opened.frameCount - 1;
  const box = (await scrubber(page).boundingBox())!;
  const y = box.y + box.height / 2;
  const at = (fraction: number) => box.x + box.width * fraction;

  // Drag while playing: it pauses, and shows the frame the scrubber is on.
  await seek(page, 0);
  await byTestId(page, 'replay-play').click();
  expect((await replay(page))!.playing).toBe(true);
  await page.mouse.move(at(0.1), y);
  await page.mouse.down();
  await page.mouse.move(at(0.4), y, { steps: 6 });
  await page.mouse.move(at(0.6), y, { steps: 6 });
  await page.mouse.up();
  let r = (await replay(page))!;
  expect(r.playing, 'dragging pauses').toBe(false);
  expect(r.frame).toBe(await scrubValue(page));
  expect(Math.abs(r.frame - 0.6 * last), 'the scrubber follows the pointer').toBeLessThan(0.1 * last);
  const dragged = shown(r);
  expect(shown(await seek(page, r.frame))).toEqual(dragged);

  // Tap (click) the track.
  await page.mouse.click(at(0.25), y);
  r = (await replay(page))!;
  expect(r.frame).toBe(await scrubValue(page));
  expect(Math.abs(r.frame - 0.25 * last)).toBeLessThan(0.1 * last);
  await expect(byTestId(page, 'replay-clock')).toHaveText(clockText(r.frame));

  // The keyboard: the range input's own keys.
  await scrubber(page).focus();
  await page.keyboard.press('Home');
  expect((await replay(page))!.frame).toBe(0);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  expect((await replay(page))!.frame).toBe(2);
  await page.keyboard.press('End');
  expect((await replay(page))!.frame).toBe(last);
  await page.keyboard.press('ArrowLeft');
  r = (await replay(page))!;
  expect(r.frame).toBe(last - 1);
  expect(await scrubValue(page)).toBe(last - 1);
});

// ---- AC-M7-04 ----

test('AC-M7-04: every mark is drawn on the scrubber at its frame, in its colour', async ({ page }) => {
  const opened = await woodReplay(page);
  const last = opened.frameCount - 1;
  expect(opened.marks.some((m) => m.kind === 'break'), 'fixture check: later breaks').toBe(true);
  const marks = byTestId(page, 'replay-mark');
  await expect(marks).toHaveCount(opened.marks.length);
  const drawn = await marks.evaluateAll((els) =>
    els.map((e) => {
      const b = e.getBoundingClientRect();
      return { kind: e.getAttribute('data-kind'), frame: Number(e.getAttribute('data-frame')), cx: b.left + b.width / 2, colour: getComputedStyle(e).backgroundColor };
    }),
  );
  const key = (m: { kind: string | null; frame: number }) => `${m.kind}@${m.frame}`;
  expect(drawn.map(key).sort()).toEqual(opened.marks.map(key).sort());

  const box = (await scrubber(page).boundingBox())!;
  const colour = { failure: rgb(STRESS_COLOURS.danger), break: rgb(STRESS_COLOURS.warn) };
  for (const m of drawn) {
    // On the track at its frame (within half a 44 px thumb, which insets a range input's ends).
    expect(Math.abs(m.cx - (box.x + (m.frame / last) * box.width)), key(m)).toBeLessThanOrEqual(24);
    if (m.kind === 'failure' || m.kind === 'break') {
      expect(m.colour, key(m)).toBe(colour[m.kind]);
    } else {
      const [r, g, b] = m.colour.match(/\d+/g)!.map(Number);
      expect(Math.max(r, g, b) - Math.min(r, g, b), `${key(m)} is grey: ${m.colour}`).toBeLessThanOrEqual(16);
      expect(Math.max(r, g, b), `${key(m)} is dark: ${m.colour}`).toBeLessThanOrEqual(128);
    }
  }
  const sorted = [...drawn].sort((a, b) => a.frame - b.frame);
  for (let i = 1; i < sorted.length; i++) expect(sorted[i].cx).toBeGreaterThanOrEqual(sorted[i - 1].cx - 0.5);
});

// Assumes decision 2: Jump to failure lands paused on the last frame before the break.
test('AC-M7-04: Jump to failure pauses at the moment of failure; one step forward shows the member broken', async ({ page }) => {
  const opened = await woodReplay(page);
  const b = failureMarkFrame(opened)!;
  const failed = opened.marks.find((m) => m.kind === 'failure')!.member!;
  await seek(page, 0);
  await byTestId(page, 'replay-play').click();
  await byTestId(page, 'replay-jump-failure').click();
  const r = (await replay(page))!;
  expect(r).toMatchObject({ frame: b - 1, playing: false });
  expect(r.members.find((m) => m.id === failed)!.broken, 'still whole at the moment of failure').toBe(false);
  await byTestId(page, 'replay-step-forward').click();
  expect((await replay(page))!.members.find((m) => m.id === failed)!.broken).toBe(true);
});

// Assumes decision 4: Replay is offered after a win too (where there is no failure to jump to).
test('AC-M7-04: Jump to failure is shown only when there is a failure mark', async ({ page }) => {
  await steelReplay(page);
  await expect(byTestId(page, 'replay-bar')).toBeVisible();
  await expect(byTestId(page, 'replay-jump-failure')).toBeHidden();
});

test('AC-M7-04: Previous and Next mark pause at the nearest mark each way, marks on one frame count once, and are disabled past the ends', async ({ page }) => {
  const opened = await woodReplay(page);
  const frames = [...new Set(opened.marks.map((m) => m.frame))].sort((a, b) => a - b);
  expect(frames.length, 'fixture check: several marks').toBeGreaterThanOrEqual(3);
  expect(opened.marks.length, 'fixture check: some share a frame').toBeGreaterThan(frames.length);
  const prev = byTestId(page, 'replay-prev-mark');
  const next = byTestId(page, 'replay-next-mark');

  await seek(page, 0);
  await expect(prev).toBeDisabled();
  await byTestId(page, 'replay-play').click();
  for (const f of frames) {
    await expect(next).toBeEnabled();
    await next.click();
    expect((await replay(page))!, `next → ${f}`).toMatchObject({ frame: f, playing: false });
  }
  await expect(next, 'no mark after the last one').toBeDisabled();
  for (const f of [...frames].reverse().slice(1)) {
    await prev.click();
    expect((await replay(page))!.frame, `previous → ${f}`).toBe(f);
  }
  await expect(prev, 'no mark before the first one').toBeDisabled();

  // From between two marks, each button goes to the nearer side's mark.
  const mid = Math.floor((frames[0] + frames[1]) / 2);
  await seek(page, mid);
  await next.click();
  expect((await replay(page))!.frame).toBe(frames[1]);
  await seek(page, mid);
  await prev.click();
  expect((await replay(page))!.frame).toBe(frames[0]);
  await seek(page, opened.frameCount - 1);
  await expect(next).toBeDisabled();
});

// ---- AC-M7-05 ----

// Assumes decision 6: the speeds are 1× and ¼× only, plus frame stepping.
test('AC-M7-05: Pause stops the replay; Play moves 4 s in 4 s and Slow-mo ¼× 1 s in 4 s (±5%)', async ({ page }) => {
  const opened = await steelReplay(page);
  expect(opened.frameCount / 60, 'fixture check: long enough to play 5 s').toBeGreaterThan(6);
  await pauseReplay(page);
  await seek(page, 0);
  expect(await replaySecondsOver(page, 500)).toBe(0);

  await byTestId(page, 'replay-play').click();
  expect((await replay(page))!).toMatchObject({ playing: true, speed: 1 });
  const normal = await replaySecondsOver(page, 4000);
  expect(Math.abs(normal - 4) / 4, `Play gave ${normal.toFixed(3)} s in 4 s`).toBeLessThanOrEqual(0.05);

  await byTestId(page, 'replay-slowmo').click();
  expect((await replay(page))!).toMatchObject({ playing: true, speed: 0.25 });
  const slow = await replaySecondsOver(page, 4000);
  expect(Math.abs(slow - 1) / 1, `Slow-mo gave ${slow.toFixed(3)} s in 4 s`).toBeLessThanOrEqual(0.05);

  await byTestId(page, 'replay-pause').click();
  expect((await replay(page))!.playing).toBe(false);
  expect(await replaySecondsOver(page, 500)).toBe(0);
});

// Assumes decision 6: the speeds are 1× and ¼× only, plus frame stepping.
test('AC-M7-05: stepping pauses and moves exactly one frame; it stops at either end; playing stops on the last frame', async ({ page }) => {
  const opened = await steelReplay(page);
  const last = opened.frameCount - 1;

  // Step while playing: pauses, one frame on.
  await seek(page, 100);
  await byTestId(page, 'replay-play').click();
  const before = (await replay(page))!.frame;
  let r = await clickAndRead(page, 'replay-step-forward');
  expect(r.playing).toBe(false);
  expect(r.frame).toBeGreaterThanOrEqual(before + 1);
  const f = r.frame;
  r = await clickAndRead(page, 'replay-step-back');
  expect(r).toMatchObject({ frame: f - 1, playing: false });
  r = await clickAndRead(page, 'replay-step-forward');
  expect(r.frame).toBe(f);

  await seek(page, 0);
  expect((await clickAndRead(page, 'replay-step-back')).frame, 'nothing before frame 0').toBe(0);
  await seek(page, last);
  expect((await clickAndRead(page, 'replay-step-forward')).frame, 'nothing after the last frame').toBe(last);

  // Playing stops, paused, on the last frame; Play from there starts again from frame 0.
  await seek(page, last - 20);
  await byTestId(page, 'replay-play').click();
  await expect.poll(async () => (await replay(page))!.playing, { timeout: 5_000 }).toBe(false);
  expect((await replay(page))!.frame).toBe(last);
  r = await clickAndRead(page, 'replay-play');
  expect(r).toMatchObject({ frame: 0, playing: true });
});

// Assumes decision 6: the speeds are 1× and ¼× only, plus frame stepping.
test('AC-M7-05: keys: P, S, "," and "." control the replay; the focused scrubber steps with ← →; otherwise the arrows pan', async ({ page }) => {
  const opened = await steelReplay(page);
  const last = opened.frameCount - 1;
  await pauseReplay(page);
  await seek(page, 200);
  await blur(page);

  await page.keyboard.press('p');
  expect((await replay(page))!).toMatchObject({ playing: true, speed: 1 });
  await page.keyboard.press('p');
  expect((await replay(page))!.playing).toBe(false);
  await page.keyboard.press('s');
  expect((await replay(page))!).toMatchObject({ playing: true, speed: 0.25 });
  await page.keyboard.press('p');
  const at = (await replay(page))!.frame;
  await page.keyboard.press(',');
  expect((await replay(page))!).toMatchObject({ frame: at - 1, playing: false });
  await page.keyboard.press('.');
  await page.keyboard.press('.');
  expect((await replay(page))!.frame).toBe(at + 1);

  // Not on the scrubber: the arrow keys pan the camera (10% of the view), and the frame stays.
  const vp = page.viewportSize()!;
  const c0 = await camera(page);
  await page.keyboard.press('ArrowRight');
  const c1 = await camera(page);
  expect(c1.center.x - c0.center.x).toBeCloseTo((0.1 * vp.width) / c0.zoom, 6);
  expect((await replay(page))!.frame).toBe(at + 1);

  // On the scrubber: its own keys step and jump, and the camera stays.
  await scrubber(page).focus();
  await page.keyboard.press('ArrowLeft');
  expect((await replay(page))!.frame).toBe(at);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  expect((await replay(page))!.frame).toBe(at + 2);
  await page.keyboard.press('End');
  expect((await replay(page))!.frame).toBe(last);
  await page.keyboard.press('Home');
  expect((await replay(page))!.frame).toBe(0);
  expect(await camera(page)).toEqual(c1);

  // Esc goes back to the result panel.
  await page.keyboard.press('Escape');
  await expect(byTestId(page, 'replay-bar')).toBeHidden();
  await expect(byTestId(page, 'result-panel')).toBeVisible();
});
