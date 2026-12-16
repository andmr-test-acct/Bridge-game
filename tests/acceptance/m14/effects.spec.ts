// Revised 2026-12-16 for M16a (the user agreed; M16-pier-placement.md, "Changes to earlier criteria" and "Frozen copies"): this file plays River crossing and Heavy river as they were before M16 (useFrozenRivers, tests/support/m16-frozen-browser.ts).
// M14b acceptance, the effects in the browser (AC-M14-12 to 16): the ring pop, breaks and pull-outs, splash and dust, the win, and the
// rules every effect follows. The replay is the main window onto effects (an effect is worked out from the frame shown, B6), so most tests
// seek it to the frames the criteria name.
//
// Contract (tests/support/hook-m14b.ts; docs/acceptance/M14-visual-polish.md, M14b Conventions):
//   getEffects(): Effect[] for the last frame drawn on the main canvas, in list order; getDrawOrder() lists `effects` after joints and
//   anchors and before guide, feedback and labels, on frames that draw one; getScenery() and setSceneryClock() are M14c's.
// Uses the fake clock (useTestBuild). The scenery clock is frozen at 0 by each test that needs it (the shared setup will do it from M14c);
// the ring-pop test unfreezes it. Run ends are read from the hook, not hard-coded: the play-on is 3 s on this branch (AC-M13-12 makes it
// 1 s after a win and 2 s after a loss once M13d is built); First crossing's win is decided on frame 250 (4.17 s, probed) either way.
// Depends on M13d for: getDrawOrder() (AC-M13-11) and the play-on's length (the win's effects must end inside it: 48 frames).
import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { loadLevel } from '../../../src/core/level-schema';
import { fastForwardUntil } from '../../support/clock';
import { byTestId, design, openLevel, placeMember, useTestBuild } from '../../support/game';
import { drawOrder, LAPTOP, layout } from '../../support/hook-m13';
import { CONFETTI_COLOURS, effects, PUFF_COLOUR, SPLINTER_COLOUR, type Effect } from '../../support/hook-m14b';
import { scenery, setSceneryClock } from '../../support/hook-m14c';
import { result, runTest, useDesign } from '../../support/loop';
import { openAt } from '../../support/m13-browser';
import { pass, pauseRun, runUntilFrame } from '../../support/m14b-browser';
import { openReplay, pauseReplay, seek } from '../../support/replay';
import { REPO_ROOT } from '../../support/repo';
import { wrongAttempt, wrongDesign, type WrongAttempt } from '../../support/wrong-attempts';
import { simM7, replay as replayOf } from '../../support/hook-m07';
import { frozenBundledJson, useFrozenRivers, wrongAttemptBeforeM16 } from '../../support/m16-frozen-browser';

const build = useTestBuild();
useFrozenRivers();
const levelOf = (id: string) => loadLevel(frozenBundledJson(id));
const lower = (cs: string[]) => cs.map((c) => c.toLowerCase());
const ofKind = (es: Effect[], kind: string) => es.filter((e) => e.kind === kind);
const WIN_FRAME = 250; // First crossing's reference wins at 4.17 s (npm run probe -- first-crossing), frame 250 (scratch, 2026-12-07)

/** Open a level at the laptop size with the scenery clock frozen, put the level's wrong attempt in, test it and open the replay, paused. */
async function wrongReplay(page: Page, id: string): Promise<void> {
  await openAt(page, build.url(), LAPTOP, id);
  await setSceneryClock(page, 0);
  await useDesign(page, wrongDesign(levelOf(id), wrongAttempt(id)));
  const r = await runTest(page);
  expect(r.passed, `fixture check: ${id}'s wrong attempt fails`).toBe(false);
  await openReplay(page);
  await pauseReplay(page);
}
/** Seek the replay and wait for the canvas to have drawn that frame's effects (a frame later `getEffects()` is for it). */
async function seekDrawn(page: Page, k: number): Promise<Effect[]> {
  await seek(page, k);
  await pass(page, 40);
  return effects(page);
}
const json = (x: unknown) => JSON.stringify(x);

// ---- AC-M14-12 ----

