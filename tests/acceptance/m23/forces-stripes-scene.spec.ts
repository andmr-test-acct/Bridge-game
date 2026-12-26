// Stripes mean near its limit (AC-M23-66), as they're drawn: the pixels of the test's scene, a cable, the compare view, and the two keys. Which pieces
// have them is forces-stripes-drawn.test.ts. Slice A: it needs nothing of the strip. Contract: support/forces.ts, slice A.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { analysis } from '../../support/game';
import { revealTo, showGuide } from '../../support/help';
import { drawnStructure, type DrawnMember } from '../../support/hook-m14';
import { useDesign } from '../../support/loop';
import { startAndHold } from '../m20/support/test-run';
import { contextOf, IPAD_VIEW, LAPTOP, press } from '../m20/support/toolbar';
import { triangles } from './support/fix';
import { failOn, levelOf, seenAll, wrong } from './support/fix-page';
import { whiteIn, whiteOn, type Marked } from './support/forces-page';
import { HUNG, HUNG_LEVEL } from './support/forces-words';
import { cameraOf, openLevelAs, wait } from './support/page';

const build = useTestBuild();
const STEEL = 'stronger-stuff';
const wood = triangles(levelOf(STEEL), 1, 'wood');
const RED = '#e53935';
const pieces = async (page: Page) => (await drawnStructure(page)).members;
/** Slanting white stripes that stay inside the piece: about a third to a half of it, several of them. */
const expectStripes = (m: Marked, where: string) => {
  expect([m.share > 0.2, m.share < 0.65], `${where}: ${JSON.stringify(m)}`).toEqual([true, true]);
  expect(m.turns, where).toBeGreaterThanOrEqual(6);
  expect(Math.abs(m.lean), `${where}: they slant`).toBeGreaterThanOrEqual(3);
  expect(m.outside, `${where}: inside its outline`).toBeLessThan(0.05);
};

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M23-66: at the moment it broke, the red pieces have white diagonal stripes and no other piece does; they stand still, and go with the piece when the view moves', async ({ page }) => {
    await failOn(page, build.url(), LAPTOP, STEEL, wood);
    const all = await pieces(page);
    // The top pieces: nothing is in front of them, and the road's own white line isn't one of theirs.
    const tops = all.filter((m) => m.material === 'wood' && Math.abs(m.from.y - m.to.y) < 3);
    const reds = tops.filter((m) => m.fill === RED);
    expect([tops.length, reds.length], 'fixture check').toEqual([6, 3]);
    const read = async () => Object.fromEntries(await Promise.all((await pieces(page)).filter((m) => tops.some((t) => t.id === m.id)).map(async (m) => [m.id, await whiteOn(page, m)] as const)));
    const before = await read();
    for (const m of tops)
      if (reds.includes(m)) expectStripes(before[m.id!], m.id!);
      else expect(before[m.id!].share, `${m.id}: plain`).toBeLessThan(0.05);
    await wait(page, 2_000);
    expect(await read(), 'two seconds on, the same').toEqual(before);
    const c = await cameraOf(page);
    await page.evaluate((v) => window.__bridgeTest!.setCamera(v), { center: { x: c.center.x - 40 / c.zoom, y: c.center.y - 25 / c.zoom }, zoom: c.zoom });
    const moved = await read();
    for (const m of reds) {
      expectStripes(moved[m.id!], `${m.id}, moved`);
      const [a, b] = [before[m.id!].line, moved[m.id!].line];
      const same = [...a].filter((x, i) => x === b[i]).length / a.length;
      expect(same, `${m.id}: the same stripes at the same places along it`).toBeGreaterThan(0.85);
    }
  });

  test('AC-M23-66: a cable near its limit has white dashes along it; the road beside it, carrying nothing, is plain', async ({ page }) => {
    await openLevelAs(page, build.url(), LAPTOP, 'first-crossing', seenAll('first-crossing'));
    await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), HUNG_LEVEL);
    await useDesign(page, HUNG);
    // Today's view: slice B opens on another, where a cable has the same dashes.
    await press(page, LAPTOP, 'analysis-toggle');
    if (await byTestId(page, 'forces-all').count()) await press(page, LAPTOP, 'forces-all');
    const over = (await analysis(page)).members.filter((m) => m.utilisation > 0.9).map((m) => m.id);
    expect(over, 'fixture check').toEqual(['M3', 'M4']);
    for (const m of (await pieces(page)).filter((x) => over.includes(x.id!))) {
      const w = await whiteOn(page, m, undefined, 40);
      expect([w.share > 0.2, w.share < 0.8], `${m.id}: ${JSON.stringify(w)}`).toEqual([true, true]);
      expect(w.turns, m.id!).toBeGreaterThanOrEqual(6);
      expect(Math.abs(w.lean), `${m.id}: along it, not slanting`).toBeLessThanOrEqual(1);
    }
  });

  test('AC-M23-66: in the compare view, your pieces near their limit, and no others', async ({ page }) => {
    test.setTimeout(90_000);
    await openLevelAs(page, build.url(), LAPTOP, STEEL, seenAll(STEEL));
    await useDesign(page, wrong(STEEL));
    await revealTo(page, 4);
    await showGuide(page, 'full');
    await byTestId(page, 'why-toggle').click();
    await byTestId(page, 'why-compare').click();
    await expect(byTestId(page, 'compare-view')).toBeVisible();
    const canvases = await page.locator('[data-testid="compare-view"] canvas').count();
    expect(canvases, 'fixture check').toBe(2);
    await page.locator('[data-testid="compare-view"] canvas').evaluateAll((all) => all.forEach((c, i) => c.setAttribute('data-pane', String(i))));
    type Pane = { members: { id: string; utilisation: number }[]; rect: { width: number; height: number }; camera: { center: { x: number; y: number }; zoom: number } };
    const panes = await page.evaluate(() => (window.__bridgeTest as unknown as { getCompare(): { panes: Pane[] } }).getCompare().panes);
    const design = wrong(STEEL) as unknown as { joints: { id: string; x: number; y: number }[]; members: { id: string; a: string; b: string; material: string }[] };
    const at = (id: string) => design.joints.find((j) => j.id === id);
    const { rect, camera, members } = panes[0];
    const px = (p: { x: number; y: number }) => ({ x: rect.width / 2 + (p.x - camera.center.x) * camera.zoom, y: rect.height / 2 - (p.y - camera.center.y) * camera.zoom });
    let [near, plain] = [0, 0];
    for (const m of design.members.filter((x) => x.material !== 'road')) {
      const [a, b] = [at(m.a), at(m.b)];
      if (!a || !b || a.y !== b.y) continue; // the top: nothing in front of it
      const w = await whiteOn(page, { from: px(a), to: px(b), width: 6 } as DrawnMember, '[data-pane="0"]', 14);
      if (members.find((x) => x.id === m.id)!.utilisation > 0.9) {
        near++;
        expect([w.share > 0.15, w.turns >= 2], `${m.id}: ${JSON.stringify(w)}`).toEqual([true, true]);
      } else {
        plain++;
        expect(w.share, `${m.id}: ${JSON.stringify(w)}`).toBeLessThan(0.05);
      }
    }
    expect([near > 0, plain > 0], 'fixture check: both').toEqual([true, true]);
  });
});

