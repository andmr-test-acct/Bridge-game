// M19b1 revision, 2026-12-22: Force Analysis opens on % of capacity, not Scaled (AC-M19-14, revising AC-M13-16).
// Revised 2026-12-16 for M16a (the user agreed; M16-pier-placement.md, "Changes to earlier criteria" and "Frozen copies"): this file plays River crossing and Heavy river as they were before M16 (useFrozenRivers, tests/support/m16-frozen-browser.ts).
// M13 acceptance: a fixed "% of capacity" colour mode (AC-M13-16), See it zooms in and its labels don't pile up
// (AC-M13-17), and the compare view is readable (AC-M13-18).
//
// Contract (docs/acceptance/M13-usability.md, Conventions "Analysis", UI test IDs, Test hook):
//   Force Analysis's bar gains "analysis-mode-scaled" (the default) and "analysis-mode-capacity", with aria-pressed;
//   getAnalysis().colourMode is 'scaled' or 'capacity'. Scaled is AC-M4-21 ("analysis-scale" reads "Darkest = N% of
//   capacity"); in capacity mode each member's colour is analysisColour(state, u, 1) and the scale reads "Darkest = 100%
//   of capacity (fixed scale)"; overloaded members look the same in both. The mode applies to the compare view, lasts
//   the session across levels, and isn't saved.
//   After See it the camera frames the focus and the free body diagram's joint: their box, at least 4 m wide, lies in
//   freeRect and fills at most half its width; autoFrame is false. No two force labels overlap, and none overlaps an ID
//   label (getDrawnLabels(): kind 'force' | 'member' | 'joint', each with `box`). Switching to the Select tool says
//   "The Select tool is on: tap a joint to see its forces."
//   The compare view: each pane frames its own design (a pane's camera maps world to its canvas as the main camera
//   does: x' = (x − cx)·zoom + w/2, y' = −(y − cy)·zoom + h/2); a "compare-row" with data-member highlights that
//   member in both panes (getCompare().panes[i].highlighted) while hovered or after a tap; the figures scroll rather
//   than being cut off; "vehicle-position" shows only on Vehicle at position, and on Worst case the bar reads "Worst
//   case: each bridge at its own worst position"; the materials line gains "The solution buys the pier; you haven't."
//   or "You've bought the pier; the solution doesn't." before the cost sentence.
import { expect, test, type Page } from '@playwright/test';
import { analysisColour } from '../../../src/render/analysis-colours';
import { byTestId, openLevel, useTestBuild } from '../../support/game';
import { contains, layout, overlaps, analysisM13, labelsM13, type Rect } from '../../support/hook-m13';
import { compareM9b } from '../../support/hook-m09-amend';
import { focus } from '../../support/hook-m09';
import { diagnosisFixture, type FixtureName } from '../../support/diagnosis';
import { failFixture, openForces } from '../../support/explain';
import { revealTo, showGuide, storage } from '../../support/help';
import { startLevelById } from '../../support/level-by-id';
import { openApp, useDesign } from '../../support/loop';
import { frozenBundledJson, useFrozenRivers } from '../../support/m16-frozen-browser';

const build = useTestBuild();
useFrozenRivers();
type State = 'tension' | 'compression' | 'slack';

async function openCompare(page: Page) {
  if (!(await byTestId(page, 'why-compare').isVisible())) await byTestId(page, 'why-toggle').click();
  await byTestId(page, 'why-compare').click();
  await expect(byTestId(page, 'compare-view')).toBeVisible();
  return (await compareM9b(page))!;
}

// ---- AC-M13-16 ----

