// Revised 2026-12-25 (M23, Help me fix it; the user agreed): See it becomes Open Force Analysis, on Help me fix it's step Where, and only for a
// failure it can show. The strip closes with it. For a gap, a tilt, a slope or a step, Where marks the place on the result instead, and nothing is
// marked in Build (AC-M23-45, AC-M23-48).
// M9 acceptance: See it (AC-M9-14).
// Revised 2026-12-08 for AC-M13-25: the unstable warning's text is the new wording (getAnalysis().message).
// Revised 2026-11-30 for AC-M13-17 and AC-M13-02: See it centres its target in the free scene rectangle (between the rails), not the canvas, so "centred" is checked there.
//
// Contract (docs/acceptance/M09-explanations.md, Conventions): "fix-more", on Where, leaves the result as
// Back to build does, then sets up the target. SeeItTarget is
// { kind: 'analysis'; loadCase; s; joint; focus } or { kind: 'build'; focus }. Focus is
// { kind: 'member' | 'anchor' | 'joints' | 'gap' | 'point'; ids; from?; to? }, drawn in Build in #ffd54f, and cleared by
// any edit, selecting something else, Esc in Build, starting a test, and leaving the level. The failure position in
// Force Analysis's terms is s = clamp((a + ratio × (b − a) − deckStart) / travel, 0, 1); null under self-weight.
// Expected values are worked out here (tests/support/diagnosis.ts) from the same deterministic run.
// Hook: getFixMarks(), getFocus(), getAnalysis() with positionText (M5), getEditor(), getCamera(), getHints() (M8).
import { expect, test, type Page } from '@playwright/test';
import { analysisM5, fixMarks, focus, resultM9 } from '../../support/hook-m09';
import { byTestId, clickAt, drawnArrows, editor, loadFixture, useTestBuild } from '../../support/game';
import { diagnosisFixture, failureS, freeJoints, heavierEnd, playOut, type FixtureName } from '../../support/diagnosis';
import { failFixture, openFix, openForces, openFixture, panel, physicsText } from '../../support/explain';
import { hints } from '../../support/hook-m08';
import { revealTo, starter, unlockAll } from '../../support/help';
import { runTest, useDesign } from '../../support/loop';
import { startLevelById } from '../../support/level-by-id';
import { SOFT_GROUND } from '../../support/level-ids';

const build = useTestBuild();
const pctIn = (text: string, re: RegExp) => Number(re.exec(text)?.[1] ?? NaN);

/** Fail a fixture, and press Open Force Analysis on Where; return what's needed to check the target. */
async function seeIt(page: Page, name: FixtureName) {
  const { fx } = await failFixture(page, build.url(), name);
  const live = await resultM9(page);
  const played = playOut(fx.level, fx.design);
  expect(live!.failure?.memberId ?? null, 'fixture check: the browser run is the Node run').toBe(played.result.failure?.memberId ?? null);
  await openFix(page);
  const what = await physicsText(page);
  await byTestId(page, 'fix-close').click();
  await openForces(page);
  await expect(byTestId(page, 'result-panel'), 'it leaves the result panel').toBeHidden();
  await expect(panel(page), 'and the strip').toBeHidden();
  return { fx, played, live: live!, what, s: failureS(fx.level, fx.design, played.result) };
}
/** Fail a fixture that Force Analysis can't show, and go to Where: what's marked on the result. */
async function where(page: Page, name: FixtureName) {
  const { fx } = await failFixture(page, build.url(), name);
  await openFix(page);
  await byTestId(page, 'fix-where').click();
  await expect(byTestId(page, 'fix-more'), 'no way into Force Analysis').toBeHidden();
  const marks = await fixMarks(page);
  expect(marks.length, 'marked').toBeGreaterThan(0);
  return { fx, live: (await resultM9(page))!, marks };
}

/** A member failure: Force Analysis at the failure position, the Select tool, the heavier end's free body diagram. */
async function expectMemberTarget(page: Page, name: FixtureName) {
  const { fx, played, what, s } = await seeIt(page, name);
  const f = played.result.failure!;
  const a = await analysisM5(page);
  expect(a.open, 'Force Analysis').toBe(true);
  expect(a.loadCase).toBe(s === null ? 'self-weight' : 'vehicle');
  if (s !== null) expect(a.vehiclePosition, 'the slider at the failure position').toBeCloseTo(s, 6);
  expect((await editor(page)).tool).toBe('select');
  expect(a.fbd?.joint, 'the failed member’s more heavily loaded end').toBe(heavierEnd(fx.level, fx.design, f.memberId!, s));
  expect(await focus(page)).toMatchObject({ kind: 'member', ids: [f.memberId] });
  if (s !== null) {
    const cardPct = pctIn(what, /front wheels were (\d+)% across/);
    const shownPct = pctIn(a.positionText, /(\d+)% across/);
    expect(Math.abs(shownPct - cardPct), `positionText "${a.positionText}" vs What happened's ${cardPct}%`).toBeLessThanOrEqual(1);
  }
}