for (const view of [LAPTOP, IPAD_VIEW])
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M23-66: ${view.name}: the test's and the replay's keys have stripes on the red swatch only, and their words are as they were`, async ({ page }) => {
      await openLevelAs(page, build.url(), view, STEEL, seenAll(STEEL));
      await useDesign(page, wood);
      const check = async (bar: string) => {
        const key = page.locator(`[data-testid="${bar}"] .legend.stress`);
        await expect(key).toHaveText(/^\s*<60%\s+60–90%\s+>90%\s*$/);
        for (const [name, striped] of [['ok', false], ['warn', false], ['danger', true]] as const) {
          const w = await whiteIn(page, key.locator(`i.${name}`));
          if (striped) expect([w.share > 0.15, w.share < 0.8, w.turns >= 2], `${bar}, ${name}: ${JSON.stringify(w)}`).toEqual([true, true, true]);
          else expect(w, `${bar}, ${name}`).toEqual({ share: 0, turns: 0 });
        }
      };
      await startAndHold(page, view);
      await check('sim-bar');
      await press(page, view, 'sim-reset');
      if (view.touch) await page.waitForTimeout(450);
      await failOn(page, build.url(), view, STEEL, wood);
      await press(page, view, 'result-replay');
      await check('replay-bar');
    });
  });