test('AC-M13-16: Scaled shades to the most-loaded member; % of capacity shades each member against 100% and says so; overloaded members look the same in both', async ({ page }) => {
  await failFixture(page, build.url(), 'long-wood-strut');
  await byTestId(page, 'result-back').click();
  await byTestId(page, 'analysis-toggle').click();
  await page.selectOption('[data-testid="load-case"]', 'envelope');
  await byTestId(page, 'analysis-mode-scaled').click(); // M19b1 revision: no longer the default
  await expect(byTestId(page, 'analysis-mode-scaled')).toHaveAttribute('aria-pressed', 'true');
  await expect(byTestId(page, 'analysis-mode-capacity')).toHaveAttribute('aria-pressed', 'false');
  const scaled = await analysisM13(page);
  expect(scaled.colourMode).toBe('scaled');
  await expect(byTestId(page, 'analysis-scale')).toHaveText(/^Darkest = \d+% of the limit$/); // M33 revision (AC-M33-03)
  const max = Math.max(...scaled.members.filter((m) => m.state !== 'slack').map((m) => m.utilisation));
  expect(scaled.members.some((m) => m.utilisation > 1), 'fixture check: an overloaded member in the worst case').toBe(true);

  await byTestId(page, 'analysis-mode-capacity').click();
  await expect(byTestId(page, 'analysis-mode-capacity')).toHaveAttribute('aria-pressed', 'true');
  await expect(byTestId(page, 'analysis-mode-scaled')).toHaveAttribute('aria-pressed', 'false');
  const cap = await analysisM13(page);
  expect(cap.colourMode).toBe('capacity');
  await expect(byTestId(page, 'analysis-scale')).toHaveText('Darkest = 100% of the limit'); // M33 revision (AC-M33-03)
  for (const m of cap.members) {
    expect(m.colour, `${m.id} at ${Math.round(m.utilisation * 100)}%`).toBe(analysisColour(m.state as State, m.utilisation, 1));
    const was = scaled.members.find((q) => q.id === m.id)!;
    if (m.utilisation > 1) expect(m.colour, `${m.id}: overloaded, drawn as before`).toBe(was.colour);
  }
  expect(max, 'fixture check: the scaled mode scales to the most-loaded member').toBeGreaterThan(0);
});

test('AC-M13-16: a calm bridge looks pale in % of capacity: First crossing’s reference, below 100%, isn’t shaded to the darkest', async ({ page }) => {
  await openApp(page, build.url());
  await startLevelById(page, 'first-crossing');
  await useDesign(page, frozenBundledJson('first-crossing').reference);
  await byTestId(page, 'analysis-toggle').click();
  await page.selectOption('[data-testid="load-case"]', 'envelope');
  const s = await analysisM13(page);
  const top = s.members.reduce((a, b) => (b.utilisation > a.utilisation ? b : a));
  expect(top.utilisation, 'fixture check: below 100%').toBeLessThan(1);
  await byTestId(page, 'analysis-mode-capacity').click();
  const c = (await analysisM13(page)).members.find((m) => m.id === top.id)!;
  expect(c.colour, 'the most-loaded member isn’t the darkest shade').toBe(analysisColour(top.state as State, top.utilisation, 1));
  expect(c.colour).not.toBe(analysisColour(top.state as State, 1, 1));
});

test('AC-M13-16: the mode applies to the compare view and lasts the session across levels, but isn’t saved', async ({ page }) => {
  // Revised 2026-12-08 (the helper's reload wiped the in-memory mode): Soft ground is unlocked first, because opening a
  // locked level reloads the page. No reload falls between setting the mode and checking it.
  await openApp(page, build.url());
  await startLevelById(page, 'soft-ground');
  await byTestId(page, 'levels-button').click();
  await startLevelById(page, 'first-crossing');
  const before = await storage(page);
  await byTestId(page, 'analysis-toggle').click();
  await byTestId(page, 'analysis-mode-capacity').click();
  await byTestId(page, 'analysis-toggle').click();
  await revealTo(page, 4);
  await showGuide(page, 'full');
  const c = await openCompare(page);
  for (const p of c.panes) for (const m of p.members) expect(m.colour, `${p.side} ${m.id}`).toBe(analysisColour(m.state as State, m.utilisation, 1));
  await byTestId(page, 'compare-close').click();
  await byTestId(page, 'analysis-toggle').click(); // M19b1 revision: choose Scaled, the mode that isn't the default
  await byTestId(page, 'analysis-mode-scaled').click(); // M19b1 revision
  await byTestId(page, 'analysis-toggle').click(); // M19b1 revision
  await byTestId(page, 'levels-button').click();
  await startLevelById(page, 'soft-ground');
  expect((await analysisM13(page)).colourMode, 'kept across levels').toBe('scaled'); // M19b1 revision
  const saved = await storage(page);
  for (const k of Object.keys(saved)) expect(['bridge-game.progress', ...Object.keys(before)], `nothing new saved: ${k}`).toContain(k);
  expect(JSON.stringify(saved), 'the colour mode isn’t saved').not.toMatch(/colourMode|"scaled"/); // M19b1 revision
  await page.reload();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await startLevelById(page, 'first-crossing');
  expect((await analysisM13(page)).colourMode, 'not saved: % of capacity after a reload').toBe('capacity'); // M19b1 revision
});

