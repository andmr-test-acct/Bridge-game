// Revised 2026-12-16 for M16a (the user agreed; M16-pier-placement.md, "Changes to earlier criteria" and "Frozen copies"): this file plays River crossing and Heavy river as they were before M16 (useFrozenRivers, tests/support/m16-frozen-browser.ts).
// M9 acceptance: where your materials differ from the solution's, in the compare view (AC-M9-17, amended 2026-11-29,
// decision 17).
//
// Contract (docs/acceptance/M09-explanations.md, AC-M9-17 "Where your materials differ"; hook additions in
// tests/support/hook-m09-amend.ts):
//   A member of your design differs when it's in the same place as a solution member (both end positions within
//   0.01 m, in either order; bought piers count as anchors at the pier's top) but of a different material.
//   "compare-material-diff" sits above the two panes, under Force Analysis's bar, and is always shown while the compare
//   view is open. Its text is two sentences, joined by one space:
//     1. one clause per pair of materials, by descending count (ties in the order road, wood, steel, cable of your
//        material), joined by "; ": first "{n} member uses {yours} where the solution uses {theirs}" (or "{n} members
//        use …"), then "{n} uses {yours} where it uses {theirs}" (or "{n} use …"), ending with a full stop. Or "Your
//        members that match the solution's use the same materials." Or "None of your members is in the same place as
//        one of the solution's."
//     2. "Your design costs $N more." / "Your design costs $N less." / "Your design costs the same as the solution."
//   getCompare() gains materialDiffs (in your member order), costDifference, materialLine, and panes[i].highlighted.
// Every expected line here is written out in full; a fixture check first works out, independently, which members
// are in the same place and what each design costs, so the literal is known to describe the designs loaded.
// The level is First crossing with all four materials (tests/fixtures/levels/m9-compare-materials.json), so steel and
// cable can be used; the pier case uses River crossing.
import { expect, test, type Page } from '@playwright/test';
import { designCost, type Design } from '../../../src/core/design';
import { anchorsWithPiers, pierCost } from '../../../src/core/level';
import { byTestId, loadFixture, openLevel, useTestBuild } from '../../support/game';
import type { Vec2 } from '../../support/hook';
import { compareM9b, type CompareInfoM9b, type MaterialDiff } from '../../support/hook-m09-amend';
import { diagnosisFixture } from '../../support/diagnosis';
import { revealTo, unlockAll, type DesignJson, type LevelJson } from '../../support/help';
import { useDesign } from '../../support/loop';
import { startLevelById } from '../../support/level-by-id';
import { RIVER_CROSSING } from '../../support/level-ids';
import { frozenRiverJson, useFrozenRivers } from '../../support/m16-frozen-browser';

const build = useTestBuild();
useFrozenRivers();
const LEVEL = () => loadFixture<LevelJson>('levels/m9-compare-materials.json');
const SAME = "Your members that match the solution's use the same materials.";
const NONE = "None of your members is in the same place as one of the solution's.";

// ---- Worked out here, independently of the build ----

function positions(level: LevelJson, d: DesignJson): Map<string, Vec2> {
  const pos = new Map<string, Vec2>();
  for (const a of level.anchors) pos.set(a.id, { x: a.x, y: a.y });
  for (const p of level.pierSlots ?? []) if (d.piers?.includes(p.id)) pos.set(p.id, { x: p.x, y: p.y });
  for (const j of d.joints) pos.set(j.id, { x: j.x, y: j.y });
  return pos;
}
const near = (p: Vec2, q: Vec2) => Math.hypot(p.x - q.x, p.y - q.y) <= 0.01;

/** Which of your members are in the same place as a solution member, and which of those differ in material. */
function sameplace(level: LevelJson, mine: DesignJson, solution: DesignJson) {
  const pm = positions(level, mine);
  const ps = positions(level, solution);
  let matched = 0;
  const diffs: MaterialDiff[] = [];
  for (const m of mine.members) {
    const [a, b] = [pm.get(m.a)!, pm.get(m.b)!];
    const s = solution.members.find((q) => {
      const [c, d] = [ps.get(q.a)!, ps.get(q.b)!];
      return (near(a, c) && near(b, d)) || (near(a, d) && near(b, c));
    });
    if (!s) continue;
    matched++;
    if (s.material !== m.material) diffs.push({ yours: m.id, solution: s.id, yourMaterial: m.material, solutionMaterial: s.material });
  }
  return { matched, diffs };
}
const costOf = (level: LevelJson, d: DesignJson) => designCost(d as unknown as Design, anchorsWithPiers(level, d.piers)) + pierCost(level, d.piers);
const costDifference = (level: LevelJson, mine: DesignJson) => Math.round(costOf(level, mine) - costOf(level, level.reference));

