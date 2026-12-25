// M7 acceptance: each frame is drawn as the live run drew it (AC-M7-06), the first failure is highlighted
// (AC-M7-10), the failure banner stays in view (AC-M7-11), and the replay shows exactly what you saw (AC-M7-12).
//
// Contract: getSim() gains `frame` and `joints`; getReplay() describes the frame shown (tests/support/hook-m07.ts).
// highlight = { member, anchor, joints (the ringed joints: the member's two ends, or the anchor), ghost (each
// vehicle's wheels at the moment of failure) }, the same on every frame; null with no failure mark. The replay bar
// shows the Test bar's stress legend (".legend.stress", "<60% 60–90% >90%"), the failure banner in "replay-banner",
// and has a slot for Help me fix it, "replay-fix-slot", at least 44 px wide (M23 revision: was Explain's).
//
// The live run is read on every frame by a sampler (tests/support/replay.ts) while it runs in slow motion, so every
// frame up to the failure is seen; it then finishes at 1×.
import { expect, test, type Page } from '@playwright/test';
import { BROKEN_COLOUR, STRESS_COLOURS, STRESS_THRESHOLDS } from '../../../src/render/stress-colours';
import { runAt } from '../../support/test-speed'; // M20b revision
import { byTestId, loadDesignFixture, loadFixture, openLevel, useTestBuild } from '../../support/game';
import { replay, simM7, type ReplayInfo } from '../../support/hook-m07';
import { runTest, useDesign } from '../../support/loop';
import {
  byId,
  failureMarkFrame,
  firstBrokenSample,
  firstDifference,
  openReplay,
  openWarren,
  ROAD,
  sampledFrames,
  samplesAt,
  seek,
  startSampling,
  warrenDesign,
  type LiveSample,
} from '../../support/replay';

const build = useTestBuild();
test.setTimeout(120_000);

/**
 * Wood Warren truss under the truck: run live in slow motion, sampling every frame, pause once at `pauseAfter`, go on
 * until the first break has been seen, finish at 1×, and open the replay.
 */
async function liveWoodRun(page: Page, pauseAfter = 40) {
  await openWarren(page, build.url(), 'wood', ['truck']);
  await byTestId(page, 'test-speed').click(); // start in Slow-mo ¼×
  await startSampling(page);
  await byTestId(page, 'test-start').click();
  await expect.poll(async () => (await simM7(page))?.frame ?? 0, { message: 'getSim().frame, the live frame index' }).toBeGreaterThanOrEqual(pauseAfter);
  await byTestId(page, 'sim-pause').click();
  const paused = (await simM7(page))!;
  expect(paused.paused).toBe(true);
  await page.waitForTimeout(200);
  expect((await simM7(page))!.frame, 'paused').toBe(paused.frame);
  await runAt(page, 0.25); // M20b revision
  await expect.poll(() => firstBrokenSample(page), { timeout: 30_000 }).not.toBeNull();
  const b = (await firstBrokenSample(page))!;
  await runAt(page, 1); // M20b revision
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  const result = (await page.evaluate(() => window.__bridgeTest!.getResult()))!;
  const frames = await sampledFrames(page);
  expect(frames.includes(b - 1) && frames.includes(b), `fixture check: frames ${b - 1} and ${b} were both seen live`).toBe(true);
  const opened = await openReplay(page);
  return { paused, b, result, frames, opened };
}

// ---- AC-M7-12 ----

test('AC-M7-12: frames read live (paused, at the moment of failure, in the play-on) are exactly the replay’s frames', async ({ page }) => {
  const { paused, b, frames, opened } = await liveWoodRun(page);
  expect(failureMarkFrame(opened), 'the failure mark is at the first frame seen broken').toBe(b);
  const playOn = frames.filter((f) => f > opened.resultFrame);
  expect(playOn.length, 'fixture check: play-on frames were seen live').toBeGreaterThan(0);
  const [atFailure, inPlayOn] = await samplesAt(page, [b - 1, playOn[Math.floor(playOn.length / 2)]]);

  const live: LiveSample[] = [{ frame: paused.frame, joints: paused.joints, members: paused.members, time: paused.time, outcome: paused.outcome }, atFailure, inPlayOn];
  expect(live[0].frame).toBeLessThan(b - 1);
  for (const s of live) {
    const r = await seek(page, s.frame);
    expect(r.frame).toBe(s.frame);
    expect(firstDifference(byId(r.joints), byId(s.joints)), `joints on frame ${s.frame}`).toBeNull();
    expect(firstDifference(byId(r.members), byId(s.members)), `members on frame ${s.frame}`).toBeNull();
  }
});