// ---- AC-M13-17 ----

async function seeIt(page: Page, name: FixtureName) {
  const { fx } = await failFixture(page, build.url(), name);
  await openForces(page); // M23 revision: was Explain, then See it
  await expect(byTestId(page, 'result-panel')).toBeHidden();
  return fx;
}

test('AC-M13-17: after Open Force Analysis the camera frames the focus and the free body diagram’s joint, at least 4 m wide, filling at most half the free width; autoFrame is off', async ({ page }) => {
  const fx = await seeIt(page, 'long-wood-strut');
  const f = (await focus(page))!;
  const a = await analysisM13(page);
  const pos = new Map([...fx.level.anchors, ...fx.design.joints].map((p) => [p.id, { x: p.x, y: p.y }]));
  const m = fx.design.members.find((q) => q.id === f.ids[0])!;
  const pts = [pos.get(m.a)!, pos.get(m.b)!, pos.get(a.fbd!.joint)!];
  let [x0, x1] = [Math.min(...pts.map((p) => p.x)), Math.max(...pts.map((p) => p.x))];
  if (x1 - x0 < 4) [x0, x1] = [(x0 + x1) / 2 - 2, (x0 + x1) / 2 + 2];
  const [y0, y1] = [Math.min(...pts.map((p) => p.y)), Math.max(...pts.map((p) => p.y))];
  const [s0, s1] = await page.evaluate((q) => q.map((p) => window.__bridgeTest!.worldToScreen(p)), [
    { x: x0, y: y1 },
    { x: x1, y: y0 },
  ]);
  const box: Rect = { x: Math.min(s0.x, s1.x), y: Math.min(s0.y, s1.y), width: Math.abs(s1.x - s0.x), height: Math.abs(s1.y - s0.y) };
  const l = await layout(page);
  expect(contains(l.freeRect, box, 1), `${JSON.stringify(box)} in ${JSON.stringify(l.freeRect)}`).toBe(true);
  expect(box.width, 'at most half the free width').toBeLessThanOrEqual(l.freeRect.width / 2 + 1);
  expect(box.width, 'zoomed in: more than a quarter of it').toBeGreaterThan(l.freeRect.width / 4);
  expect(l.autoFrame).toBe(false);
  await expect(byTestId(page, 'message')).toHaveText('The Select tool is on: tap a joint to see its forces.');
});

for (const name of ['long-wood-strut', 'soil-heavy', 'shallow-truss'] as const) {
  test(`AC-M13-17: ${name} (${diagnosisFixture(name).base}): no two force labels overlap, and none overlaps an ID label`, async ({ page }) => {
    await seeIt(page, name);
    const labels = await labelsM13(page);
    const force = labels.filter((x) => x.kind === 'force');
    expect(force.length, 'fixture check: the free body diagram’s force labels').toBeGreaterThan(1);
    for (let i = 0; i < force.length; i++) {
      for (let j = i + 1; j < force.length; j++) expect(overlaps(force[i].box, force[j].box), `${force[i].id} and ${force[j].id}`).toBe(false);
      for (const idl of labels.filter((x) => x.kind !== 'force')) expect(overlaps(force[i].box, idl.box), `${force[i].id} over ${idl.kind} ${idl.id}`).toBe(false);
    }
  });
}

// ---- AC-M13-18 ----

const project = (cam: { center: { x: number; y: number }; zoom: number }, r: Rect, p: { x: number; y: number }) => ({ x: r.x + (p.x - cam.center.x) * cam.zoom + r.width / 2, y: r.y - (p.y - cam.center.y) * cam.zoom + r.height / 2 });