/** The reference, with some members' materials changed. */
function withMaterials(level: LevelJson, change: Record<string, string>): DesignJson {
  const d = structuredClone(level.reference);
  for (const m of d.members) if (change[m.id]) m.material = change[m.id];
  return d;
}

// ---- In the browser ----

async function openOn(page: Page, level: LevelJson | 3) {
  if (level === 3) {
    await unlockAll(page, build.url());
    await startLevelById(page, RIVER_CROSSING);
  } else {
    await openLevel(page, build.url(), level);
  }
  await revealTo(page, 4);
}

/** Load a design, open the compare view (Compare with my design is in hint 4's button row), return getCompare(). */
async function compareWith(page: Page, d: DesignJson): Promise<CompareInfoM9b> {
  if (await byTestId(page, 'compare-view').isVisible()) {
    await byTestId(page, 'compare-close').click();
    await expect(byTestId(page, 'compare-view')).toBeHidden();
  }
  await useDesign(page, d);
  if (!(await byTestId(page, 'why-compare').isVisible())) await byTestId(page, 'why-toggle').click();
  await byTestId(page, 'why-compare').click();
  await expect(byTestId(page, 'compare-view')).toBeVisible();
  const c = await compareM9b(page);
  expect(c, 'getCompare() while the compare view is open').not.toBeNull();
  return c!;
}

const pane = (c: CompareInfoM9b, side: 'mine' | 'solution') => c.panes.find((p) => p.side === side)!;

/** The line, getCompare()'s fields and both panes' highlights, for a design whose expected line is given in full. */
async function expectLine(page: Page, level: LevelJson, d: DesignJson, line: string, where: string) {
  const want = sameplace(level, d, level.reference);
  const c = await compareWith(page, d);
  await expect(byTestId(page, 'compare-material-diff'), `${where}: always shown`).toBeVisible();
  await expect(byTestId(page, 'compare-material-diff'), where).toHaveText(line);
  expect(c.materialLine, where).toBe(line);
  expect(c.materialDiffs, `${where}: materialDiffs, in your member order`).toEqual(want.diffs);
  expect(c.costDifference, `${where}: costDifference`).toBe(costDifference(level, d));
  expect([...pane(c, 'mine').highlighted].sort(), `${where}: highlighted in Your design`).toEqual(want.diffs.map((x) => x.yours).sort());
  expect([...pane(c, 'solution').highlighted].sort(), `${where}: highlighted in The solution`).toEqual(want.diffs.map((x) => x.solution).sort());
  return c;
}

// ---- The first sentence: clauses, singular and plural, ties ----

test('AC-M9-17: one differing member: "1 member uses steel where the solution uses wood.", the cost sentence, both highlights', async ({ page }) => {
  const level = LEVEL();
  const d = withMaterials(level, { M14: 'steel' });
  expect(sameplace(level, d, level.reference).diffs, 'fixture check: one difference, M14').toEqual([{ yours: 'M14', solution: 'M14', yourMaterial: 'steel', solutionMaterial: 'wood' }]);
  expect(costDifference(level, d), 'fixture check: 2 m of steel instead of wood, $200 more').toBe(200);
  await openOn(page, level);
  await expectLine(page, level, d, '1 member uses steel where the solution uses wood. Your design costs $200 more.', 'one member');
});

