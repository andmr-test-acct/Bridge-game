import { openFreeBuild } from '../../support/free-build';
// M9 acceptance: "Why this works" in hint 4 (AC-M9-15), the facts marked on the guide (AC-M9-16), and the compare view
// Revised 2026-11-30 for AC-M13-22: Load into editor turns the full guide off, so Show guide brings it back before the guide is checked.
// Revised 2026-11-30 for AC-M13-18: the vehicle slider shows only on Vehicle at position, so that load case is chosen before the slider is looked for.
// (AC-M9-17).
//
// Contract (data-testid, docs/acceptance/M09-explanations.md, Conventions): in hint 4's item (M8 "hint-item",
// data-index="4"), after Load into editor and only while the full guide is on: "why-toggle" (collapsed by default,
// decision 6) and "why-section", holding "why-text" (the level's `why`) and one "why-fact" per fact (data-kind tension |
// compression | utilisation | reaction, data-id); "why-compare" sits in hint 4's row of buttons after "why-toggle"
// (revised 2026-11-29), shown whenever "why-toggle" is. While the Why section is open the facts' members are drawn
// highlighted on the full guide (getDrawnOverlay().members[i].highlighted, with `halo` { colour '#ffd54f', width
// outline.width + 6 } and the drawn `alpha`, 0.9 even when matched; a soil anchor named as the highest load is in
// `anchors`), revised 2026-11-24 for M8 decisions 14 and 17. "compare-view" replaces the main canvas: two
// "compare-pane" (data-side mine | solution), each with a "compare-canvas", a heading ("Your design" | "The solution") and "compare-row" figures (data-key cost, members,
// utilisation, tension, compression, reaction-{anchor id}), and "compare-close". Force Analysis's bar drives both panes.
// Both panes' cameras move together (open question 1). Nothing in it edits the design.
// Hook: getWhy(), getCompare(), getDrawnOverlay() (M9 additions), getHints() (M8), getAnalysis() (M4/M5).
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, openLevel, useTestBuild } from '../../support/game';
import { analysisM5, compare, HIGHLIGHT, overlayM9, why } from '../../support/hook-m09';
import { hints } from '../../support/hook-m08';
import { helpLevel, hexToRgb, money, nextFrame, pixelAt, referenceCost, revealTo, showGuide, starter, storage } from '../../support/help';
import { openApp, runTest, startLevel, useDesign } from '../../support/loop';
import { diagnosisFixture } from '../../support/diagnosis';
import { openExplain, overlap, panel } from '../../support/explain';

const build = useTestBuild();
const item4 = (page: Page) => byTestId(page, 'hint-panel').locator('[data-testid="hint-item"][data-index="4"]');
const camera = (page: Page) => page.evaluate(() => window.__bridgeTest!.getCamera());

/** First crossing with the full guide on (all four hints, confirmed). */
async function fullGuide(page: Page) {
  await openApp(page, build.url());
  await startLevel(page, 1);
  await revealTo(page, 4);
  expect((await hints(page)).guide, 'fixture check: the full guide').toBe('full');
}
/** After the guide comes back, the Why section's toggle is there again; open the section later as the test does. */
async function openWhyIfShut(page: Page) {
  await expect(byTestId(page, 'why-toggle')).toBeVisible();
}
async function openWhy(page: Page) {
  await expect(item4(page).locator('[data-testid="why-toggle"]')).toBeVisible();
  await byTestId(page, 'why-toggle').click();
  await expect(byTestId(page, 'why-section')).toBeVisible();
}
async function openCompare(page: Page) {
  await openWhy(page);
  await byTestId(page, 'why-compare').click();
  await expect(byTestId(page, 'compare-view')).toBeVisible();
  return (await compare(page))!;
}

// ---- AC-M9-15 ----