test('AC-M14-12: placing a member pops its end joint’s ring only while the scenery clock runs: none with it frozen, a ring with scale in (1, 1.25] within 0.1 s, gone 0.3 s later; none on undo, redo or loadDesign', async ({ page }) => {
  test.setTimeout(60_000);
  await openAt(page, build.url(), LAPTOP, 'first-crossing');
  await setSceneryClock(page, 0);
  await byTestId(page, 'material-road').click();
  const snaps = async () => ofKind(await effects(page), 'snap');
  const ends = async () => (await design(page)).joints.map((j) => j.id);

  await placeMember(page, { x: 0, y: 0 }, { x: 2, y: 0 });
  expect((await design(page)).members.length, 'the member is in the design at once').toBe(1);
  await pass(page, 40);
  expect(await snaps(), 'the clock is frozen: the pop is finished as it starts').toEqual([]);

  await setSceneryClock(page, null);
  await placeMember(page, { x: 2, y: 0 }, { x: 4, y: 0 });
  const d = await design(page);
  expect(d.members.length, 'the second member is in the design on the same frame').toBe(2);
  const joint = d.joints.find((j) => Math.abs(j.x - 4) < 1e-6 && Math.abs(j.y) < 1e-6)!;
  expect(joint, 'fixture check: a joint at the member’s end').toBeDefined();
  let snap: Effect | undefined;
  for (let i = 0; i < 8 && !snap; i++) {
    await pass(page, 16);
    snap = (await snaps())[0];
  }
  expect(snap, 'a ring within 0.1 s').toBeDefined();
  expect(snap!.source, 'at the member’s end joint').toBe(joint.id);
  expect(snap!.scale).toBeGreaterThan(1);
  expect(snap!.scale).toBeLessThanOrEqual(1.25);
  expect(snap!.duration).toBeCloseTo(0.12, 9);
  expect(await ends(), 'the placement is in the design').toContain(joint.id);
  await pass(page, 300);
  expect(await snaps(), '0.3 s later it is gone').toEqual([]);

  await byTestId(page, 'undo').click();
  await pass(page, 16);
  expect((await design(page)).members.length, 'undo took the member away').toBe(1);
  expect(await snaps(), 'no pop on undo').toEqual([]);
  await byTestId(page, 'redo').click();
  await pass(page, 16);
  expect((await design(page)).members.length, 'redo brought it back').toBe(2);
  expect(await snaps(), 'no pop on redo').toEqual([]);
  await page.evaluate((j) => window.__bridgeTest!.loadDesign(j), JSON.stringify(frozenBundledJson('first-crossing').reference));
  await pass(page, 16);
  expect((await design(page)).members.length, 'fixture check: the reference loaded').toBeGreaterThan(5);
  expect(await snaps(), 'no pop on loadDesign').toEqual([]);
});

// ---- AC-M14-13, with AC-M14-14 and AC-M14-16 on the same run ----