test('AC-M9-17: several members, matched by position (other IDs, ends either way round): "3 members use …", in your member order', async ({ page }) => {
  const level = LEVEL();
  // The reference with its top chord in steel, its members renamed M101 to M115, listed backwards, ends swapped.
  const ref = withMaterials(level, { M13: 'steel', M14: 'steel', M15: 'steel' });
  const d: DesignJson = { ...ref, members: [...ref.members].reverse().map((m) => ({ id: `M${100 + Number(m.id.slice(1))}`, a: m.b, b: m.a, material: m.material })) };
  const want = sameplace(level, d, level.reference);
  expect(want.diffs.map((x) => [x.yours, x.solution]), 'fixture check: matched by position, in your order').toEqual([
    ['M115', 'M15'],
    ['M114', 'M14'],
    ['M113', 'M13'],
  ]);
  expect(costDifference(level, d)).toBe(600);
  await openOn(page, level);
  const c = await expectLine(page, level, d, '3 members use steel where the solution uses wood. Your design costs $600 more.', 'renamed');
  expect(pane(c, 'mine').members.map((m) => m.id).sort(), 'fixture check: your pane shows your IDs').toEqual(d.members.map((m) => m.id).sort());
});

test('AC-M9-17: several pairs of materials: one clause each, by descending count, later clauses "{n} use … where it uses …"', async ({ page }) => {
  const level = LEVEL();
  const d = withMaterials(level, { M1: 'steel', M2: 'steel', M3: 'cable', M13: 'steel', M14: 'steel', M15: 'steel' });
  expect(costDifference(level, d), 'fixture check: +$600 (top chord), +$200 (two road pieces), −$40 (cable)').toBe(760);
  await openOn(page, level);
  await expectLine(page, level, d, '3 members use steel where the solution uses wood; 2 use steel where it uses road; 1 uses cable where it uses road. Your design costs $760 more.', 'several pairs');
});

test('AC-M9-17: a tie in count is listed in the order road, wood, steel, cable of your material, not your member order', async ({ page }) => {
  const level = LEVEL();
  // M1 (cable where road) comes first in your design, but steel comes before cable.
  const d = withMaterials(level, { M1: 'cable', M15: 'steel' });
  expect(sameplace(level, d, level.reference).diffs.map((x) => x.yours), 'fixture check: your order is M1, M15').toEqual(['M1', 'M15']);
  expect(costDifference(level, d)).toBe(160);
  await openOn(page, level);
  await expectLine(page, level, d, '1 member uses steel where the solution uses wood; 1 uses cable where it uses road. Your design costs $160 more.', 'a tie');
});

// ---- The second sentence: more, less, the same; and the zero cases ----

test('AC-M9-17: the cost sentence: "$N less", and "the same as the solution" when nothing differs', async ({ page }) => {
  const level = LEVEL();
  await openOn(page, level);
  const cheaper = withMaterials(level, { M2: 'wood', M3: 'wood' });
  expect(costDifference(level, cheaper), 'fixture check: wood is $50/m cheaper than road').toBe(-200);
  await expectLine(page, level, cheaper, '2 members use wood where the solution uses road. Your design costs $200 less.', 'less');

  const same = structuredClone(level.reference);
  expect(sameplace(level, same, level.reference), 'fixture check: every member matches').toEqual({ matched: same.members.length, diffs: [] });
  await expectLine(page, level, same, `${SAME} Your design costs the same as the solution.`, 'the same');
});

// Decision 20: the line covers only members in the same place as a solution member; a member elsewhere,
// in any material, and a missing member show only in the cost.
test('AC-M9-17: members elsewhere don’t count: with every matched member the same, "use the same materials", and the cost tells the rest', async ({ page }) => {
  const level = LEVEL();
  const d = structuredClone(level.reference);
  d.members = d.members.filter((m) => m.id !== 'M13'); // a member missing
  d.members.push({ id: 'M16', a: 'A3', b: 'J1', material: 'steel' }); // a steel member the solution doesn't have
  const want = sameplace(level, d, level.reference);
  expect(want, 'fixture check: 14 matched, all the same material').toEqual({ matched: 14, diffs: [] });
  expect(costDifference(level, d), 'fixture check: −$100 (M13) + 2.83 m of steel').toBe(324);
  await openOn(page, level);
  await expectLine(page, level, d, `${SAME} Your design costs $324 more.`, 'elsewhere');
});