// Decision 6: "Why this works" is collapsed by default inside hint 4.
test('AC-M9-15: with the full guide on, hint 4 shows Why this works, collapsed; opened, its text is the level’s why, with the solver’s facts', async ({ page }) => {
  await fullGuide(page);
  await expect(byTestId(page, 'why-toggle')).toBeVisible();
  await expect(byTestId(page, 'why-section')).toBeHidden();
  expect(await why(page), 'collapsed: getWhy() is null').toBeNull();
  const order = await page.evaluate(() => {
    const load = document.querySelector('[data-testid="solution-load"]')!;
    const toggle = document.querySelector('[data-testid="why-toggle"]')!;
    return !!(load.compareDocumentPosition(toggle) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  expect(order, 'after Load into editor').toBe(true);

  await openWhy(page);
  const w = (await why(page))!;
  const levelWhy = (starter(1) as unknown as { why?: string }).why;
  expect(levelWhy, 'fixture check: First crossing has a why (AC-M9-20)').toBeTruthy();
  expect(w.text).toBe(levelWhy);
  await expect(byTestId(page, 'why-text')).toHaveText(levelWhy!);
  const facts = byTestId(page, 'why-section').locator('[data-testid="why-fact"]');
  await expect(facts).toHaveCount(w.facts.length);
  for (let i = 0; i < w.facts.length; i++) {
    await expect(facts.nth(i)).toHaveText(w.facts[i].text);
    await expect(facts.nth(i)).toHaveAttribute('data-kind', w.facts[i].kind);
    await expect(facts.nth(i)).toHaveAttribute('data-id', w.facts[i].id);
  }
  for (const kind of ['tension', 'compression', 'utilisation', 'reaction']) expect(w.facts.some((f) => f.kind === kind), kind).toBe(true);
  await expect(byTestId(page, 'why-compare')).toBeVisible();

  // The figures match the static solver (getAnalysis() on the reference, worst case), within the rounding shown.
  await byTestId(page, 'why-toggle').click();
  await byTestId(page, 'solution-load').click();
  await byTestId(page, 'analysis-toggle').click();
  await page.selectOption('[data-testid="load-case"]', 'envelope');
  const a = await analysisM5(page);
  const u = w.facts.find((f) => f.kind === 'utilisation')!;
  expect(u.id).toBe(a.critical!.id);
  expect(Math.abs(u.value - a.critical!.utilisation)).toBeLessThanOrEqual(0.005);
  for (const f of w.facts.filter((x) => x.kind === 'reaction')) {
    const r = a.reactions.find((x) => x.id === f.id)!;
    expect(Math.abs(f.value - r.fy), `${f.id} pushes up`).toBeLessThanOrEqual(0.05);
  }
});

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-M9-15: Why this works is hidden whenever the full guide isn’t on, and isn’t offered on a level without why or in the sandbox', async ({ page }) => {
  await fullGuide(page);
  await openWhy(page);
  await showGuide(page, 'partial');
  await expect(byTestId(page, 'why-toggle'), 'the partial guide').toBeHidden();
  await expect(byTestId(page, 'why-section')).toBeHidden();
  expect(await why(page)).toBeNull();
  await byTestId(page, 'hint-guide-partial').click();
  await expect(byTestId(page, 'why-toggle'), 'no guide').toBeHidden();
  await showGuide(page, 'full');
  await expect(byTestId(page, 'why-toggle')).toBeVisible();

  // A level with hints but no why (the M8 custom level).
  await openLevel(page, build.url(), helpLevel());
  await revealTo(page, 4);
  await expect(byTestId(page, 'solution-load'), 'fixture check: hint 4’s full guide').toBeVisible();
  await expect(byTestId(page, 'why-toggle')).toBeHidden();

  await openApp(page, build.url());
  await openFreeBuild(page);
  await expect(byTestId(page, 'hint-button')).toBeHidden();
  await expect(byTestId(page, 'why-toggle')).toBeHidden();
});

// ---- AC-M9-16 ----

// Revised 2026-11-24 (M8 decisions 14 and 17): a solid #ffd54f halo under the dashed, material-coloured guide.
test('AC-M9-16: while Why is open the facts’ members are highlighted with a #ffd54f halo 6 px wider than their outline; closing it, hiding the guide or Force Analysis removes them', async ({ page }) => {
  await fullGuide(page);
  await nextFrame(page);
  const plain = (await overlayM9(page))!;
  expect(plain.members.every((m) => !m.highlighted && m.halo === null), 'nothing highlighted before').toBe(true);
  await openWhy(page);
  await nextFrame(page);
  const w = (await why(page))!;
  const o = (await overlayM9(page))!;
  expect(o.kind).toBe('full');
  expect(w.highlighted.members.length).toBeGreaterThan(0);
  expect(o.members.filter((m) => m.highlighted).map((m) => m.id).sort()).toEqual([...w.highlighted.members].sort());
  expect([...o.anchors].sort()).toEqual([...w.highlighted.anchors].sort());
  for (const m of o.members) {
    if (m.highlighted) {
      expect(m.halo, `${m.id}: a halo`).toEqual({ colour: HIGHLIGHT.colour, width: m.outline.width + HIGHLIGHT.extra });
      expect(m.halo!.width, `${m.id}: 12 px for road, 11 px otherwise`).toBe(m.material === 'road' ? 12 : 11);
      expect(m.alpha, `${m.id}: drawn at 0.9`).toBeCloseTo(0.9, 9);
    } else {
      // Members the facts don't name look exactly as in AC-M8-13.
      const before = plain.members.find((q) => q.id === m.id)!;
      expect({ ...m, highlighted: undefined }, `${m.id}: as without Why`).toEqual({ ...before, highlighted: undefined });
    }
  }

  await byTestId(page, 'why-toggle').click();
  await nextFrame(page);
  const closed = (await overlayM9(page))!;
  expect(closed.members.every((m) => !m.highlighted && m.halo === null), 'Why closed').toBe(true);
  expect(closed.anchors).toEqual([]);

  await byTestId(page, 'why-toggle').click();
  await byTestId(page, 'analysis-toggle').click();
  await nextFrame(page);
  expect(await overlayM9(page), 'the guide is hidden while Force Analysis is open (AC-M8-13)').toBeNull();
  await byTestId(page, 'analysis-toggle').click();
  await byTestId(page, 'hint-guide-full').click(); // hide the guide
  await nextFrame(page);
  expect(await overlayM9(page)).toBeNull();
});

test('AC-M9-16: a highlighted member you’ve already built gets its full alpha back while highlighted, stays matched, and fades again when the highlight goes', async ({ page }) => {
  await fullGuide(page);
  await byTestId(page, 'solution-load').click(); // your design is now the reference: every guide member is matched
  await showGuide(page, 'full'); // AC-M13-22: loading turns the guide off
  await openWhyIfShut(page);
  await nextFrame(page);
  const loaded = (await overlayM9(page))!;
  expect(loaded.members.every((m) => m.matched && Math.abs(m.alpha - 0.25) < 1e-9), 'fixture check: all matched, faded').toBe(true);
  await openWhy(page);
  await nextFrame(page);
  const w = (await why(page))!;
  const o = (await overlayM9(page))!;
  for (const m of o.members) {
    expect(m.matched, `${m.id} stays matched`).toBe(true);
    expect(m.alpha, `${m.id}: ${m.highlighted ? 'highlighted: 0.9' : 'not named: 0.25'}`).toBeCloseTo(w.highlighted.members.includes(m.id) ? 0.9 : 0.25, 9);
  }
  await byTestId(page, 'why-toggle').click();
  await nextFrame(page);
  expect((await overlayM9(page))!.members.every((m) => Math.abs(m.alpha - 0.25) < 1e-9), 'faded again').toBe(true);
});

test('AC-M9-16: the halo shows round the dark outline: beside a highlighted member the scene is the halo’s yellow', async ({ page }) => {
  await fullGuide(page);
  await page.mouse.move(2, 2);
  await openWhy(page);
  await page.mouse.move(2, 2);
  await nextFrame(page);
  const o = (await overlayM9(page))!;
  const m = o.members.find((q) => q.highlighted)!;
  // 4.5 px off the member's middle, at right angles: outside its outline (at most 3 px each side), inside its halo
  // (at least 5.5 px each side).
  const len = Math.hypot(m.to.x - m.from.x, m.to.y - m.from.y);
  const at = { x: (m.from.x + m.to.x) / 2 + (-(m.to.y - m.from.y) / len) * 4.5, y: (m.from.y + m.to.y) / 2 + ((m.to.x - m.from.x) / len) * 4.5 };
  const lit = await pixelAt(page, at);
  await byTestId(page, 'why-toggle').click();
  await page.mouse.move(2, 2);
  await nextFrame(page);
  const unlit = await pixelAt(page, at);
  const yellow = hexToRgb(HIGHLIGHT.colour);
  const blend = yellow.map((c, i) => HIGHLIGHT.alpha * c + (1 - HIGHLIGHT.alpha) * unlit[i]);
  for (let i = 0; i < 3; i++) expect(Math.abs(lit[i] - blend[i]), `the halo at 0.9 over the scene (channel ${i}): ${lit} vs ${blend.map(Math.round)}`).toBeLessThanOrEqual(15);
});

// ---- AC-M9-17 ----

// Decisions 1 and 2: a split screen; "my design" is the design in the editor now.
test('AC-M9-17: Compare opens the split screen: your design on the left, the solution with its piers on the right, Force Analysis’s bar above', async ({ page }) => {
  await fullGuide(page);
  const own = diagnosisFixture('long-wood-strut').designJson; // a design of your own, in the editor now
  await useDesign(page, own);
  const c = await openCompare(page);
  await expect(byTestId(page, 'scene-canvas'), 'in place of the main canvas').toBeHidden();
  const panes = byTestId(page, 'compare-view').locator('[data-testid="compare-pane"]');
  await expect(panes).toHaveCount(2);
  await expect(panes.nth(0)).toHaveAttribute('data-side', 'mine');
  await expect(panes.nth(1)).toHaveAttribute('data-side', 'solution');
  await expect(panes.nth(0)).toContainText('Your design');
  await expect(panes.nth(1)).toContainText('The solution');
  for (let i = 0; i < 2; i++) await expect(panes.nth(i).locator('[data-testid="compare-canvas"]')).toBeVisible();
  const mineBox = (await panes.nth(0).boundingBox())!;
  const solBox = (await panes.nth(1).boundingBox())!;
  expect(mineBox.x, 'side by side, yours on the left').toBeLessThan(solBox.x);

  const [mine, solution] = [c.panes.find((p) => p.side === 'mine')!, c.panes.find((p) => p.side === 'solution')!];
  expect(mine.members.map((m) => m.id).sort()).toEqual(own.members.map((m) => m.id).sort());
  expect(solution.members.map((m) => m.id).sort()).toEqual(starter(1).reference.members.map((m) => m.id).sort());
  expect((await analysisM5(page)).open, 'Force Analysis opens to drive the split').toBe(true);
  await page.selectOption('[data-testid="load-case"]', 'vehicle'); // AC-M13-18: the slider is shown on Vehicle at position
  for (const id of ['load-case', 'vehicle-position']) await expect(byTestId(page, id)).toBeVisible();
  await expect(byTestId(page, 'analysis-explainer')).toBeVisible();
  expect(solution.figures.cost).toContain(money(referenceCost(starter(1))));
});

test('AC-M9-17: each pane uses Force Analysis’s colours for its design; the load case and slider drive both panes in the same frame', async ({ page }) => {
  await fullGuide(page);
  const own = diagnosisFixture('long-wood-strut').designJson;
  await useDesign(page, own);
  await openCompare(page);

  // Vehicle at position: your vehicle where the slider puts it; the solution's front wheels at the same x.
  const set = (loadCase: string, s?: number) =>
    page.evaluate(
      ({ loadCase, s }) => {
        const sel = document.querySelector<HTMLSelectElement>('[data-testid="load-case"]')!;
        sel.value = loadCase;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
        if (s !== undefined) {
          const slider = document.querySelector<HTMLInputElement>('[data-testid="vehicle-position"]')!;
          slider.value = String(s);
          slider.dispatchEvent(new Event('input', { bubbles: true }));
          slider.dispatchEvent(new Event('change', { bubbles: true }));
        }
        return (window.__bridgeTest as unknown as { getCompare(): import('../../support/hook-m09').CompareInfo }).getCompare();
      },
      { loadCase, s },
    );
  let c = (await set('vehicle', 0.4))!;
  expect(c.loadCase, 'updated in the same frame').toBe('vehicle');
  const mine = () => c.panes.find((p) => p.side === 'mine')!;
  const sol = () => c.panes.find((p) => p.side === 'solution')!;
  expect(mine().vehicle).not.toBeNull();
  expect(sol().vehicle).not.toBeNull();
  expect(Math.abs(mine().vehicle!.frontX - sol().vehicle!.frontX), 'front wheels at the same x').toBeLessThanOrEqual(0.001);
  const a = await analysisM5(page);
  expect(mine().members.map((m) => [m.id, m.colour, m.dashed])).toEqual(a.members.map((m) => [m.id, m.colour, m.dashed]));
  const solutionColours = sol().members.map((m) => [m.id, m.colour, m.dashed]);

  c = (await set('self-weight'))!;
  expect([mine().vehicle, sol().vehicle], 'Self-weight: no vehicle').toEqual([null, null]);
  c = (await set('envelope'))!;
  expect(mine().critical, 'Worst case: each its own critical position').not.toBeNull();
  expect(sol().critical).not.toBeNull();
  expect(mine().vehicle).not.toBeNull();

  // The solution's colours are the ones Force Analysis gives the reference on its own.
  await set('vehicle', 0.4);
  await byTestId(page, 'compare-close').click();
  await useDesign(page, starter(1).reference);
  if (!(await analysisM5(page)).open) await byTestId(page, 'analysis-toggle').click();
  await set('vehicle', 0.4);
  const ref = await analysisM5(page);
  expect(ref).toMatchObject({ open: true, loadCase: 'vehicle' });
  // At the same front-wheel x, the reference sits at its own slider value; compare at the same slider only when the
  // decks match (they do here: both run from x 0 to 8).
  expect(ref.members.map((m) => [m.id, m.colour, m.dashed])).toEqual(solutionColours);
});

test('AC-M9-17: the figures: cost, members, highest utilisation, most tension and compression, each anchor’s reaction; an unstable design shows "Unstable — add bracing"', async ({ page }) => {
  await fullGuide(page);
  const own = diagnosisFixture('long-wood-strut').designJson;
  await useDesign(page, own);
  const ownCost = await page.evaluate(() => window.__bridgeTest!.getCost());
  const c = await openCompare(page);
  for (const pane of c.panes) {
    for (const key of ['cost', 'members', 'utilisation', 'tension', 'compression', 'reaction-A1', 'reaction-A2']) expect(Object.keys(pane.figures), `${pane.side}: ${key}`).toContain(key);
    const rows = byTestId(page, 'compare-view').locator(`[data-testid="compare-pane"][data-side="${pane.side}"] [data-testid="compare-row"]`);
    await expect(rows).toHaveCount(Object.keys(pane.figures).length);
    for (const [key, text] of Object.entries(pane.figures)) await expect(rows.and(page.locator(`[data-key="${key}"]`)), `${pane.side} ${key}`).toContainText(text);
  }
  const mine = c.panes.find((p) => p.side === 'mine')!;
  expect(mine.figures.cost).toContain(money(ownCost));
  expect(mine.figures.members).toContain(String(own.members.length));

  await byTestId(page, 'compare-close').click();
  await useDesign(page, diagnosisFixture('square-unbraced').designJson);
  const u = await openCompare(page);
  const unstable = u.panes.find((p) => p.side === 'mine')!;
  expect(unstable.stable).toBe(false);
  expect(unstable.freeJoints.length, 'free joints ringed').toBeGreaterThan(0);
  await expect(byTestId(page, 'compare-view').locator('[data-testid="compare-pane"][data-side="mine"]')).toContainText('Unstable — add bracing');
});

// Decision 11 (was open question 1): panning or zooming one pane moves both (linked cameras).
test('AC-M9-17: both panes start fitted at the same zoom; panning or zooming either moves both the same way', async ({ page }) => {
  await fullGuide(page);
  let c = await openCompare(page);
  const [m0, s0] = [c.panes[0].camera, c.panes[1].camera];
  expect(m0.zoom).toBeCloseTo(s0.zoom, 9);
  const rect = c.panes[0].rect;
  await page.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
  await page.mouse.wheel(0, -300);
  await nextFrame(page);
  c = (await compare(page))!;
  expect(c.panes[0].camera.zoom, 'zoomed').not.toBeCloseTo(m0.zoom, 6);
  expect(c.panes[1].camera.zoom, 'both the same way').toBeCloseTo(c.panes[0].camera.zoom, 9);

  const r2 = c.panes[1].rect;
  const before = c.panes.map((p) => p.camera.center);
  await page.mouse.move(r2.x + r2.width / 2, r2.y + r2.height / 2);
  await page.mouse.down({ button: 'middle' });
  await page.mouse.move(r2.x + r2.width / 2 - 60, r2.y + r2.height / 2 + 30, { steps: 6 });
  await page.mouse.up({ button: 'middle' });
  await page.keyboard.press('ArrowLeft');
  await nextFrame(page);
  c = (await compare(page))!;
  const moved = c.panes.map((p, i) => ({ dx: p.camera.center.x - before[i].x, dy: p.camera.center.y - before[i].y }));
  expect(Math.hypot(moved[1].dx, moved[1].dy), 'panned').toBeGreaterThan(0);
  expect(moved[0].dx).toBeCloseTo(moved[1].dx, 6);
  expect(moved[0].dy).toBeCloseTo(moved[1].dy, 6);
});

test('AC-M9-17: nothing in the compare view edits the design; Close restores the main canvas, Force Analysis and the camera', async ({ page }) => {
  await fullGuide(page);
  await useDesign(page, diagnosisFixture('long-wood-strut').designJson);
  const before = { design: await design(page), camera: await camera(page), analysis: (await analysisM5(page)).open, storage: await storage(page) };
  const c = await openCompare(page);
  for (const id of ['tool-build', 'tool-select', 'undo', 'redo', 'delete']) {
    const b = byTestId(page, id);
    if (await b.isVisible()) await expect(b, `${id} is disabled`).toBeDisabled();
  }
  const r = c.panes[0].rect;
  await page.mouse.click(r.x + r.width / 3, r.y + r.height / 2);
  await page.mouse.click(r.x + r.width / 2, r.y + r.height / 3);
  expect(await design(page), 'no edits').toEqual(before.design);
  await byTestId(page, 'compare-close').click();
  await expect(byTestId(page, 'compare-view')).toBeHidden();
  await expect(byTestId(page, 'scene-canvas')).toBeVisible();
  expect(await camera(page)).toEqual(before.camera);
  expect((await analysisM5(page)).open, 'Force Analysis as it was').toBe(before.analysis);
  expect(await storage(page)).toEqual(before.storage);
});

test('AC-M9-17: the compare view closes when you start a test, leave the level, or hide the full guide', async ({ page }) => {
  test.setTimeout(90_000);
  await fullGuide(page);
  await useDesign(page, starter(1).reference);
  await openCompare(page);
  await byTestId(page, 'hint-guide-full').click();
  await expect(byTestId(page, 'compare-view'), 'hiding the full guide').toBeHidden();
  expect(await compare(page)).toBeNull();

  await showGuide(page, 'full');
  if (!(await byTestId(page, 'why-compare').isVisible())) await byTestId(page, 'why-toggle').click();
  await byTestId(page, 'why-compare').click();
  await expect(byTestId(page, 'compare-view')).toBeVisible();
  await page.evaluate(() => (document.querySelector('[data-testid="test-start"]') as HTMLButtonElement | null)?.click());
  await expect(byTestId(page, 'compare-view'), 'starting a test').toBeHidden();
  await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
  await byTestId(page, 'result-back').click();

  await showGuide(page, 'full');
  if (!(await byTestId(page, 'why-compare').isVisible())) await byTestId(page, 'why-toggle').click();
  await byTestId(page, 'why-compare').click();
  await expect(byTestId(page, 'compare-view')).toBeVisible();
  await byTestId(page, 'levels-button').click();
  await expect(byTestId(page, 'compare-view'), 'leaving the level').toBeHidden();
  expect(await compare(page)).toBeNull();
});

test('AC-M9-17: with the explanation panel open, the split uses the width left of it', async ({ page }) => {
  test.setTimeout(90_000);
  await openApp(page, build.url());
  await startLevel(page, 1);
  await useDesign(page, { schemaVersion: 1, joints: [], members: [] });
  expect((await runTest(page)).passed).toBe(false);
  await openExplain(page);
  await byTestId(page, 'result-back').click(); // decision 15: back in Build the panel stays open
  await expect(panel(page)).toBeVisible();
  await revealTo(page, 4);
  await openCompare(page);
  const view = (await byTestId(page, 'compare-view').boundingBox())!;
  const side = (await panel(page).boundingBox())!;
  expect(overlap(view, side), 'the split doesn’t go under the panel').toBe(false);
  expect(view.x + view.width).toBeLessThanOrEqual(side.x + 0.5);
});
