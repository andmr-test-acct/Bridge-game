// M7 acceptance: the replay works by touch (AC-M7-13), in iPad emulation (touch, DPR 2) in both orientations.
//
// Contract: see opening.spec.ts and controls.spec.ts. The scrubber is a native <input type="range">, so its thumb's
// touch area is the input's height, and its width is measured from where a tap near the start of the track lands:
// a range input maps x to value over [left + w/2, right − w/2], where w is the thumb's width.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, toScreen, useTestBuild } from '../../support/game';
import { replay } from '../../support/hook-m07';
import { runTest } from '../../support/loop';
import { expectTouchable, Fingers, IPAD, IPAD_LANDSCAPE, IPAD_PORTRAIT } from '../../support/touch';
import { openWarren, pauseReplay, scrubber, seek } from '../../support/replay';

const build = useTestBuild();
test.use(IPAD);
const camera = (page: Page) => page.evaluate(() => window.__bridgeTest!.getCamera());
const REPLAY_CONTROLS = '[data-testid="replay-bar"] button, [data-testid="replay-scrubber"]';

async function woodReplayOnIpad(page: Page, size: { width: number; height: number }) {
  await page.setViewportSize(size);
  await openWarren(page, build.url(), 'wood', ['truck']);
  await page.setViewportSize(size);
  await runTest(page);
  await expectTouchable(page, byTestId(page, 'result-replay'));
  await byTestId(page, 'result-replay').tap();
  await expect(byTestId(page, 'replay-bar')).toBeVisible();
  return (await replay(page))!;
}

for (const [name, size] of [
  ['landscape', IPAD_LANDSCAPE],
  ['portrait', IPAD_PORTRAIT],
] as const) {
  test(`AC-M7-13: iPad ${name}: every replay control is at least 44 × 44 px and nothing is cut off`, async ({ page }) => {
    await woodReplayOnIpad(page, size);
    await expectTouchable(page, page.locator(REPLAY_CONTROLS));
    const bar = (await byTestId(page, 'replay-bar').boundingBox())!;
    expect(bar.x).toBeGreaterThanOrEqual(0);
    expect(bar.x + bar.width).toBeLessThanOrEqual(size.width + 0.5);
    expect(bar.y + bar.height).toBeLessThanOrEqual(size.height + 0.5);
    // Every replay key has an on-screen control: P, S, ",", "." and Esc.
    for (const id of ['replay-pause', 'replay-play', 'replay-slowmo', 'replay-step-back', 'replay-step-forward', 'replay-close']) {
      await expect(byTestId(page, id), id).toBeVisible();
    }
  });

  test(`AC-M7-13: iPad ${name}: the scrubber track is at least 300 px and its thumb at least 44 × 44 px; dragging scrubs and tapping jumps`, async ({ page }) => {
    const r = await woodReplayOnIpad(page, size);
    await pauseReplay(page);
    const last = r.frameCount - 1;
    const box = (await scrubber(page).boundingBox())!;
    expect(box.width, 'track length').toBeGreaterThanOrEqual(300);
    expect(box.height, 'thumb touch height').toBeGreaterThanOrEqual(44);
    const y = box.y + box.height / 2;
    const fingers = await Fingers.on(page);

    // Tap near the start of the track; from where it lands, work out the thumb's width.
    const x = box.x + 0.1 * box.width;
    await fingers.tap({ x, y });
    const v = (await replay(page))!.frame;
    expect(Number(await scrubber(page).inputValue())).toBe(v);
    const thumb = (last * (x - box.x) - v * box.width) / (last / 2 - v);
    expect(thumb, `thumb width ≈ ${thumb.toFixed(1)} px`).toBeGreaterThanOrEqual(43);

    // Tap the track at 75%: it jumps there.
    await fingers.tap({ x: box.x + 0.75 * box.width, y });
    let now = (await replay(page))!;
    expect(Math.abs(now.frame - 0.75 * last)).toBeLessThan(0.08 * last);
    expect(Number(await scrubber(page).inputValue())).toBe(now.frame);

    // Drag the thumb from 75% to 30% with a finger.
    const thumbX = box.x + thumb / 2 + (now.frame / last) * (box.width - thumb);
    await fingers.drag({ x: thumbX, y }, { x: box.x + 0.3 * box.width, y });
    now = (await replay(page))!;
    expect(Math.abs(now.frame - 0.3 * last)).toBeLessThan(0.08 * last);
    expect(Number(await scrubber(page).inputValue())).toBe(now.frame);
    expect(now.playing).toBe(false);
  });
}

test('AC-M7-13: two-finger pan and pinch zoom work during the replay, playing or paused, without moving the scrubber; taps don’t edit', async ({ page }) => {
  const r = await woodReplayOnIpad(page, IPAD_LANDSCAPE);
  const fingers = await Fingers.on(page);
  const before = await design(page);

  // Paused: pan, then pinch.
  await pauseReplay(page);
  await seek(page, Math.floor(r.frameCount / 3));
  const frame = (await replay(page))!.frame;
  let c0 = await camera(page);
  await fingers.gesture(
    [
      { x: 400, y: 300 },
      { x: 520, y: 300 },
    ],
    [
      { x: 460, y: 340 },
      { x: 580, y: 340 },
    ],
  );
  let c = await camera(page);
  expect(c.center).not.toEqual(c0.center);
  expect((await replay(page))!.frame, 'the scrubber does not move').toBe(frame);
  c0 = c;
  await fingers.gesture(
    [
      { x: 450, y: 300 },
      { x: 550, y: 300 },
    ],
    [
      { x: 400, y: 300 },
      { x: 600, y: 300 },
    ],
  );
  c = await camera(page);
  expect(c.zoom).toBeGreaterThan(c0.zoom * 1.5);
  expect((await replay(page))!).toMatchObject({ frame, playing: false });

  // Playing: the gesture pans, and the replay keeps playing.
  await seek(page, 0);
  await byTestId(page, 'replay-play').tap();
  c0 = await camera(page);
  await fingers.gesture(
    [
      { x: 400, y: 300 },
      { x: 520, y: 300 },
    ],
    [
      { x: 340, y: 260 },
      { x: 460, y: 260 },
    ],
  );
  expect((await camera(page)).center).not.toEqual(c0.center);
  const playing = (await replay(page))!;
  expect(playing.playing).toBe(true);
  expect(playing.frame).toBeGreaterThan(0);

  // Taps on the bridge do nothing to the design.
  await pauseReplay(page);
  for (const p of [
    { x: 3, y: 1.5 },
    { x: 6, y: 0 },
    { x: 8, y: 0.75 },
  ]) {
    await fingers.tap(await toScreen(page, p));
  }
  expect(await design(page)).toEqual(before);
  await expect(byTestId(page, 'replay-bar')).toBeVisible();
});

test('AC-M7-13: the replay can be opened, stepped and left by touch alone', async ({ page }) => {
  await woodReplayOnIpad(page, IPAD_PORTRAIT);
  await pauseReplay(page);
  const f = (await replay(page))!.frame;
  await byTestId(page, 'replay-step-forward').tap();
  expect((await replay(page))!.frame).toBe(f + 1);
  await byTestId(page, 'replay-step-back').tap();
  expect((await replay(page))!.frame).toBe(f);
  await byTestId(page, 'replay-close').tap();
  await expect(byTestId(page, 'result-panel')).toBeVisible();
  await expect(byTestId(page, 'replay-bar')).toBeHidden();
});