test('AC-M9-17: with no member in the same place: "None of your members is in the same place as one of the solution’s."', async ({ page }) => {
  const level = LEVEL();
  const d: DesignJson = {
    schemaVersion: 1,
    joints: [{ id: 'J1', x: 1, y: -1 }],
    members: [
      { id: 'M1', a: 'A1', b: 'J1', material: 'wood' },
      { id: 'M2', a: 'J1', b: 'A3', material: 'steel' },
    ],
  };
  expect(sameplace(level, d, level.reference).matched, 'fixture check: nothing in the same place').toBe(0);
  expect(costDifference(level, d)).toBe(-1538);
  await openOn(page, level);
  await expectLine(page, level, d, `${NONE} Your design costs $1,538 less.`, 'none');
});

// ---- Piers, unstable designs, the load case, the layout ----

test('AC-M9-17: on River crossing, a member on the bought pier is matched at the pier’s top', async ({ page }) => {
  test.setTimeout(90_000);
  const level = frozenRiverJson();
  const d = withMaterials(level, { M4: 'steel' }); // J3 to P1, the pier's top
  expect(level.reference.piers, 'fixture check: the solution buys the pier').toEqual(['P1']);
  expect(sameplace(level, d, level.reference).diffs, 'fixture check: M4 on P1').toEqual([{ yours: 'M4', solution: 'M4', yourMaterial: 'steel', solutionMaterial: 'road' }]);
  expect(costDifference(level, d)).toBe(100);
  await openOn(page, 3);
  await expectLine(page, level, d, '1 member uses steel where the solution uses road. Your design costs $100 more.', 'on the pier');
});

test('AC-M9-17: an unstable design still gets its line and highlights; none of it changes with the load case or the slider', async ({ page }) => {
  const level = LEVEL();
  const d = structuredClone(diagnosisFixture('square-unbraced').designJson) as DesignJson;
  for (const m of d.members) if (m.id === 'M2') m.material = 'steel';
  expect(sameplace(level, d, level.reference).diffs, 'fixture check: its road M2 is where the solution’s M2 is').toEqual([{ yours: 'M2', solution: 'M2', yourMaterial: 'steel', solutionMaterial: 'road' }]);
  expect(costDifference(level, d)).toBe(-146);
  await openOn(page, level);
  const c = await expectLine(page, level, d, '1 member uses steel where the solution uses road. Your design costs $146 less.', 'unstable');
  expect(pane(c, 'mine').stable, 'fixture check: your design is unstable').toBe(false);

  const fixed = { materialDiffs: c.materialDiffs, costDifference: c.costDifference, materialLine: c.materialLine, highlighted: c.panes.map((p) => [p.side, p.highlighted]) };
  for (const [loadCase, s] of [
    ['self-weight', null],
    ['vehicle', 0.2],
    ['vehicle', 0.8],
    ['envelope', null],
  ] as const) {
    await page.selectOption('[data-testid="load-case"]', loadCase);
    if (s !== null) {
      await page.evaluate((v) => {
        const slider = document.querySelector<HTMLInputElement>('[data-testid="vehicle-position"]')!;
        slider.value = String(v);
        slider.dispatchEvent(new Event('input', { bubbles: true }));
        slider.dispatchEvent(new Event('change', { bubbles: true }));
      }, s);
    }
    const now = (await compareM9b(page))!;
    expect(now.loadCase, 'fixture check: the load case changed').toBe(loadCase);
    expect({ materialDiffs: now.materialDiffs, costDifference: now.costDifference, materialLine: now.materialLine, highlighted: now.panes.map((p) => [p.side, p.highlighted]) }, `${loadCase} ${s ?? ''}`).toEqual(fixed);
  }
});

test('AC-M9-17: the line sits above the two panes, under Force Analysis’s bar', async ({ page }) => {
  const level = LEVEL();
  await openOn(page, level);
  await compareWith(page, withMaterials(level, { M14: 'steel' }));
  await expect(byTestId(page, 'compare-material-diff')).toBeVisible();
  const line = (await byTestId(page, 'compare-material-diff').boundingBox())!;
  const bar = (await byTestId(page, 'analysis-bar').boundingBox())!;
  expect(line.y, 'under Force Analysis’s bar').toBeGreaterThanOrEqual(bar.y + bar.height - 0.5);
  const panes = byTestId(page, 'compare-view').locator('[data-testid="compare-pane"]');
  for (let i = 0; i < 2; i++) {
    const p = (await panes.nth(i).boundingBox())!;
    expect(line.y + line.height, `above pane ${i}`).toBeLessThanOrEqual(p.y + 0.5);
  }
});
