// Revised 2026-12-25 (M23, Help me fix it; the user agreed): nothing is in the right rail any more; the strip is in the bottom band.
import { openFreeBuild } from '../../support/free-build';
// M19a revision (slice 2), 2026-12-22: AC-M13-03: no Delete button, so no "Delete’s label" case; "Erase on" is added as a state (AC-M19-08).
// Revised 2026-12-16 for M16a (the user agreed; M16-pier-placement.md, "Changes to earlier criteria" and "Frozen copies"): this file plays River crossing and Heavy river as they were before M16 (useFrozenRivers, tests/support/m16-frozen-browser.ts).
// Revised 2026-12-08 for AC-M14-33: "More below" is its words plus a chevron-down icon (an svg after the words), not the glyph "▾": the text reads "More below".
// Revised 2026-12-07 (planning chat): the AC-M13-01 band test passes its size to failFixture, so the page isn't reset to 1024 × 700.
// M13 acceptance: every panel has a fixed place (AC-M13-01), the camera frames the free scene rectangle (AC-M13-02),
// the toolbar and the HUD don't move (AC-M13-03), and the hint panel fits its rail (AC-M13-05).
//
// Contract (docs/acceptance/M13-usability.md, Conventions "Layout", "Framing", UI test IDs, Test hook; decisions 5, 6,
// 8 and 9): src/ui/layout.ts's layoutRects(viewport, open) places the regions top-bar (level-title, the toolbar and the
// HUD), analysis-bar (Force Analysis's bar, under the top bar), left-rail (level-note and hint-panel; "left-rail-toggle"
// collapses it to a 44 px tab), right-rail (empty) and bottom-band (result-panel, replay-bar, fix-panel, fbd-panel, between
// the rails). Sizes, laptop / iPad: top bar at most 96 / 104 px; analysis bar at most 72 px; left rail 300 / 260 px;
// right rail 340 / 300 px; bottom band at most 200 / 180 px. getLayout() gives the regions, freeRect, sceneBox (the
// scene of interest on screen) and autoFrame. The result panel has no backdrop. "fit-view" frames the scene of
// interest in freeRect; when the free rectangle changes, the camera re-frames if autoFrame, else keeps its zoom and
// keeps the world point at the old rectangle's centre at the new one's. "cancel-placement" keeps its slot while hidden.
// Viewports: the laptop at 1280 × 800 and the iPad in landscape at 1024 × 768 (DPR 2).
import { expect, test, type Page } from '@playwright/test';
import { byTestId, clickAt, useTestBuild } from '../../support/game';
import { centre, contains, layout, overlaps, IPAD_LANDSCAPE_M13, LAPTOP, type Rect } from '../../support/hook-m13';
import { revealTo, showGuide } from '../../support/help';
import { failFixture, openFix } from '../../support/explain';
import { openReplay } from '../../support/replay';
import { runTest, useDesign } from '../../support/loop';
import { startLevelById } from '../../support/level-by-id';
import { expectFramed, expectFreeAtLeast, expectLayoutClean, openAt, region } from '../../support/m13-browser';
import { frozenBundledJson, useFrozenRivers } from '../../support/m16-frozen-browser';
import { fitView } from '../../support/grid'; // Revised 2026-12-24 (the View button; the user agreed)
import { cutOff } from '../m20/support/toolbar'; // Revised 2026-12-29 (S14)

const build = useTestBuild();
useFrozenRivers();
const VIEWPORTS = [
  ['laptop', LAPTOP, { topBar: 96, left: 300, band: 200 }],
  ['iPad', IPAD_LANDSCAPE_M13, { topBar: 104, left: 260, band: 180 }],
] as const;
const boxOf = async (page: Page, id: string) => (await byTestId(page, id).boundingBox())!;
const camera = (page: Page) => page.evaluate(() => window.__bridgeTest!.getCamera());
const toScreen = (page: Page, p: { x: number; y: number }) => page.evaluate((q) => window.__bridgeTest!.worldToScreen(q), p);