test('AC-M14-13: Heavy river’s wrong attempt in the replay: the break from M18 at frame 141 (6 to 10 splinters, #8d6e63 and cream), gone by frame 177; also AC-M14-14 at frame 210 (a foam splash above the line) and AC-M14-16 (stable reads, paused and scrubbed, none in Force Analysis)', async ({ page }) => {
  test.setTimeout(90_000);
  await openAt(page, build.url(), LAPTOP, 'heavy-river');
  await setSceneryClock(page, 0);
  await useDesign(page, wrongDesign(levelOf('heavy-river'), wrongAttemptBeforeM16('heavy-river') as WrongAttempt));

  // AC-M14-16: a paused run holds its effects (two reads 0.5 s apart are the same). Frame 150 is inside M18's 0.6 s.
  await byTestId(page, 'test-start').click();
  await runUntilFrame(page, 150);
  const pausedAt = await pauseRun(page);
  await pass(page, 100);
  const p1 = await effects(page);
  await pass(page, 500);
  const p2 = await effects(page);
  expect(ofKind(p1, 'break').length, `fixture check: breaks are alive at frame ${pausedAt}`).toBeGreaterThan(0);
  expect(json(p2), 'the paused run’s effects do not move').toBe(json(p1));
  expect((await simM7(page))!.frame, 'and the run did not move').toBe(pausedAt);
  await byTestId(page, 'sim-play').click();
  await fastForwardUntil(page, () => byTestId(page, 'result-panel').isVisible());
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  expect((await result(page))!.passed, 'fixture check: the wrong attempt fails').toBe(false);
  await openReplay(page);
  await pauseReplay(page);

  // AC-M14-13.
  const at141 = await seekDrawn(page, 141);
  const m18 = ofKind(at141, 'break').find((e) => e.source === 'M18');
  expect(m18, `a break from M18 at frame 141 in ${json(at141.map((e) => [e.kind, e.source]))}`).toBeDefined();
  expect(m18!.startFrame).toBe(141);
  expect(m18!.particles).toBeGreaterThanOrEqual(6);
  expect(m18!.particles).toBeLessThanOrEqual(10);
  expect(lower(m18!.colours)).toEqual(expect.arrayContaining([SPLINTER_COLOUR, PUFF_COLOUR]));
  const order = await drawOrder(page);
  const ix = (n: string) => order.indexOf(n);
  expect([ix('joints') >= 0, ix('joints') < ix('effects'), ix('anchors') < ix('effects')], `the effects layer is drawn after joints and anchors in ${json(order)}`).toEqual([true, true, true]);
  for (const later of ['guide', 'feedback', 'labels']) if (ix(later) >= 0) expect(ix('effects'), `before ${later}`).toBeLessThan(ix(later));
  expect(ofKind(await seekDrawn(page, 141 + 35), 'break').some((e) => e.source === 'M18'), 'still alive at 0.58 s').toBe(true);
  expect(ofKind(await seekDrawn(page, 141 + 36), 'break').some((e) => e.source === 'M18'), 'gone at 0.6 s').toBe(false);

  // AC-M14-16: scrubbing shows the effects as they were on that frame.
  const a160 = await seekDrawn(page, 160);
  expect(json(await effects(page)), 'two reads of frame 160').toBe(json(a160));
  await seekDrawn(page, 200);
  expect(json(await seekDrawn(page, 160)), 'frame 160 again after seeking to 200 and back').toBe(json(a160));
  expect(a160.length, 'fixture check: something is playing at frame 160 (probed: breaks at 144 and 181)').toBeGreaterThan(0);

  // AC-M14-14.
  const s = await scenery(page);
  const at210 = await seekDrawn(page, 210);
  const splash = ofKind(at210, 'splash').find((e) => e.edge === 'line');
  expect(splash, `a splash on the line at frame 210 in ${json(at210.map((e) => [e.kind, e.edge]))}`).toBeDefined();
  expect(s.floor.water?.foam, 'fixture check: Heavy river is on water').toBeTruthy();
  expect(lower(splash!.colours)).toContain(s.floor.water!.foam.toLowerCase());
  expect(splash!.alpha).toBeLessThanOrEqual(0.6);
  expect(splash!.box.maxY, `entirely above clipY (${s.floor.clipY})`).toBeLessThanOrEqual(s.floor.clipY + 0.5);

  // AC-M14-16: none in Force Analysis.
  await byTestId(page, 'replay-build').click();
  await byTestId(page, 'analysis-toggle').click();
  await pass(page, 100);
  expect(await effects(page), 'no effects in Force Analysis').toEqual([]);
  expect(await drawOrder(page), 'and no effects layer').not.toContain('effects');
});

test('AC-M14-13: Last crossing’s wrong attempt, replay frame 1: a pull-out puff from each soil anchor in its bank’s fill and a break from M8; nothing on frame 0', async ({ page }) => {
  test.setTimeout(90_000);
  await wrongReplay(page, 'last-crossing');
  const s = await scenery(page);
  const fillOf = (id: string) => s.banks.find((b) => b.soilAnchors.includes(id))?.fill;
  expect(fillOf('A1') && fillOf('A2'), 'fixture check: A1 and A2 are soil anchors with a bank fill').toBeTruthy();
  const f0 = await seekDrawn(page, 0);
  expect(f0.filter((e) => e.kind === 'break' || e.kind === 'anchor-puff'), 'frame 0 is before the first step').toEqual([]);
  const f1 = await seekDrawn(page, 1);
  for (const id of ['A1', 'A2']) {
    const puff = ofKind(f1, 'anchor-puff').find((e) => e.source === id);
    expect(puff, `a puff from ${id} in ${json(f1.map((e) => [e.kind, e.source]))}`).toBeDefined();
    expect(lower(puff!.colours), `${id} in its bank's fill`).toContain(fillOf(id)!.toLowerCase());
    expect(puff!.alpha).toBeLessThanOrEqual(0.6);
  }
  expect(ofKind(f1, 'break').map((e) => e.source), 'M8 breaks on frame 1').toContain('M8');
});

