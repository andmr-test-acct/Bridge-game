// Revised 2026-12-18 for M18a2 (AC-M14-02, AC-M14-03): the level tiles are read from the main section (the second pack's tile is in another section), and the swatch loop covers the four main materials. Changed lines end with "M18a2 revision". Needs MAIN_MATERIAL_IDS and the level select's pack sections (M18a1).
// M14a acceptance, the browser wiring (AC-M14-02, 03, 04): the pixels of an outlined member, the default zoom read from the
// app on every level, the toolbar's swatches, and the hook following Test mode and Force Analysis.
//
// Contract (docs/acceptance/M14-visual-polish.md, M14a Conventions; tests/support/hook-m14.ts):
//   window.__bridgeTest.getDrawnStructure(): DrawnStructure, for the last frame drawn on the main canvas (positions in CSS px).
//   src/render/looks.ts exports memberWidthPx(material, zoom) (pure; the tests apply it to the zoom the app reports).
//   The toolbar's `material-<id>` buttons each hold a `.swatch` whose background is MATERIAL_LOOKS[id].fill and whose border
//   is 1 px solid #1e1b2e (question 6).
//   Force Analysis's colour modes (AC-M13-16: `analysis-mode-scaled`, `analysis-mode-capacity`) exist by the time M14 is built.
// The default zoom is read with getCamera() after the level opens (the framing of AC-M13-02, at the pinned font), never
// hard-coded. Everything here uses the fake clock (useTestBuild).
import { expect, test, type Page } from '@playwright/test';
import { MAIN_MATERIAL_IDS, type MaterialId } from '../../../../src/core/materials'; // M18a2 revision
import { memberWidthPx } from '../../../../src/render/looks';
import { SCENE_CANVAS } from '../../../support/hook';
import { fastForwardUntil } from '../../../support/clock';
import { analysis, byTestId, design, useTestBuild } from '../../../support/game';
import { seedProgress } from '../../../support/help';
import { drawnStructure, type DrawnMember } from '../../../support/hook-m14';
import { IPAD_LANDSCAPE_M13, LAPTOP, layout } from '../../../support/hook-m13';
import { bundledLevelJson, startLevelById } from '../../../support/level-by-id';
import { openApp, useDesign } from '../../../support/loop';
import { openAt } from '../../../support/m13-browser';

const build = useTestBuild();
const INK_RGB = [30, 27, 46];
const hexToRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const camera = (page: Page) => page.evaluate(() => window.__bridgeTest!.getCamera());
const sim = (page: Page) => page.evaluate(() => window.__bridgeTest!.getSim());

/** The distance from a point to a segment. */
function distToSegment(p: { x: number; y: number }, a: { x: number; y: number }, b: { x: number; y: number }): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

/** The RGB of one pixel of the scene canvas (CSS px = canvas px at DPR 1). */
const pixel = (page: Page, x: number, y: number) =>
  page.evaluate(
    ([sel, px, py]) => {
      const c = document.querySelector<HTMLCanvasElement>(sel as string)!;
      const d = c.getContext('2d')!.getImageData(Math.floor(px as number), Math.floor(py as number), 1, 1).data;
      return [d[0], d[1], d[2]];
    },
    [SCENE_CANVAS, x, y] as const,
  );
const within = (got: number[], want: number[], tol = 40) => got.every((v, i) => Math.abs(v - want[i]) <= tol);

// ---- AC-M14-02: pixels ----

