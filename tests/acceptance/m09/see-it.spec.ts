// M9 acceptance: See it (AC-M9-14).
// Revised 2026-12-08 for AC-M13-25: the unstable warning's text is the new wording (getAnalysis().message).
// Revised 2026-11-30 for AC-M13-17 and AC-M13-02: See it centres its target in the free scene rectangle (between the rails), not the canvas, so "centred" is checked there.
//
// Contract (docs/acceptance/M09-explanations.md, Conventions): "card-see-it" leaves the result panel or the replay as
// Back to build does, then sets up the target; the side panel stays open. SeeItTarget is
// { kind: 'analysis'; loadCase; s; joint; focus } or { kind: 'build'; focus }. Focus is
// { kind: 'member' | 'anchor' | 'joints' | 'gap' | 'point'; ids; from?; to? }, drawn in Build in #ffd54f, and cleared by
// any edit, selecting something else, Esc in Build, starting a test, and leaving the level. The failure position in
// Force Analysis's terms is s = clamp((a + ratio × (b − a) − deckStart) / travel, 0, 1); null under self-weight.
// Expected values are worked out here (tests/support/diagnosis.ts) from the same deterministic run.
// Hook: getExplanation(), getFocus(), getAnalysis() with positionText (M5), getEditor(), getCamera(), getHints() (M8).
import { expect, test, type Page } from '@playwright/test';
import { analysisM5, explanation, focus, resultM9 } from '../../support/hook-m09';
import { layout } from '../../support/hook-m13';
import { byTestId, clickAt, drawnArrows, editor, loadFixture, useTestBuild } from '../../support/game';
import { diagnosisFixture, failureS, freeJoints, heavierEnd, playOut, type FixtureName } from '../../support/diagnosis';
import { failFixture, openExplain, openFixture, panel } from '../../support/explain';
import { hints } from '../../support/hook-m08';
import { revealTo, starter, unlockAll } from '../../support/help';
import { runTest, useDesign } from '../../support/loop';
import { startLevelById } from '../../support/level-by-id';
import { SOFT_GROUND } from '../../support/level-ids';

const build = useTestBuild();
/** The world x at the free scene rectangle's centre (AC-M13-02): where See it centres its target. */
const freeCentreX = async (page: Page) => {
  const l = await layout(page);
  return (await page.evaluate((p) => window.__bridgeTest!.screenToWorld(p), { x: l.freeRect.x + l.freeRect.width / 2, y: l.freeRect.y + l.freeRect.height / 2 })).x;
};
const pctIn = (text: string, re: RegExp) => Number(re.exec(text)?.[1] ?? NaN);

/** Fail a fixture, open the panel, press See it; return what's needed to check the target. */
async function seeIt(page: Page, name: FixtureName) {
  const { fx } = await failFixture(page, build.url(), name);
  const live = await resultM9(page);
  const played = playOut(fx.level, fx.design);
  expect(live!.failure?.memberId ?? null, 'fixture check: the browser run is the Node run').toBe(played.result.failure?.memberId ?? null);
  const card = await openExplain(page);
  await byTestId(page, 'card-see-it').click();
  await expect(byTestId(page, 'result-panel'), 'See it leaves the result panel').toBeHidden();
  await expect(panel(page), 'the panel stays open').toBeVisible();
  return { fx, played, live: live!, card, s: failureS(fx.level, fx.design, played.result) };
}