// ---- The table ----

test('AC-M9-14: buckling: Force Analysis on Vehicle at position at the failure position, the heavier end’s free body diagram, the member in focus', async ({ page }) => {
  await expectMemberTarget(page, 'long-wood-strut');
});

test('AC-M9-14: a buckling under self-weight: Force Analysis on Self-weight', async ({ page }) => {
  await expectMemberTarget(page, 'self-weight-buckle');
});

test('AC-M9-14: bottom-chord tension and deck overload: the same member target', async ({ page }) => {
  test.setTimeout(90_000);
  await expectMemberTarget(page, 'shallow-truss');
  await expectMemberTarget(page, 'long-deck-span');
});

test('AC-M9-14: generic with a member: the same member target', async ({ page }) => {
  await expectMemberTarget(page, 'wood-tie');
});

test('AC-M9-14: anchor pull-out: Force Analysis at the failure position with the anchor’s free body diagram, its arrow in the danger colour when over capacity, the anchor in focus', async ({ page }) => {
  const { s } = await seeIt(page, 'soil-heavy');
  const a = await analysisM5(page);
  expect(a).toMatchObject({ open: true, loadCase: 'vehicle' });
  expect(a.vehiclePosition).toBeCloseTo(s!, 6);
  expect(a.fbd?.joint).toBe('A1');
  const u = a.reactions.find((r) => r.id === 'A1')!.utilisation!;
  const arrows = (await drawnArrows(page)) as { kind: string; id: string; overloaded?: boolean }[];
  expect(arrows.find((x) => x.kind === 'reaction' && x.id === 'A1')?.overloaded, `A1 at ${Math.round(u * 100)}% there`).toBe(u > 1);
  expect(await focus(page)).toMatchObject({ kind: 'anchor', ids: ['A1'] });
});

// Revised 2026-11-25 (from the M9 build): with the cable slack the truss can't hold its shape, so Force Analysis is
// unstable at the failure position: the unstable message, the free joints ringed, no free body diagram.
test('AC-M9-14: cable slack collapse: Force Analysis at the failure position shows the truss unstable without the slack cable, the cable in focus', async ({ page }) => {
  const { s } = await seeIt(page, 'cable-compression');
  const a = await analysisM5(page);
  expect(a).toMatchObject({ open: true, loadCase: 'vehicle', stable: false, message: "This bridge isn't stable, so no vehicle or forces are shown. The ringed joints can move freely: join each one to another joint with a new member; triangles are strongest." });
  expect(a.vehiclePosition).toBeCloseTo(s!, 6);
  expect(a.freeJoints.length, 'free joints are ringed').toBeGreaterThan(0);
  expect(a.fbd).toBeNull();
  expect(await focus(page)).toMatchObject({ kind: 'member', ids: ['M11'] });
});

test('AC-M9-14: mechanism: Force Analysis on Self-weight with the unstable message, the free joints ringed and in focus, no free body diagram', async ({ page }) => {
  const { fx } = await seeIt(page, 'square-unbraced');
  const free = freeJoints(fx.level, fx.design);
  const a = await analysisM5(page);
  expect(a).toMatchObject({ open: true, loadCase: 'self-weight', stable: false, message: "This bridge isn't stable, so no vehicle or forces are shown. The ringed joints can move freely: join each one to another joint with a new member; triangles are strongest." });
  expect([...a.freeJoints].sort()).toEqual([...free].sort());
  expect(a.fbd).toBeNull();
  const f = await focus(page);
  expect(f?.kind).toBe('joints');
  expect([...(f?.ids ?? [])].sort()).toEqual([...free].sort());
});

for (const [name, from, to] of [
  ['deck-gap', 4, 6],
  ['deck-short', 6, 8],
] as const) {
  test(`AC-M9-14: vehicle-left-road (${name}): Where marks the gap, from x ${from} to ${to}`, async ({ page }) => {
    const { marks } = await where(page, name);
    expect(marks.map((m) => m.kind)).toEqual(['gap']);
    const xs = await page.evaluate((ps) => ps.map((p) => window.__bridgeTest!.screenToWorld(p).x), [marks[0].from, marks[0].to]);
    xs.sort((p, q) => p - q);
    expect(xs[0]).toBeCloseTo(from, 6);
    expect(xs[1]).toBeCloseTo(to, 6);
  });
}

// Decision 12 (was open question 3): leftRoad gives the road members under the wheels when the car left the road.
test('AC-M9-14: vehicle-left-road (tilt): Where marks the tilted road members', async ({ page }) => {
  const { live, marks } = await where(page, 'tilt');
  expect(live.leftRoad?.members.length, 'fixture check: leftRoad names road members').toBeGreaterThan(0);
  expect(marks.map((m) => m.id).sort()).toEqual([...live.leftRoad!.members].sort());
});