test('AC-M14-02: on First crossing at the default zoom, a road member has an ink outline just outside its fill and the road fill inside it, and the hook reports what is drawn', async ({ page }) => {
  await page.setViewportSize(LAPTOP);
  await openApp(page, build.url());
  await startLevelById(page, 'first-crossing');
  const reference = bundledLevelJson('first-crossing').reference as { members: { id: string; material: string }[] };
  await useDesign(page, reference);
  const dpr = await page.evaluate(() => window.devicePixelRatio);
  expect(dpr, 'fixture check: device pixel ratio 1').toBe(1);
  await expect.poll(async () => (await drawnStructure(page)).members.length, { message: 'the reference is drawn' }).toBe(reference.members.length);

  const s = await drawnStructure(page);
  const d = await design(page);
  const zoom = (await camera(page)).zoom;
  // The hook reports the design's members, at the app's widths and joints' places.
  expect(s.members.map((m) => m.id).sort()).toEqual(d.members.map((m) => m.id).sort());
  for (const m of s.members) {
    expect(m.look).toBe('build');
    expect(Math.abs(m.width - memberWidthPx(m.material as MaterialId, zoom)), `${m.id} width at the app's zoom ${zoom}`).toBeLessThan(0.01);
    expect(m.outline).toEqual({ colour: '#1e1b2e', width: 2.5 });
  }
  const roads = s.members.filter((m) => m.material === 'road');
  expect(roads.length, 'fixture check: the reference has road members').toBeGreaterThan(0);

  // A road member whose underside is clear of every other member and of the joints.
  const clear = (m: DrawnMember) => {
    const mid = { x: (m.from.x + m.to.x) / 2, y: (m.from.y + m.to.y) / 2 };
    return s.members.every((q) => q === m || distToSegment(mid, q.from, q.to) > m.width / 2 + 8) && s.joints.every((j) => Math.hypot(j.at.x - mid.x, j.at.y - mid.y) > j.radius + m.width / 2 + 6);
  };
  const road = roads.find(clear);
  expect(road, 'fixture check: a road member with clear space around its middle').toBeDefined();
  const mid = { x: (road!.from.x + road!.to.x) / 2, y: (road!.from.y + road!.to.y) / 2 };
  const len = Math.hypot(road!.to.x - road!.from.x, road!.to.y - road!.from.y);
  let n = { x: -(road!.to.y - road!.from.y) / len, y: (road!.to.x - road!.from.x) / len };
  if (n.y < 0) n = { x: -n.x, y: -n.y }; // the underside
  const at = (out: number) => ({ x: mid.x + n.x * out, y: mid.y + n.y * out });
  const outline = at(road!.width / 2 + 1.25);
  const fill = at(road!.width / 2 - 2);
  expect(within(await pixel(page, outline.x, outline.y), INK_RGB), `the outline, ${road!.width / 2 + 1.25} px below the centre line`).toBe(true);
  expect(within(await pixel(page, fill.x, fill.y), hexToRgb('#3a3d4a')), `the fill, ${road!.width / 2 - 2} px below the centre line`).toBe(true);
});

// ---- AC-M14-02: widths at every level's default zoom, on both viewports ----

for (const [name, size] of [
  ['laptop', LAPTOP],
  ['iPad landscape', IPAD_LANDSCAPE_M13],
] as const) {
  test(`AC-M14-02: ${name}: at every level's default zoom, read from the app, road > steel > wood > cable strictly`, async ({ page }) => {
    await page.setViewportSize(size);
    await openApp(page, build.url());
    await byTestId(page, 'menu-play').click();
    const LEVEL_IDS = await page.locator('[data-testid="level-pack"][data-pack="main"] [data-testid="level-tile"]').evaluateAll((ts) => ts.map((t) => t.getAttribute('data-level-id') ?? '')); // M18a2 revision: the main section's tiles
    expect(LEVEL_IDS.length, 'ten levels').toBe(10);
    await seedProgress(page, build.url(), Object.fromEntries(LEVEL_IDS.map((id) => [id, { stars: 1, best: null, last: null }])));
    const seen: string[] = [];
    for (const id of LEVEL_IDS) {
      await page.reload();
      await startLevelById(page, id);
      await expect.poll(async () => (await layout(page)).autoFrame, { message: `${id}: framed` }).toBe(true);
      const zoom = (await camera(page)).zoom;
      expect(zoom, `${id}: a real zoom`).toBeGreaterThan(5);
      const w = (m: MaterialId) => memberWidthPx(m, zoom);
      expect([w('road') > w('steel'), w('steel') > w('wood'), w('wood') > w('cable')], `${name} ${id} at ${zoom.toFixed(1)} px/m: road ${w('road').toFixed(1)}, steel ${w('steel').toFixed(1)}, wood ${w('wood').toFixed(1)}, cable ${w('cable').toFixed(1)}`).toEqual([true, true, true]);
      seen.push(id);
    }
    expect(seen.length, 'every level was checked').toBe(LEVEL_IDS.length);
  });
}

// ---- AC-M14-03: the toolbar's swatches ----