/** A member failure: Force Analysis at the failure position, the Select tool, the heavier end's free body diagram. */
async function expectMemberTarget(page: Page, name: FixtureName) {
  const { fx, played, card, s } = await seeIt(page, name);
  const f = played.result.failure!;
  const a = await analysisM5(page);
  expect(a.open, 'Force Analysis').toBe(true);
  expect(a.loadCase).toBe(s === null ? 'self-weight' : 'vehicle');
  if (s !== null) expect(a.vehiclePosition, 'the slider at the failure position').toBeCloseTo(s, 6);
  expect((await editor(page)).tool).toBe('select');
  expect(a.fbd?.joint, 'the failed member’s more heavily loaded end').toBe(heavierEnd(fx.level, fx.design, f.memberId!, s));
  expect(await focus(page)).toMatchObject({ kind: 'member', ids: [f.memberId] });
  if (s !== null) {
    const cardPct = pctIn(card.what, /front wheels were (\d+)% across/);
    const shownPct = pctIn(a.positionText, /(\d+)% across/);
    expect(Math.abs(shownPct - cardPct), `positionText "${a.positionText}" vs the card's ${cardPct}%`).toBeLessThanOrEqual(1);
  }
  expect((await explanation(page))!.seeIt).toMatchObject({ kind: 'analysis', loadCase: a.loadCase, joint: a.fbd?.joint });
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
  test(`AC-M9-14: vehicle-left-road (${name}): Build with Force Analysis closed, a gap line from x ${from} to ${to}, the camera centred on it`, async ({ page }) => {
    await seeIt(page, name);
    expect((await analysisM5(page)).open).toBe(false);
    const f = (await focus(page))!;
    expect(f.kind).toBe('gap');
    const xs = [f.from!.x, f.to!.x].sort((p, q) => p - q);
    expect(xs[0]).toBeCloseTo(from, 6);
    expect(xs[1]).toBeCloseTo(to, 6);
    expect(Math.abs((await freeCentreX(page)) - (from + to) / 2), 'centred on it, in the free scene rectangle').toBeLessThanOrEqual(0.5);
    expect((await explanation(page))!.seeIt.kind).toBe('build');
  });
}

// Decision 12 (was open question 3): leftRoad gives the road members under the wheels when the car left the road.
test('AC-M9-14: vehicle-left-road (tilt): Build, the tilted road members in focus, the camera centred on them', async ({ page }) => {
  const { fx, live } = await seeIt(page, 'tilt');
  expect(live.leftRoad?.members.length, 'fixture check: leftRoad names road members').toBeGreaterThan(0);
  expect((await analysisM5(page)).open).toBe(false);
  const f = (await focus(page))!;
  expect(f.kind).toBe('member');
  expect([...f.ids].sort()).toEqual([...live.leftRoad!.members].sort());
  const pos = new Map([...fx.level.anchors, ...fx.design.joints].map((p) => [p.id, p.x]));
  const xs = fx.design.members.filter((m) => f.ids.includes(m.id)).flatMap((m) => [pos.get(m.a)!, pos.get(m.b)!]);
  const c = await freeCentreX(page);
  expect(c).toBeGreaterThanOrEqual(Math.min(...xs) - 0.5);
  expect(c).toBeLessThanOrEqual(Math.max(...xs) + 0.5);
});

test('AC-M9-14: vehicle-stalled: the steepest road member in focus (slope), a point at the step (step)', async ({ page }) => {
  await seeIt(page, 'steep-road');
  expect((await analysisM5(page)).open).toBe(false);
  expect(await focus(page)).toMatchObject({ kind: 'member', ids: ['M2'] });

  await seeIt(page, 'step-road');
  const f = (await focus(page))!;
  expect(f.kind).toBe('point');
  expect(Math.abs(f.from!.x - 0), 'at the step, where the road meets the bridge').toBeLessThanOrEqual(0.15);
});