test('AC-M14-13: Wider gap’s wrong attempt, replay frame 40: no anchor puff (A2 is a rock roller that slid off), while its break effects are there', async ({ page }) => {
  test.setTimeout(90_000);
  await wrongReplay(page, 'wider-gap');
  const at40 = await seekDrawn(page, 40);
  expect(ofKind(at40, 'anchor-puff'), 'a roller sliding off is not a pull-out').toEqual([]);
  const at1 = await seekDrawn(page, 1);
  expect(ofKind(at1, 'break').map((e) => e.source), 'fixture check: effects do play here (M21 breaks on frame 1)').toContain('M21');
});

// ---- AC-M14-14 ----

test('AC-M14-14: The canyon’s wrong attempt in the replay at its last frame: a dust effect in the bed colour is still showing', async ({ page }) => {
  test.setTimeout(90_000);
  await wrongReplay(page, 'the-canyon');
  const last = (await replayOf(page))!.frameCount - 1;
  const es = await seekDrawn(page, last);
  const s = await scenery(page);
  const dust = ofKind(es, 'dust');
  expect(dust.length, `dust at frame ${last} in ${json(es.map((e) => [e.kind, e.edge]))} (probed: about 11 crossings start in the last 0.6 s)`).toBeGreaterThan(0);
  expect(dust.every((e) => e.edge === 'frame' || e.edge === 'line')).toBe(true);
  expect(lower(dust[0].colours), 'in the floor’s bed colour').toContain(s.floor.bed.toLowerCase());
  expect(dust[0].alpha).toBeLessThanOrEqual(0.6);
  expect(dust[0].box.maxY).toBeLessThanOrEqual(s.floor.clipY + 0.5);
});

// ---- AC-M14-15 ----

test('AC-M14-15: First crossing’s reference ($1,821 of $2,750): about 0.3 s after the win a flag and 40 confetti inside the free rectangle; none once the panel shows, "Passed!"; the over-budget copy waves the flag with no confetti, and the panel says "Not passed — over budget by $321"', async ({ page }) => {
  test.setTimeout(90_000);
  await openAt(page, build.url(), LAPTOP, 'first-crossing');
  await setSceneryClock(page, 0);
  await useDesign(page, frozenBundledJson('first-crossing').reference);
  await byTestId(page, 'test-start').click();
  await runUntilFrame(page, WIN_FRAME + 18);
  const s = (await simM7(page))!;
  expect(s.outcome?.outcome, 'fixture check: the run has been won').toBe('win');
  expect(Math.round(s.time * 60), 'fixture check: the win is decided on frame 250 (probed)').toBe(WIN_FRAME);
  await pass(page, 30);
  const during = await effects(page);
  const sAfter = (await simM7(page))!;
  expect(sAfter.frame, 'the read is within the effects’ 0.8 s').toBeLessThan(WIN_FRAME + 48);
  const free = (await layout(page)).freeRect;
  const conf = ofKind(during, 'confetti');
  expect(ofKind(during, 'flag').length, `a flag wave in ${json(during.map((e) => e.kind))}`).toBe(1);
  expect(conf.length, 'confetti on a pass').toBe(1);
  expect(conf[0].particles).toBe(40);
  expect(lower(conf[0].colours).sort()).toEqual([...CONFETTI_COLOURS].sort());
  const b = conf[0].box;
  expect([b.minX >= free.x - 0.5, b.minY >= free.y - 0.5, b.maxX <= free.x + free.width + 0.5, b.maxY <= free.y + free.height + 0.5], `the confetti stays inside ${json(free)}: ${json(b)}`).toEqual([true, true, true, true]);
  await fastForwardUntil(page, () => byTestId(page, 'result-panel').isVisible());
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  await expect(byTestId(page, 'result-status')).toHaveText('Passed!');
  await pass(page, 50);
  expect(await effects(page), 'the result scene has no effects').toEqual([]);
  expect((await result(page))!.passed).toBe(true);

  // The same design on a level whose budget it goes over.
  const over = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels/m14b-over-budget.json'), 'utf8')) as { reference: unknown };
  await openLevel(page, build.url(), over);
  await setSceneryClock(page, 0);
  await useDesign(page, over.reference);
  await byTestId(page, 'test-start').click();
  await runUntilFrame(page, WIN_FRAME + 18);
  await pass(page, 30);
  const overDuring = await effects(page);
  expect(ofKind(overDuring, 'flag').length, 'the flag still waves').toBe(1);
  expect(ofKind(overDuring, 'confetti'), 'no cheer on an over-budget win').toEqual([]);
  await fastForwardUntil(page, () => byTestId(page, 'result-panel').isVisible());
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  await expect(byTestId(page, 'result-status')).toHaveText('Not passed — over budget by $321');
  expect(await effects(page), 'nothing behind the panel').toEqual([]);
});