test('AC-M14-03: each material button’s swatch has the new fill as its background and a 1 px #1e1b2e border', async ({ page }) => {
  await openAt(page, build.url(), LAPTOP, 'heavy-river'); // all four materials are allowed here
  const fills: Record<(typeof MAIN_MATERIAL_IDS)[number], string> = { road: '#3a3d4a', wood: '#e39a4a', steel: '#8fb0d8', cable: '#d0d6de' }; // M18a2 revision
  for (const id of MAIN_MATERIAL_IDS) { // M18a2 revision: Heavy river shows the four main materials; stone's swatch is tested in tests/acceptance/m18/stone-look.spec.ts
    const button = byTestId(page, `material-${id}`);
    await expect(button, `${id} button`).toBeVisible();
    const swatch = button.locator('.swatch');
    await expect(swatch, `${id}'s swatch`).toHaveCount(1);
    const style = await swatch.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { bg: cs.backgroundColor, width: cs.borderTopWidth, style: cs.borderTopStyle, colour: cs.borderTopColor };
    });
    const rgb = (c: string) => (c.match(/\d+/g) ?? []).slice(0, 3).map(Number);
    expect(rgb(style.bg), `${id} background ${style.bg}`).toEqual(hexToRgb(fills[id]));
    expect([style.width, style.style], `${id} border`).toEqual(['1px', 'solid']);
    expect(rgb(style.colour), `${id} border colour ${style.colour}`).toEqual(INK_RGB);
  }
});

// ---- AC-M14-04: Test mode and Force Analysis through the hook ----

test('AC-M14-04: on First crossing, a paused test draws every member in the "test" look in its stress colour, and Force Analysis draws them in the "fa" look in the analysis colours, in both colour modes', async ({ page }) => {
  await page.setViewportSize(LAPTOP);
  await openApp(page, build.url());
  await startLevelById(page, 'first-crossing');
  await useDesign(page, bundledLevelJson('first-crossing').reference);
  const count = (await design(page)).members.length;
  expect(count, 'fixture check: the reference is loaded').toBeGreaterThan(0);

  await byTestId(page, 'test-start').click();
  await fastForwardUntil(page, async () => ((await sim(page))?.time ?? 0) >= 1, 10_000, 250);
  await byTestId(page, 'sim-pause').click();
  const running = (await sim(page))!;
  expect(running.time, 'about a second into the run').toBeGreaterThanOrEqual(1);
  expect(running.paused).toBe(true);
  await expect
    .poll(async () => (await drawnStructure(page)).members.filter((m) => m.look === 'test').length, { message: 'the paused run is drawn in the test look' })
    .toBe(count);
  const t = await drawnStructure(page);
  for (const m of t.members) {
    const live = running.members.find((q) => q.id === m.id)!;
    expect(m.look).toBe('test');
    expect(m.fill.toLowerCase(), `${m.id} stress colour`).toBe(live.colour.toLowerCase());
    expect(live.band, `${m.id}: probed all green on this run`).toBe('ok');
    expect(m.outline).toEqual({ colour: '#1e1b2e', width: 2.5 });
    expect(m.dangerHalo).toBeNull();
  }

  await byTestId(page, 'sim-reset').click();
  await byTestId(page, 'analysis-toggle').click();
  const fillsIn = async (mode: 'scaled' | 'capacity') => {
    await byTestId(page, `analysis-mode-${mode}`).click();
    await expect(byTestId(page, `analysis-mode-${mode}`)).toHaveAttribute('aria-pressed', 'true');
    const a = await analysis(page);
    await expect
      .poll(
        async () => {
          const s = await drawnStructure(page);
          return s.members.length === a.members.length && s.members.every((m) => m.look === 'fa' && m.fill.toLowerCase() === a.members.find((q) => q.id === m.id)!.colour.toLowerCase());
        },
        { message: `${mode}: every member is drawn "fa" in its analysis colour` },
      )
      .toBe(true);
    return (await drawnStructure(page)).members.map((m) => `${m.id}:${m.fill.toLowerCase()}`).sort();
  };
  const scaled = await fillsIn('scaled');
  const capacity = await fillsIn('capacity');
  expect(scaled, 'fixture check: the two colour modes give different shades on this design (36% is pale against a fixed scale)').not.toEqual(capacity);
});