// Decision 18 (amended 2026-11-29): every See it whose target is Build closes Force Analysis, even if it was open when
// you pressed Test (which Back to build would otherwise restore, AC-M6-13), and from Build with Force Analysis reopened.
for (const [name, rule, variant] of [
  ['deck-gap', 'vehicle-left-road', 'gap'],
  ['step-road', 'vehicle-stalled', 'step'],
] as const) {
  test(`AC-M9-14: See it for ${rule} (${variant}) closes Force Analysis even when it was open before the test`, async ({ page }) => {
    test.setTimeout(90_000);
    await openFixture(page, build.url(), name);
    await byTestId(page, 'analysis-toggle').click();
    expect((await analysisM5(page)).open, 'fixture check: Force Analysis open before the test').toBe(true);
    expect((await runTest(page)).passed, `fixture check: ${name} fails`).toBe(false);
    await byTestId(page, 'result-back').click();
    expect((await analysisM5(page)).open, 'fixture check: Back to build restores Force Analysis (AC-M6-13)').toBe(true);

    expect((await runTest(page)).passed).toBe(false);
    const card = await openExplain(page);
    expect([card.rule, card.variant, card.seeIt.kind], 'fixture check: a card whose See it target is Build').toEqual([rule, variant, 'build']);
    await byTestId(page, 'card-see-it').click();
    await expect(byTestId(page, 'result-panel'), 'See it leaves the result panel').toBeHidden();
    expect((await analysisM5(page)).open, 'Force Analysis is closed').toBe(false);
    await expect(panel(page)).toBeVisible();
    expect(await focus(page), 'its focus is set').not.toBeNull();

    // From Build, with Force Analysis opened again: See it closes it again.
    await byTestId(page, 'analysis-toggle').click();
    expect((await analysisM5(page)).open, 'fixture check: reopened').toBe(true);
    await byTestId(page, 'card-see-it').click();
    expect((await analysisM5(page)).open, 'See it from Build').toBe(false);
  });
}

test('AC-M9-14: generic with no member (a timeout): Force Analysis on Worst case, no focus', async ({ page }) => {
  await seeIt(page, 'timeout');
  expect(await analysisM5(page)).toMatchObject({ open: true, loadCase: 'envelope' });
  expect(await focus(page)).toBeNull();
});

// ---- From Build, the focus clearing, and visits ----

test('AC-M9-14: from Build with the panel open, See it sets up the target again; it also works from the replay', async ({ page }) => {
  const { s } = await seeIt(page, 'long-wood-strut');
  await byTestId(page, 'analysis-toggle').click();
  await byTestId(page, 'tool-build').click();
  expect((await analysisM5(page)).open).toBe(false);
  await byTestId(page, 'card-see-it').click();
  const a = await analysisM5(page);
  expect(a).toMatchObject({ open: true, loadCase: 'vehicle' });
  expect(a.vehiclePosition).toBeCloseTo(s!, 6);
  expect((await editor(page)).tool).toBe('select');

  await runTest(page);
  await openExplain(page);
  await byTestId(page, 'result-replay').click();
  await expect(byTestId(page, 'replay-bar')).toBeVisible();
  await byTestId(page, 'card-see-it').click();
  await expect(byTestId(page, 'replay-bar'), 'See it leaves the replay').toBeHidden();
  expect((await analysisM5(page)).open).toBe(true);
  await expect(panel(page)).toBeVisible();
});

test('AC-M9-14: the focus clears with an edit, selecting something else, Esc in Build, starting a test, and leaving the level', async ({ page }) => {
  test.setTimeout(120_000);
  const again = async () => {
    await byTestId(page, 'card-see-it').click();
    expect(await focus(page), 'fixture check: a focus').not.toBeNull();
  };
  const fx = diagnosisFixture('long-wood-strut');
  await seeIt(page, 'long-wood-strut');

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
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  await openExplain(page);
  await byTestId(page, 'card-see-it').click();
  expect(await focus(page)).not.toBeNull();
  await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), loadFixture('levels/m6-valid.json'));
  expect(await focus(page), 'leaving the level').toBeNull();
});

test('AC-M9-14: none of this ends an M8 visit: an assisted visit stays assisted after Explain and See it', async ({ page }) => {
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
  await openExplain(page);
  await byTestId(page, 'card-see-it').click();
  expect((await hints(page)).visitAssisted, 'still the same, assisted visit').toBe(true);
  expect(await page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe('soft-ground');
});