// ---- AC-M14-16 ----

test('AC-M14-16: with reduced motion the same run gives the same result and replay frames; no effect lasts over 0.3 s; First crossing’s reference wins with no confetti and no flag', async ({ page }) => {
  test.setTimeout(120_000);
  await openAt(page, build.url(), LAPTOP, 'heavy-river');
  await setSceneryClock(page, 0);
  const wrong = wrongDesign(levelOf('heavy-river'), wrongAttemptBeforeM16('heavy-river') as WrongAttempt);
  const frames = [0, 100, 141, 144, 210];
  const sample = async () => {
    const out: unknown[] = [];
    for (const k of frames) {
      const r = await seek(page, k);
      out.push({ frame: r.frame, joints: r.joints, vehicles: r.vehicles, members: r.members });
    }
    return out;
  };

  await useDesign(page, wrong);
  const r1 = await runTest(page);
  await openReplay(page);
  await pauseReplay(page);
  const base = await sample();
  const normal141 = await seekDrawn(page, 141);
  expect(Math.max(...normal141.map((e) => e.duration)), 'fixture check: without reduced motion a break lasts 0.6 s').toBeCloseTo(0.6, 9);
  await byTestId(page, 'replay-build').click();

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await pass(page, 100);
  expect((await scenery(page)).reducedMotion, 'fixture check: reduced motion is on').toBe(true);
  await useDesign(page, wrong);
  const r2 = await runTest(page);
  expect(json(r2), 'the same result').toBe(json(r1));
  await openReplay(page);
  await pauseReplay(page);
  expect(json(await sample()), 'the same replay frames').toBe(json(base));
  for (const k of [141, 144, 150, 210]) {
    const es = await seekDrawn(page, k);
    for (const e of es) {
      expect(e.duration, `frame ${k}: ${e.kind} lasts at most 0.3 s`).toBeLessThanOrEqual(0.3 + 1e-9);
      expect(['flag', 'confetti', 'snap']).not.toContain(e.kind);
      if (e.kind === 'splash') expect(e.particles, 'a splash is just its ripple').toBe(0);
    }
  }
  expect(ofKind(await seekDrawn(page, 141), 'break').map((e) => e.source), 'the break is still drawn').toContain('M18');

  // First crossing's reference still wins and passes, and cheers with the panel alone.
  await openAt(page, build.url(), LAPTOP, 'first-crossing');
  await setSceneryClock(page, 0);
  await useDesign(page, frozenBundledJson('first-crossing').reference);
  await byTestId(page, 'test-start').click();
  await runUntilFrame(page, WIN_FRAME + 18);
  await pass(page, 30);
  expect((await simM7(page))!.outcome?.outcome, 'fixture check: it has won').toBe('win');
  const during = await effects(page);
  expect(during.filter((e) => e.kind === 'flag' || e.kind === 'confetti'), 'no flag wave and no confetti').toEqual([]);
  await fastForwardUntil(page, () => byTestId(page, 'result-panel').isVisible());
  await expect(byTestId(page, 'result-status')).toHaveText('Passed!');
});