test('AC-M13-18: each pane frames its own design; hovering or tapping a row that names a member highlights it in both panes; the figures scroll', async ({ page }) => {
  await openApp(page, build.url());
  await startLevelById(page, 'first-crossing');
  const ref = frozenBundledJson('first-crossing').reference as { joints: { id: string; x: number; y: number }[] };
  await useDesign(page, ref);
  await revealTo(page, 4);
  await showGuide(page, 'full');
  const c = await openCompare(page);
  for (const p of c.panes) {
    for (const j of ref.joints) {
      const s = project(p.camera, p.rect, j);
      expect(contains(p.rect, { x: s.x, y: s.y, width: 0, height: 0 }), `${p.side}: ${j.id} framed`).toBe(true);
    }
  }
  const row = byTestId(page, 'compare-view').locator('[data-testid="compare-row"][data-member]').first();
  const id = (await row.getAttribute('data-member'))!;
  await row.hover();
  let now = (await compareM9b(page))!;
  for (const p of now.panes) expect(p.highlighted, `${p.side}: ${id} highlighted while hovered`).toContain(id);
  await page.mouse.move(2, 2);
  await row.click();
  now = (await compareM9b(page))!;
  for (const p of now.panes) expect(p.highlighted, `${p.side}: ${id} highlighted after a tap`).toContain(id);

  for (const side of ['mine', 'solution']) {
    const pane = byTestId(page, 'compare-view').locator(`[data-testid="compare-pane"][data-side="${side}"]`);
    const pb = (await pane.boundingBox())!;
    const container = pane.locator('[data-testid="compare-row"]').first().locator('xpath=..');
    const scrolls = await container.evaluate((el) => ['auto', 'scroll'].includes(getComputedStyle(el).overflowY));
    for (const r of await pane.locator('[data-testid="compare-row"]').all()) {
      const b = (await r.boundingBox())!;
      if (!contains(pb, b, 1)) expect(scrolls, `${side}: a row that doesn't fit is in a scrolling list`).toBe(true);
    }
  }
});

test('AC-M13-18: the vehicle slider shows only on Vehicle at position; on Worst case the bar says each bridge is at its own worst position', async ({ page }) => {
  await openApp(page, build.url());
  await startLevelById(page, 'first-crossing');
  await revealTo(page, 4);
  await showGuide(page, 'full');
  await openCompare(page);
  await page.selectOption('[data-testid="load-case"]', 'vehicle');
  await expect(byTestId(page, 'vehicle-position')).toBeVisible();
  await page.selectOption('[data-testid="load-case"]', 'envelope');
  await expect(byTestId(page, 'vehicle-position')).toBeHidden();
  await expect(byTestId(page, 'analysis-bar')).toContainText('Whole crossing: each bridge at its own hardest moment'); // M33 revision (AC-M33-03)
  await page.selectOption('[data-testid="load-case"]', 'self-weight');
  await expect(byTestId(page, 'vehicle-position')).toBeHidden();
});

test('AC-M13-18: the materials line says when the designs differ in piers, before the cost sentence', async ({ page }) => {
  test.setTimeout(90_000);
  const river = frozenBundledJson('river-crossing') as Record<string, unknown> & { reference: { joints: { id: string; x: number; y: number }[]; members: { id: string; a: string; b: string; material: string }[]; piers?: string[] } };
  // River crossing's reference without its pier: the members on the pier's top meet at a joint there, and the two
  // trusses' top chords are joined.
  const noPier = structuredClone(river.reference);
  noPier.joints.push({ id: 'WP1', x: 8, y: 0 });
  for (const m of noPier.members) for (const end of ['a', 'b'] as const) if (m[end] === 'P1') m[end] = 'WP1';
  noPier.members.push({ id: 'M31', a: 'T4', b: 'T5', material: 'wood' });
  delete noPier.piers;

  await openApp(page, build.url());
  await startLevelById(page, 'river-crossing');
  await useDesign(page, noPier);
  await revealTo(page, 4);
  await showGuide(page, 'full');
  await openCompare(page);
  await expect(byTestId(page, 'compare-material-diff')).toContainText("The solution buys the pier; you haven't. Your design costs");

  // A custom River crossing whose solution has no pier, against a design that buys it.
  await openLevel(page, build.url(), { ...river, id: 'm13-no-pier-solution', name: 'No-pier solution', reference: noPier });
  await useDesign(page, river.reference);
  await revealTo(page, 4);
  await showGuide(page, 'full');
  await openCompare(page);
  await expect(byTestId(page, 'compare-material-diff')).toContainText("You've bought the pier; the solution doesn't. Your design costs");
});
