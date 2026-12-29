// M18c acceptance: the three new levels by touch, and the pack around them (AC-M18-31). iPad landscape (1024 x 768, touch), the shipped
// second pack, fake clock. Each level is opened from a save with all main levels and the world levels before it passed.
//
// Contract (docs/acceptance/M18-real-bridges.md, AC-M18-31, as revised 2026-12-23):
//   The whole span and build area open in view; only the level's own materials, in one row; Lay road offered (M27); hint 4's Load into editor
//   gives the reference; the vehicle crosses and the panel says "Passed!", with the level's card beside it. On the Tied arch the banks are
//   soil and all four "80 kN" labels show in full. The Railway truss leads on to the Steel arch; the last level leads to the Bridge book.
//   All the cards fit without scrolling; a locked one shows its number and no name.
// The count and the last level come from the pack's own list (tests/support/world-ids.ts), so M18d changes nothing here.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, level, useTestBuild } from '../../support/game';
import { loadSolution, nextFrame } from '../../support/help';
import { openApp, runTest, screen, useDesign } from '../../support/loop';
import { IPAD, IPAD_LANDSCAPE } from '../../support/touch';
import { worldFiles, worldLevelIds } from '../../support/world-ids';
import { draftOf, FIRST_SIX, NEW_IDS, useWorldStarsOn, wordingC, type NewId } from './support/m18c';

const build = useTestBuild();
const world = (page: Page) => page.locator('[data-testid="level-pack"][data-pack="world"]');
const tileOf = (page: Page, id: string) => world(page).locator(`[data-testid="level-tile"][data-level-id="${id}"]`);
const before = (id: string): string[] => FIRST_SIX.slice(0, (FIRST_SIX as readonly string[]).indexOf(id));

const LEVELS: Record<NewId, { name: string; number: number; materials: string[]; grid: number; steelOrWood: number }> = {
  'covered-truss': { name: 'Covered truss', number: 2, materials: ['material-road', 'material-wood'], grid: 0.5, steelOrWood: 98 },
  'tied-arch': { name: 'Tied arch', number: 4, materials: ['material-road', 'material-steel', 'material-wood'], grid: 0.25, steelOrWood: 27 },
  'steel-arch': { name: 'Steel arch', number: 6, materials: ['material-road', 'material-steel'], grid: 0.25, steelOrWood: 56 },
};

async function openSelect(page: Page, passed: readonly string[], touch: boolean) {
  await useWorldStarsOn(page, passed);
  await openApp(page, build.url());
  await (touch ? byTestId(page, 'menu-play').tap() : byTestId(page, 'menu-play').click());
  await expect(byTestId(page, 'level-select')).toBeVisible();
}
async function openLevel(page: Page, id: string, passed: readonly string[]) {
  await page.setViewportSize(IPAD_LANDSCAPE);
  await openSelect(page, passed, true);
  const tile = tileOf(page, id);
  await expect(tile, `the second pack has a "${id}" card`).toHaveCount(1);
  await expect(tile).toHaveAttribute('data-locked', 'false');
  await tile.tap();
  await expect.poll(() => screen(page)).toBe('build');
}