// ---- AC-M7-06 ----

test('AC-M7-06: on every frame the members match what the live run showed: utilisation, band, colour and broken', async ({ page }) => {
  const { b, frames } = await liveWoodRun(page, 10);
  // Every 10th frame seen live, and the frames around the failure.
  const check = frames.filter((f, i) => i % 10 === 0 || Math.abs(f - b) <= 2);
  const live = await samplesAt(page, check);
  for (const s of live) {
    const r = await seek(page, s.frame);
    expect(firstDifference(byId(r.members), byId(s.members)), `members on frame ${s.frame}`).toBeNull();
    for (const m of r.members) {
      const band = m.utilisation > STRESS_THRESHOLDS.danger ? 'danger' : m.utilisation >= STRESS_THRESHOLDS.warn ? 'warn' : 'ok';
      expect(m.band, `${m.id} on frame ${s.frame}`).toBe(band);
      expect(m.colour, `${m.id} on frame ${s.frame}`).toBe(m.broken ? BROKEN_COLOUR : STRESS_COLOURS[band]);
    }
  }
});

test('AC-M7-06: broken members, the falling vehicle and the stress legend are shown as in Test mode', async ({ page }) => {
  await openWarren(page, build.url(), 'wood', ['truck']);
  await runTest(page);
  const testLegend = await page.locator('[data-testid="sim-bar"] .legend.stress').textContent();
  const opened = await openReplay(page);
  const last = await seek(page, opened.frameCount - 1);
  expect(last.members.filter((m) => m.broken).length, 'several members broken by the end').toBeGreaterThan(1);
  expect(last.vehicles.map((v) => v.id)).toEqual(['truck']);
  expect(['falling', 'hanging']).toContain(last.vehicles[0].state);
  const first = await seek(page, 0);
  expect(first.vehicles[0].state).toBe('driving');
  expect(Math.max(...last.vehicles[0].wheels.map((w) => w.y)), 'the truck has dropped').toBeLessThan(Math.min(...first.vehicles[0].wheels.map((w) => w.y)));

  const legend = page.locator('[data-testid="replay-bar"] .legend.stress');
  await expect(legend).toBeVisible();
  await expect(legend).toHaveText(testLegend ?? '');
  await expect(legend).toContainText('60%');
});

// ---- AC-M7-10 ----

test('AC-M7-10: the member that broke first is highlighted with its two end joints on every frame, later breaks are not', async ({ page }) => {
  await openWarren(page, build.url(), 'wood', ['truck']);
  const r = await runTest(page);
  const failed = r.failure!.memberId!;
  const member = warrenDesign('wood').members.find((m) => m.id === failed)!;
  const opened = await openReplay(page);
  const b = failureMarkFrame(opened)!;
  expect(opened.marks.filter((m) => m.kind === 'break').length, 'fixture check: later breaks').toBeGreaterThan(0);

  const highlights: ReplayInfo['highlight'][] = [];
  for (const k of [0, b - 1, b, opened.resultFrame, opened.frameCount - 1]) highlights.push((await seek(page, k)).highlight);
  for (const h of highlights) expect(h).toEqual(highlights[0]);
  const h = highlights[0]!;
  expect(h.member).toBe(failed);
  expect(h.anchor).toBeNull();
  expect([...h.joints].sort()).toEqual([member.a, member.b].sort());
});