test('AC-M9-14: vehicle-stalled: Where marks the steepest road member (slope), a point at the step (step)', async ({ page }) => {
  expect((await where(page, 'steep-road')).marks).toMatchObject([{ kind: 'member', id: 'M2' }]);
  const { marks } = await where(page, 'step-road');
  expect(marks.map((m) => m.kind)).toEqual(['point']);
  const x = await page.evaluate((p) => window.__bridgeTest!.screenToWorld(p).x, marks[0].from);
  expect(Math.abs(x - 0), 'at the step, where the road meets the bridge').toBeLessThanOrEqual(0.15);
});

// M23 revision: was "See it closes Force Analysis even when it was open before the test". Nothing takes you there now, so Back to build is as from
// any result, and brings it back as it was (AC-M6-13).
for (const name of ['deck-gap', 'step-road'] as const) {
  test(`AC-M9-14: ${name}: after Where, Back to build brings Force Analysis back as it was, with nothing marked`, async ({ page }) => {
    test.setTimeout(90_000);
    await openFixture(page, build.url(), name);
    await byTestId(page, 'analysis-toggle').click();
    expect((await analysisM5(page)).open, 'fixture check: Force Analysis open before the test').toBe(true);
    expect((await runTest(page)).passed, `fixture check: ${name} fails`).toBe(false);
    await openFix(page);
    await byTestId(page, 'fix-where').click();
    await byTestId(page, 'fix-back').click();
    expect((await analysisM5(page)).open, 'as before the test').toBe(true);
    expect(await focus(page)).toBeNull();
  });
}

test('AC-M9-14: generic with no member (a timeout): Force Analysis on Worst case, no focus', async ({ page }) => {
  await seeIt(page, 'timeout');
  expect(await analysisM5(page)).toMatchObject({ open: true, loadCase: 'envelope' });
  expect(await focus(page)).toBeNull();
});

// ---- From Build, the focus clearing, and visits ----

test('AC-M9-14: it works the same from the replay', async ({ page }) => {
  const { fx } = await failFixture(page, build.url(), 'long-wood-strut');
  const s = failureS(fx.level, fx.design, playOut(fx.level, fx.design).result);
  await byTestId(page, 'result-replay').click();
  await expect(byTestId(page, 'replay-bar')).toBeVisible();
  await openFix(page, 'replay');
  await byTestId(page, 'fix-where').click();
  await byTestId(page, 'fix-more').click();
  await expect(byTestId(page, 'replay-bar'), 'it leaves the replay').toBeHidden();
  const a = await analysisM5(page);
  expect(a).toMatchObject({ open: true, loadCase: 'vehicle' });
  expect(a.vehiclePosition).toBeCloseTo(s!, 6);
  expect((await editor(page)).tool).toBe('select');
});

test('AC-M9-14: the focus clears with closing Force Analysis, an edit, selecting something else, Esc in Build, starting a test, and leaving the level', async ({ page }) => {
  test.setTimeout(120_000);
  const again = async () => {
    await useDesign(page, fx.designJson);
    await runTest(page);
    await openForces(page);
    expect(await focus(page), 'fixture check: a focus').not.toBeNull();
  };
  const fx = diagnosisFixture('long-wood-strut');
  await seeIt(page, 'long-wood-strut');
  expect(await focus(page), 'fixture check: a focus').not.toBeNull();

  await byTestId(page, 'analysis-toggle').click();
  expect(await focus(page), 'closing Force Analysis').toBeNull();

  await again();
  await useDesign(page, fx.designJson); // an edit
  expect(await focus(page), 'an edit').toBeNull();

  await again();
  await clickAt(page, { x: 1, y: 0 }); // the Select tool: road member M1, something else
  expect((await editor(page)).selection?.id).not.toBe('M14');
  expect(await focus(page), 'selecting something else').toBeNull();

  await again();
  await page.keyboard.press('Escape');
  expect(await focus(page), 'Esc in Build').toBeNull();

  await again();
  await byTestId(page, 'test-start').click();
  expect(await focus(page), 'starting a test').toBeNull();
  await byTestId(page, 'sim-reset').click();

  await again();
  await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), loadFixture('levels/m6-valid.json'));
  expect(await focus(page), 'leaving the level').toBeNull();
});

test('AC-M9-14: none of this ends an M8 visit: an assisted visit stays assisted after Help me fix it and Open Force Analysis', async ({ page }) => {
  test.setTimeout(90_000);
  await unlockAll(page, build.url());
  await startLevelById(page, SOFT_GROUND);
  // Revised 2026-12-16 (M15): the old two-anchor reference in steel (Soft ground's new reference passes in steel).
  const steel = structuredClone(loadFixture<{ reference: ReturnType<typeof starter>['reference'] }>('validation/fragile.json').reference);
  for (const m of steel.members) if (m.material === 'wood') m.material = 'steel';
  await useDesign(page, steel);
  await revealTo(page, 3);
  expect((await hints(page)).visitAssisted, 'fixture check: an assisted visit').toBe(true);
  expect((await runTest(page)).passed, 'fixture check: A1 pulls out').toBe(false);
  await openForces(page);
  expect((await hints(page)).visitAssisted, 'still the same, assisted visit').toBe(true);
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe('soft-ground');
});