for (const [name, size, dims] of VIEWPORTS) {
  test.describe(`${name} (${size.width} × ${size.height})`, () => {
    // ---- AC-M13-01 ----

    test(`AC-M13-01: ${name}: the top bar holds the title on the left, the toolbar and the HUD on the right, at most ${dims.topBar} px high; Force Analysis has the bottom of the screen, not a bar under it`, async ({ page }) => {
      await openAt(page, build.url(), size, 'first-crossing');
      const l = await expectLayoutClean(page, 'Build');
      const top = region(l, 'top-bar');
      expect(top.rect).toMatchObject({ x: 0, y: 0, width: size.width });
      expect(top.rect.height).toBeLessThanOrEqual(dims.topBar);
      const title = await boxOf(page, 'level-title');
      const hud = (await page.locator('.hud').boundingBox())!;
      expect(title.x, 'the title on the left').toBeLessThan(hud.x);
      expect(hud.y + hud.height, 'M23 revision (AC-M23-77, 87): the HUD is in the first row').toBeLessThan((await boxOf(page, 'tool-build')).y + 1);

      await byTestId(page, 'analysis-toggle').click();
      const a = await expectLayoutClean(page, 'Force Analysis open');
      // M23 revision (AC-M23-64; the user agreed): a strip along the bottom in place of the 72 px bar, which the compare view keeps (below).
      expect(region(a, 'analysis-bar').open).toBe(false);
      const strip = await boxOf(page, 'forces-panel');
      expect(strip.y + strip.height, 'at the bottom').toBeGreaterThan(size.height - 13);
      expect(strip.width, 'across the full width').toBeGreaterThan(size.width - 40);
      expect(strip.height).toBeLessThanOrEqual(200.5);
    });

    test(`AC-M13-01: ${name}: the left rail is ${dims.left} px wide under the top bar, shown with a level note or a hint; Hide collapses it to a 44 px tab and opens it again`, async ({ page }) => {
      await openAt(page, build.url(), size, 'first-crossing');
      await revealTo(page, 1);
      let l = await expectLayoutClean(page, 'a hint revealed');
      const rail = region(l, 'left-rail');
      expect(rail.open).toBe(true);
      expect(rail.rect.x).toBe(0);
      expect(rail.rect.width).toBeCloseTo(dims.left, 0);
      expect(rail.rect.y).toBeGreaterThanOrEqual(region(l, 'top-bar').rect.height - 0.5);
      expect(rail.rect.y + rail.rect.height, 'down to the bottom of the screen').toBeCloseTo(size.height, 0);
      await expect(byTestId(page, 'left-rail')).toBeVisible();

      await byTestId(page, 'left-rail-toggle').click();
      await expect(byTestId(page, 'hint-panel')).toBeHidden();
      l = await layout(page);
      const tab = (await byTestId(page, 'left-rail-toggle').boundingBox())!;
      expect(Math.round(tab.width), 'a 44 px tab').toBe(44);
      expect(l.freeRect.x, 'the free rectangle widens').toBeLessThanOrEqual(44 + 0.5);
      await byTestId(page, 'left-rail-toggle').click();
      await expect(byTestId(page, 'hint-panel')).toBeVisible();
      expect(region(await layout(page), 'left-rail').rect.width).toBeCloseTo(dims.left, 0);
    });

    test(`AC-M13-01: ${name}: the right rail is shut; the bottom band holds the result panel, the replay bar, Help me fix it and the free body diagram, at most ${dims.band} px, beside the left rail`, async ({ page }) => {
      test.setTimeout(90_000);
      await page.setViewportSize(size);
      await failFixture(page, build.url(), 'long-wood-strut', size);
      let l = await expectLayoutClean(page, 'the result panel');
      const band = region(l, 'bottom-band');
      expect(band.open).toBe(true);
      expect(band.rect.height).toBeLessThanOrEqual(dims.band);
      expect(band.rect.y + band.rect.height).toBeCloseTo(size.height, 0);

      await openFix(page);
      await expect(byTestId(page, 'result-panel'), 'the strip takes its place').toBeHidden();
      l = await expectLayoutClean(page, 'Help me fix it');
      expect(region(l, 'right-rail').open, 'the right rail').toBe(false);
      const b2 = region(l, 'bottom-band').rect;
      expect(b2.height).toBeLessThanOrEqual(dims.band);
      expect(b2.x + b2.width, 'the band goes to the right edge').toBeCloseTo(size.width, 0);
      if (region(l, 'left-rail').open) expect(b2.x, 'and starts at the left rail').toBeGreaterThanOrEqual(region(l, 'left-rail').rect.x + region(l, 'left-rail').rect.width - 0.5);
      await byTestId(page, 'fix-close').click();

      await openReplay(page);
      await expect(byTestId(page, 'result-panel'), 'never open with the replay bar').toBeHidden();
      await expectLayoutClean(page, 'the replay');
    });

    test(`AC-M13-01: ${name}: in every combination of open panels no regions overlap and every panel is inside its region`, async ({ page }) => {
      test.setTimeout(150_000);
      await openAt(page, build.url(), size, 'first-crossing');
      await expectLayoutClean(page, 'Build, nothing revealed');
      await revealTo(page, 2);
      await expectLayoutClean(page, 'Build with hints');
      await byTestId(page, 'analysis-toggle').click();
      await expectLayoutClean(page, 'Force Analysis');
      await useDesign(page, frozenBundledJson('first-crossing').reference);
      await byTestId(page, 'tool-select').click();
      await clickAt(page, { x: 2, y: 0 }); // joint J1: its free body diagram
      await expect(byTestId(page, 'fbd-panel')).toBeVisible();
      await expectLayoutClean(page, 'Force Analysis with a free body diagram');
      await byTestId(page, 'analysis-toggle').click();
      await runTest(page);
      await expectLayoutClean(page, 'a pass, the result panel');
      await openReplay(page);
      await expectLayoutClean(page, 'the replay');
      await byTestId(page, 'replay-close').click();
      await byTestId(page, 'result-back').click();
      await useDesign(page, { schemaVersion: 1, joints: [], members: [] });
      await runTest(page);
      await openFix(page);
      await expectLayoutClean(page, 'a loss, Help me fix it');
      await byTestId(page, 'fix-close').click();
      await openReplay(page);
      await expectLayoutClean(page, 'the replay of a loss');
      await byTestId(page, 'replay-build').click();
      await byTestId(page, 'analysis-toggle').click();
      await expectLayoutClean(page, 'Build with Force Analysis');
    });

    test(`AC-M13-01: ${name}: the result panel doesn't dim the scene, and a tap on the scene is still Back to build`, async ({ page }) => {
      await openAt(page, build.url(), size, 'first-crossing');
      await useDesign(page, frozenBundledJson('first-crossing').reference);
      await runTest(page);
      const dims2 = await page.evaluate(() => {
        const panel = document.querySelector('[data-testid="result-panel"]')!;
        const out: string[] = [];
        for (let el: Element | null = panel.parentElement; el && el !== document.body; el = el.parentElement) {
          const cs = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          const covers = r.width >= innerWidth - 1 && r.height >= innerHeight - 1;
          if (covers && (!/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor) || cs.backdropFilter !== 'none' && cs.backdropFilter !== '')) out.push(`${el.className}: ${cs.backgroundColor} ${cs.backdropFilter}`);
        }
        return out;
      });
      expect(dims2, 'nothing covering the scene is tinted').toEqual([]);
      const l = await layout(page);
      await page.mouse.click(centre(l.freeRect).x, centre(l.freeRect).y);
      await expect(byTestId(page, 'result-panel')).toBeHidden();
    });

    test(`AC-M13-01: ${name}: the compare view fills the free scene rectangle, and no panel shows through it`, async ({ page }) => {
      await openAt(page, build.url(), size, 'first-crossing');
      await revealTo(page, 4);
      await showGuide(page, 'full');
      if (!(await byTestId(page, 'why-compare').isVisible())) await byTestId(page, 'why-toggle').click();
      await byTestId(page, 'why-compare').click();
      await expect(byTestId(page, 'compare-view')).toBeVisible();
      const l = await expectLayoutClean(page, 'the compare view');
      // M23 revision: Force Analysis's bar is under the top bar here, as it was.
      const bar = region(l, 'analysis-bar');
      expect(bar.open).toBe(true);
      expect(bar.rect.y, 'directly under the top bar').toBeCloseTo(region(l, 'top-bar').rect.y + region(l, 'top-bar').rect.height, 0);
      expect(bar.rect.width, 'across the full width').toBeCloseTo(size.width, 0);
      expect(bar.rect.height).toBeLessThanOrEqual(72);
      const view = await boxOf(page, 'compare-view');
      for (const k of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(view[k] - l.freeRect[k]), `compare-view ${k}`).toBeLessThanOrEqual(1);
    });

    // ---- AC-M13-02 ----

    test(`AC-M13-02: ${name}: a level opens framed in the free rectangle, and Fit view frames it again after panning and zooming`, async ({ page }) => {
      await openAt(page, build.url(), size, 'first-crossing');
      let l = await layout(page);
      expect(l.autoFrame, 'just framed').toBe(true);
      expectFramed(l, 'on opening');
      const f = l.freeRect;
      await page.mouse.move(f.x + f.width / 2, f.y + f.height / 2);
      await page.mouse.wheel(0, -400);
      await page.keyboard.press('ArrowLeft');
      l = await layout(page);
      expect(l.autoFrame, 'you moved the camera').toBe(false);
      await fitView(page);
      l = await layout(page);
      expect(l.autoFrame).toBe(true);
      expectFramed(l, 'after Fit view');
    });

    test(`AC-M13-02: ${name}: opening a panel re-frames while autoFrame; after you pan it keeps the zoom and the world point at the free rectangle's centre`, async ({ page }) => {
      await openAt(page, build.url(), size, 'first-crossing');
      await byTestId(page, 'analysis-toggle').click();
      let l = await layout(page);
      expect(l.autoFrame).toBe(true);
      expectFramed(l, 'Force Analysis opened, untouched camera');

      await byTestId(page, 'analysis-toggle').click();
      const f = (await layout(page)).freeRect;
      await page.mouse.move(f.x + f.width / 2, f.y + f.height / 2);
      await page.mouse.wheel(0, -200);
      const before = await layout(page);
      expect(before.autoFrame).toBe(false);
      const cam = await camera(page);
      const worldAtCentre = await page.evaluate((p) => window.__bridgeTest!.screenToWorld(p), centre(before.freeRect));
      await byTestId(page, 'analysis-toggle').click();
      l = await layout(page);
      expect(l.freeRect.height, 'fixture check: the free rectangle changed').not.toBeCloseTo(before.freeRect.height, 0);
      expect((await camera(page)).zoom, 'the zoom is kept').toBeCloseTo(cam.zoom, 9);
      const now = await toScreen(page, worldAtCentre);
      const c = centre(l.freeRect);
      expect(Math.hypot(now.x - c.x, now.y - c.y), 'the same world point at the new centre').toBeLessThanOrEqual(1);
    });

    test(`AC-M13-02: ${name}: the minimum free space, in Build with the left rail, and with Help me fix it`, async ({ page }) => {
      test.setTimeout(90_000);
      const [bw, bh, rw, rh] = name === 'laptop' ? [760, 520, 600, 400] : [560, 480, 400, 300];
      await openAt(page, build.url(), size, 'first-crossing');
      await revealTo(page, 2);
      expectFreeAtLeast(await layout(page), bw, bh, 'Build with the left rail');
      await useDesign(page, { schemaVersion: 1, joints: [], members: [] });
      await runTest(page);
      await openFix(page);
      expectFreeAtLeast(await layout(page), rw, rh, 'Help me fix it');
    });

    test(`AC-M13-02: ${name}: on The canyon and Last crossing the high anchors are inside the free rectangle after fitting`, async ({ page }) => {
      test.setTimeout(90_000);
      for (const id of ['the-canyon', 'last-crossing']) {
        await openAt(page, build.url(), size, id);
        const lv = await page.evaluate(() => window.__bridgeTest!.getLevel());
        const roadY = (frozenBundledJson(id) as unknown as { road: { start: { y: number } } }).road.start.y;
        const high = lv.anchors.filter((a) => a.y - roadY >= 4);
        expect(high.length, `fixture check: ${id} has high anchors`).toBeGreaterThanOrEqual(2);
        const l = await layout(page);
        for (const a of high) {
          const p = await toScreen(page, a);
          expect(contains(l.freeRect, { x: p.x, y: p.y, width: 0, height: 0 }), `${id}: ${a.id} at ${JSON.stringify(p)} in ${JSON.stringify(l.freeRect)}`).toBe(true);
          for (const r of l.regions.filter((q) => q.open)) expect(overlaps(r.rect, { x: p.x - 1, y: p.y - 1, width: 2, height: 2 }), `${id}: ${a.id} under ${r.id}`).toBe(false);
        }
      }
    });

    // ---- AC-M13-03 ----

    // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
    test(`AC-M13-03: ${name}: every toolbar control keeps its box in every state and on every level; Cancel keeps its slot; no row starts or ends with a separator`, async ({ page }) => {
      test.setTimeout(240_000);
      const boxes = () =>
        page.locator('.toolbar button, .toolbar select').evaluateAll((els) => // M20a revision: the budget's figures aren't controls
          Object.fromEntries(
            els
              .filter((e) => (e as HTMLElement).offsetParent !== null)
              .map((e) => {
                const r = e.getBoundingClientRect();
                return [e.getAttribute('data-testid'), { x: r.x, y: r.y, width: r.width, height: r.height }];
              }),
          ),
        );
      const expectSame = async (base: Record<string, Rect>, where: string) => {
        const now = (await boxes()) as Record<string, Rect>;
        for (const [id, b] of Object.entries(now)) {
          if (!base[id]) continue;
          for (const k of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(b[k] - base[id][k]), `${where}: ${id} ${k}`).toBeLessThanOrEqual(0.5);
        }
      };
      await openAt(page, build.url(), size, 'river-crossing');
      const idle = (await boxes()) as Record<string, Rect>;
      const levelBar = (await page.locator('.top-bar').boundingBox())!.height; // Revised 2026-12-29 (S14)
      expect(Object.keys(idle).length, 'fixture check: toolbar controls').toBeGreaterThan(8);
      const cancelSlot = await page.evaluate(() => {
        const c = document.querySelector('[data-testid="cancel-placement"]')!;
        const slot = c.parentElement!;
        const r = slot.getBoundingClientRect();
        return slot.classList.contains('toolbar') ? null : { width: r.width };
      });
      expect(cancelSlot?.width ?? 0, 'Cancel has a slot of its own that keeps its space while hidden').toBeGreaterThan(0);

      await clickAt(page, { x: 0, y: 0 });
      await expect(byTestId(page, 'cancel-placement')).toBeVisible();
      await expectSame(idle, 'placing');
      await page.keyboard.press('Escape');
      await useDesign(page, frozenBundledJson('river-crossing').reference);
      await expectSame(idle, 'with a design');
      await byTestId(page, 'analysis-toggle').click();
      await expectSame(idle, 'Force Analysis open');
      await byTestId(page, 'analysis-toggle').click();
      await byTestId(page, 'tool-select').click();
      await clickAt(page, { x: 1, y: 0 });
      await expectSame(idle, 'a member selected');
      await clickAt(page, { x: 2, y: 0 });
      await expectSame(idle, 'a joint selected');
      await clickAt(page, { x: 8.3, y: -3 });
      expect((await page.evaluate(() => window.__bridgeTest!.getEditor())).selection, 'fixture check: the pier selected').toEqual({ kind: 'pier', id: 'P1' }); // M19a revision
      await expectSame(idle, 'a pier selected');
      await byTestId(page, 'tool-erase').click(); // M19a revision
      await expect(byTestId(page, 'tool-erase')).toHaveAttribute('aria-pressed', 'true'); // M19a revision
      await expectSame(idle, 'Erase on'); // M19a revision
      await byTestId(page, 'tool-build').click(); // M19a revision
      await byTestId(page, 'test-start').click();
      await expect(byTestId(page, 'tool-build'), 'M20b revision: the toolbar isn’t shown during a test').toBeHidden();
      await expect(byTestId(page, 'result-panel')).toBeVisible({ timeout: 30_000 });
      await openReplay(page);
      await expect(byTestId(page, 'tool-build'), 'M20b revision: nor in the replay').toBeHidden();
      await byTestId(page, 'replay-build').click();
      await expectSame(idle, 'back in Build'); // M20b revision

      // Over budget: the reference with a costly extra member.
      const raw = frozenBundledJson('river-crossing') as unknown as { budget: number; reference: { members: { id: string; a: string; b: string; material: string }[] } };
      const heavy = structuredClone(raw.reference);
      for (const m of heavy.members) if (m.material === 'wood') m.material = 'steel';
      await useDesign(page, heavy);
      expect(await page.evaluate(() => window.__bridgeTest!.getCost()), 'fixture check: over budget').toBeGreaterThan(raw.budget);
      await expectSame(idle, 'over budget');

      for (const id of ['first-crossing', 'wider-gap', 'stronger-stuff', 'soft-ground', 'river-crossing', 'cable-stays', 'marsh', 'heavy-river', 'the-canyon', 'last-crossing']) {
        await byTestId(page, 'levels-button').click();
        await startLevelById(page, id);
        await expectSame(idle, id);
      }
      await byTestId(page, 'levels-button').click();
      await byTestId(page, 'level-select-back').click();
      await openFreeBuild(page);
      delete idle['analysis-toggle']; delete idle['help-button']; // M23 revision (AC-M23-77): with no Help or Hint, and the picker after it, it's elsewhere
      // Revised 2026-12-29 (S14): free build has Stone, so its material buttons and what follows them may differ; the top row and row 2 up to Erase
      // stay, and everything still fits at the same height.
      for (const id of Object.keys(idle)) if (/^(material-|lay-road$|mirror-toggle$|cancel-placement$)/.test(id)) delete idle[id];
      expect(Object.keys(idle), 'fixture check: still compared').toEqual(expect.arrayContaining(['levels-button', 'test-start', 'undo', 'tool-erase']));
      await expectSame(idle, 'the sandbox');
      expect((await page.locator('.top-bar').boundingBox())!.height, 'the sandbox: the same height').toBeCloseTo(levelBar, 0);
      expect(await cutOff(page), 'the sandbox').toEqual([]);

      // M20a revision: each separator has a control on both sides, in its own row.
      const between = await page.locator('.toolbar').evaluate((bar) => {
        const shown = (sel: string) => [...bar.querySelectorAll<HTMLElement>(sel)].filter((e) => e.offsetParent !== null).map((e) => e.getBoundingClientRect());
        const controls = shown('button, select');
        return shown('.sep').map((s) => {
          const mid = s.top + s.height / 2;
          const row = controls.filter((c) => c.top < mid && c.bottom > mid);
          return row.some((c) => c.right <= s.left + 0.5) && row.some((c) => c.left >= s.right - 0.5);
        });
      });
      expect(between, 'a row starts or ends with a separator').not.toContain(false);
    });

    test(`AC-M13-03: ${name}: the HUD is wide enough for each of its widest lines, and overlaps no control`, async ({ page }) => {
      await openAt(page, build.url(), size, 'first-crossing');
      const hud = (await page.locator('.hud').boundingBox())!;
      const top = region(await layout(page), 'top-bar').rect;
      expect(contains(top, hud)).toBe(true);
      const needed = await page.locator('.hud').evaluate((el) => {
        const probe = document.createElement('span');
        const cs = getComputedStyle(el);
        probe.style.font = cs.font;
        probe.style.letterSpacing = cs.letterSpacing;
        probe.style.whiteSpace = 'nowrap';
        probe.style.position = 'absolute';
        document.body.append(probe);
        // M20a revision: the figures and the words under them, each on a line (AC-M20-19).
        const w = ['$99,999 / $99,999', 'Over by $11,111 · 999 members' /* M23 revision (AC-M23-87) */].map((t) => {
          probe.textContent = t;
          return probe.getBoundingClientRect().width;
        });
        probe.remove();
        return Math.max(...w);
      });
      expect(hud.width, `the HUD (${hud.width} px) fits ${needed} px of text`).toBeGreaterThanOrEqual(needed);
      for (const b of await page.locator('.toolbar button').all()) {
        if (!(await b.isVisible())) continue;
        expect(overlaps((await b.boundingBox())!, hud), `${await b.getAttribute('data-testid')} under the HUD`).toBe(false);
      }
    });

    // ---- AC-M13-05 ----

    test(`AC-M13-05: ${name}: the hint panel sits below the level note, as tall as its text; each new hint scrolls fully into view, hint 4's buttons too`, async ({ page }) => {
      await openAt(page, build.url(), size, 'first-crossing');
      await revealTo(page, 1);
      const rail = (await byTestId(page, 'left-rail').boundingBox())!;
      const note = await byTestId(page, 'level-note').boundingBox();
      const panel = await boxOf(page, 'hint-panel');
      expect(panel.y, 'below the level note').toBeGreaterThanOrEqual((note ? note.y + note.height : rail.y) - 0.5);
      expect(panel.y + panel.height, 'inside the rail (M20b revision: as tall as its text, AC-M20-35)').toBeLessThanOrEqual(rail.y + rail.height + 0.5);
      for (let n = 2; n <= 4; n++) {
        await revealTo(page, n);
        const item = page.locator(`[data-testid="hint-item"][data-index="${n}"]`);
        await expect.poll(async () => contains(await boxOf(page, 'hint-panel'), (await item.boundingBox())!, 1), `hint ${n} fully in view`).toBe(true);
      }
      for (const id of ['solution-load', 'why-toggle', 'why-compare']) {
        const b = await byTestId(page, id).boundingBox();
        expect(b && contains(await boxOf(page, 'hint-panel'), b, 1), `${id} in view`).toBe(true);
      }
      await byTestId(page, 'why-toggle').click();
      await expect.poll(async () => contains(await boxOf(page, 'hint-panel'), (await byTestId(page, 'why-section').boundingBox())!, 1), 'Why this works scrolled into view').toBe(true);
    });

    test(`AC-M13-05: ${name}: "More below" shows when there's more below, and tapping it scrolls down one hint; no item is cut off without it`, async ({ page }) => {
      await openAt(page, build.url(), size, 'first-crossing');
      await revealTo(page, 4);
      await showGuide(page, 'full');
      await byTestId(page, 'why-toggle').click();
      const panel = byTestId(page, 'hint-panel');
      await panel.evaluate((el) => el.scrollTo({ top: 0 }));
      const more = await panel.evaluate((el) => el.scrollHeight > el.clientHeight + el.scrollTop + 1);
      expect(more, 'fixture check: with the Why section open there’s more than fits').toBe(true);
      await expect(byTestId(page, 'hint-more')).toBeVisible();
      await expect(byTestId(page, 'hint-more')).toHaveText('More below'); // Revised 2026-12-08 (AC-M14-33): the ▾ is an icon now
      await expect(byTestId(page, 'hint-more').locator('svg[data-icon="chevron-down"]')).toHaveCount(1);
      const pb = await boxOf(page, 'hint-panel');
      const hm = await boxOf(page, 'hint-more');
      expect(hm.y + hm.height, 'at the panel’s bottom edge').toBeCloseTo(pb.y + pb.height, 0);
      // Items cut at the bottom edge are behind hint-more.
      for (const item of await page.locator('[data-testid="hint-item"]').all()) {
        const b = (await item.boundingBox())!;
        if (b.y < pb.y + pb.height && b.y + b.height > pb.y + pb.height) expect(b.y + b.height > hm.y, 'cut only behind More below').toBe(true);
      }
      const top0 = await panel.evaluate((el) => el.scrollTop);
      await byTestId(page, 'hint-more').click();
      await expect.poll(() => panel.evaluate((el) => el.scrollTop), 'it scrolls down').toBeGreaterThan(top0);
    });
  });
}