// Assumes decision 5: keep the see-through vehicle outline at the failure position.
test('AC-M7-10: a see-through outline of each vehicle at the moment of failure is shown on every frame, at the banner’s position', async ({ page }) => {
  await openWarren(page, build.url(), 'wood', ['truck']);
  const r = await runTest(page);
  const opened = await openReplay(page);
  const b = failureMarkFrame(opened)!;
  const atFailure = await seek(page, b - 1);
  const ghost = atFailure.highlight!.ghost;
  expect(ghost).toEqual(atFailure.vehicles.map((v) => ({ id: v.id, wheels: v.wheels })));
  for (const k of [0, opened.frameCount - 1]) expect((await seek(page, k)).highlight!.ghost).toEqual(ghost);
  const front = Math.max(...ghost[0].wheels.map((w) => w.x));
  const span = ROAD.end.x - ROAD.start.x;
  expect(Math.abs((front - ROAD.start.x) / span - r.failure!.vehicleXRatio!), 'front axle within 1% of the span').toBeLessThanOrEqual(0.01);
});

test('AC-M7-10: for an anchor pull-out the anchor is ringed and no member is highlighted', async ({ page }) => {
  await openLevel(page, build.url(), loadFixture('levels/m6-soil.json'));
  await loadDesignFixture(page, 'm4-king-post');
  const r = await runTest(page);
  const anchor = r.failure?.anchorId;
  expect(anchor, 'fixture check: a soil anchor pulls out first').toBeTruthy();
  const opened = await openReplay(page);
  expect(opened.highlight).toMatchObject({ member: null, anchor, joints: [anchor] });
  expect((await seek(page, opened.frameCount - 1)).highlight).toEqual(opened.highlight);
});

// Assumes decision 4: Replay is offered after every result, wins included.
test('AC-M7-10: with no failure mark nothing is highlighted: a win, and a deck that stops short', async ({ page }) => {
  await openWarren(page, build.url(), 'steel', ['car']);
  await runTest(page);
  let opened = await openReplay(page);
  for (const k of [0, opened.resultFrame, opened.frameCount - 1]) expect((await seek(page, k)).highlight, `win, frame ${k}`).toBeNull();

  // Half a deck (as in AC-M6-14): the car drives off its end into the gap; nothing breaks.
  await openLevel(page, build.url(), loadFixture('levels/m6-valid.json'));
  const half = warrenDesign('steel');
  half.members = half.members.filter((m) => !['R5', 'R6'].includes(m.id));
  await useDesign(page, half);
  const r = await runTest(page);
  expect(r.banner, 'fixture check').toBe('The car fell into the gap.');
  opened = await openReplay(page);
  expect(opened.marks.some((m) => m.kind === 'failure')).toBe(false);
  expect(opened.highlight).toBeNull();
  expect((await seek(page, opened.frameCount - 1)).highlight).toBeNull();
});

// ---- AC-M7-11 ----

test('AC-M7-11: after a failure the replay bar shows the result panel’s failure banner, and keeps room for Help me fix it', async ({ page }) => {
  await openWarren(page, build.url(), 'wood', ['truck']);
  const r = await runTest(page);
  expect(r.banner, 'fixture check').toMatch(/ was squeezed too hard and gave way\.$/); // Revised 2026-12-25 (the user's play-test of M23: AC-M23-30)
  await openReplay(page);
  await expect(byTestId(page, 'replay-banner')).toBeVisible();
  await expect(byTestId(page, 'replay-banner')).toHaveText(r.banner!);
  expect((await replay(page))!.banner).toBe(r.banner);
  await seek(page, 0);
  await expect(byTestId(page, 'replay-banner'), 'on every frame').toHaveText(r.banner!);

  const slot = page.locator('[data-testid="replay-bar"] [data-testid="replay-fix-slot"]'); // M23 revision
  await expect(slot).toHaveCount(1);
  expect((await slot.boundingBox())?.width ?? 0, 'room for the button').toBeGreaterThanOrEqual(44);
});

// Assumes decision 4: Replay is offered after every result, wins included.
test('AC-M7-11: after a win the banner is hidden', async ({ page }) => {
  await openWarren(page, build.url(), 'steel', ['car']);
  await runTest(page);
  const opened = await openReplay(page);
  expect(opened.banner).toBeNull();
  await expect(byTestId(page, 'replay-banner')).toBeHidden();
});