test.describe('by touch', () => {
  test.use(IPAD);

  for (const id of NEW_IDS) {
    const want = LEVELS[id];
    test(`AC-M18-31: ${want.name}: it opens with its whole span and build area in view, its own materials in one row, and Lay road offered`, async ({ page }) => {
      await openLevel(page, id, before(id));
      await expect(byTestId(page, 'level-title')).toContainText(want.name);
      const buttons = page.locator('[data-testid^="material-"]:visible');
      expect((await buttons.evaluateAll((bs) => bs.map((b) => b.getAttribute('data-testid')))).sort()).toEqual([...want.materials].sort());
      const boxes = await buttons.evaluateAll((bs) => bs.map((b) => { const r = b.getBoundingClientRect(); return { w: r.width, h: r.height, top: r.top }; }));
      for (const b of boxes) expect(Math.min(b.w, b.h)).toBeGreaterThanOrEqual(44);
      expect(Math.max(...boxes.map((b) => b.top)) - Math.min(...boxes.map((b) => b.top)), 'one row').toBeLessThanOrEqual(2);
      // Revised 2026-12-29 (M27: Lay road is offered on the real-bridge levels; the user agreed)
      await expect(byTestId(page, 'lay-road')).toBeEnabled();
      await expect(byTestId(page, 'grid-size')).toHaveText(`View grid ${want.grid} m`);
      await expect(byTestId(page, 'grid-note').filter({ visible: true }), 'the short grid message: only on the 0.25 m grid').toHaveCount(want.grid === 0.25 ? 1 : 0);
      await nextFrame(page);
      const { buildArea: a } = await level(page);
      const road = draftOf(id).road as { start: { x: number; y: number }; end: { x: number; y: number } };
      expect([a.minX, a.minY, a.maxX, a.maxY], 'fixture check').toEqual(Object.values(draftOf(id).buildArea as object));
      const canvas = (await byTestId(page, 'scene-canvas').boundingBox())!;
      for (const corner of [{ x: a.minX, y: a.maxY }, { x: a.maxX, y: a.minY }, road.start, road.end]) {
        const p = await page.evaluate((q) => window.__bridgeTest!.worldToScreen(q), corner);
        const what = `${JSON.stringify(corner)} on screen`;
        expect(p.x, what).toBeGreaterThanOrEqual(0);
        expect(p.x, what).toBeLessThanOrEqual(canvas.width);
        expect(p.y, what).toBeGreaterThanOrEqual(0);
        expect(p.y, what).toBeLessThanOrEqual(canvas.height);
      }
    });

    test(`AC-M18-31: ${want.name}: hint 4's Load into editor gives the reference; it crosses, "Passed!", and the real bridge's card opens`, async ({ page }) => {
      test.setTimeout(120_000); // one whole crossing: a few seconds here, about eight times that on GitHub's machines
      await openLevel(page, id, before(id));
      await loadSolution(page, 'tap');
      const d = await design(page);
      expect(d.members.length).toBe(draftOf(id).reference.members.length);
      expect(d.members.filter((m) => m.material !== 'road').length).toBe(want.steelOrWood);
      const r = await runTest(page);
      expect(r.passed).toBe(true);
      await expect(byTestId(page, 'result-status')).toHaveText('Passed!');
      await expect(byTestId(page, 'bridge-card-name'), 'a first pass opens its card').toHaveText(wordingC()[id].card.name);
      await expect(byTestId(page, 'bridge-card-about')).toHaveText(wordingC()[id].card.about);
      await expect(byTestId(page, 'bridge-card-drawing')).toBeVisible();
    });
  }

  test('AC-M18-31: the Tied arch: the banks are soil, and the low "80 kN" labels show as much as the high ones, clear of the water', async ({ page }) => {
    await openLevel(page, 'tied-arch', before('tied-arch'));
    await nextFrame(page);
    const seen = await page.evaluate(() => {
      const hook = window.__bridgeTest! as unknown as {
        getScenery(): { banks: { ground: string; soilAnchors: string[] }[] };
        getDrawnStructure(): { anchors: { id: string; at: { x: number; y: number }; ground: string; tag: string | null }[] };
      };
      const c = document.querySelector<HTMLCanvasElement>('[data-testid="scene-canvas"]')!;
      const k = c.width / c.clientWidth;
      const ctx = c.getContext('2d')!;
      const anchors = hook.getDrawnStructure().anchors.map((a) => {
        // The pixels in the label's pale fill, in a box 60 px wide and 60 px down from the support.
        const px = ctx.getImageData(Math.round((a.at.x - 30) * k), Math.round(a.at.y * k), Math.round(60 * k), Math.round(60 * k)).data;
        let pale = 0;
        for (let i = 0; i < px.length; i += 4) if (Math.hypot(px[i] - 0xff, px[i + 1] - 0xf4, px[i + 2] - 0xe0) < 14) pale++;
        return { id: a.id, ground: a.ground, tag: a.tag, pale: pale / (k * k) };
      });
      return { banks: hook.getScenery().banks.map((b) => [b.ground, b.soilAnchors]), anchors };
    });
    expect(seen.banks).toEqual([['soil', ['A1', 'A3']], ['soil', ['A2', 'A4']]]);
    expect(seen.anchors.map((a) => [a.id, a.ground, a.tag])).toEqual(['A1', 'A2', 'A3', 'A4'].map((a) => [a, 'soil', '80 kN']));
    const pale = Object.fromEntries(seen.anchors.map((a) => [a.id, a.pale]));
    expect(pale.A1, 'fixture check: the high label’s fill was found (square px)').toBeGreaterThan(150);
    for (const low of ['A3', 'A4']) expect(pale[low] / pale.A1, `${low}'s label shows as much as A1's (${pale[low]} and ${pale.A1} square px)`).toBeGreaterThan(0.95);
  });

  test('AC-M18-31: the Railway truss leads on to the Steel arch; the pack’s last level leads to the Bridge book, one page per level', async ({ page }) => {
    test.setTimeout(240_000); // two whole crossings, one of them the train's
    const files = worldFiles();
    expect(files.map((l) => l.id).slice(0, 6)).toEqual([...FIRST_SIX]);
    await openLevel(page, 'railway-truss', worldLevelIds());
    await useDesign(page, files.find((l) => l.id === 'railway-truss')!.json.reference);
    expect((await runTest(page)).passed).toBe(true);
    await expect(byTestId(page, 'result-bridge-book')).toBeHidden();
    await expect(byTestId(page, 'result-next')).toHaveText('Next level: Steel arch');
    await byTestId(page, 'result-next').tap();
    await expect(byTestId(page, 'level-title')).toContainText('Steel arch');
    const last = files.at(-1)!;
    if (last.id !== 'steel-arch') {
      await byTestId(page, 'levels-button').tap();
      await tileOf(page, last.id).tap();
      await expect(byTestId(page, 'level-title')).toContainText(last.name);
    }
    await useDesign(page, last.json.reference);
    expect((await runTest(page)).passed).toBe(true);
    await expect(byTestId(page, 'result-next')).toBeHidden();
    await byTestId(page, 'result-bridge-book').tap();
    await expect(byTestId(page, 'bridge-book')).toBeVisible();
    await expect(byTestId(page, 'bridge-book-entry')).toHaveCount(files.length);
  });
});

test('AC-M18-31: the level selection: a card for every level of the pack, all in view without scrolling; a locked one gives no name', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await openSelect(page, ['stone-arch'], false);
  const files = worldFiles();
  const tiles = world(page).locator('[data-testid="level-tile"]');
  await expect(tiles).toHaveCount(files.length);
  expect(await tiles.evaluateAll((ts) => ts.map((t) => t.getAttribute('data-level-id')))).toEqual(files.map((l) => l.id));
  await expect(tileOf(page, 'covered-truss')).toHaveAttribute('data-locked', 'false');
  await expect(tileOf(page, 'covered-truss').locator('.level-name')).toHaveText('Covered truss');
  const words = await byTestId(page, 'level-select').evaluate((e) => (e as HTMLElement).innerText + [...e.querySelectorAll('[aria-label]')].map((x) => x.getAttribute('aria-label')).join(' '));
  for (const [i, l] of files.entries()) {
    if (i < 2) continue;
    await expect(tileOf(page, l.id)).toHaveAttribute('data-locked', 'true');
    expect(words, `${l.name} is locked, so it isn't named`).not.toContain(l.name);
  }
  for (const size of [{ width: 1366, height: 768 }, { width: 1280, height: 720 }, { width: 1024, height: 768 }]) {
    await page.setViewportSize(size);
    await nextFrame(page);
    const boxes = await tiles.evaluateAll((ts) => ts.map((t) => { const r = t.getBoundingClientRect(); return { w: r.width, h: r.height, right: r.right, bottom: r.bottom }; }));
    for (const [i, b] of boxes.entries()) {
      const what = `card ${i + 1} at ${size.width} x ${size.height}`;
      expect(Math.min(b.w, b.h), what).toBeGreaterThanOrEqual(44);
      expect(b.right, what).toBeLessThanOrEqual(size.width - 1);
      expect(b.bottom, what).toBeLessThanOrEqual(size.height - 1);
    }
  }
});
