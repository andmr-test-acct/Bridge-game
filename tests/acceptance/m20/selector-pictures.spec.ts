import { openFreeBuild } from '../../support/free-build';
// M20c2 acceptance: the level pictures (AC-M20-13).
//
// Contract (docs/acceptance/M20-visual-redesign.md, "Conventions (M20c)"): "level-picture" is a 2D <canvas> in each open tile;
// getLevelPictures() (tests/support/hook-m20.ts).
// The real clock (not the fake one): the hook's drawing times and the 1.5 s limit are real time, which a faked performance.now()
// doesn't measure. Tests that run a crossing or hold frames back install the fake clock themselves.
import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { fakeClockWanted, installClock } from '../../support/clock';
import { byTestId, level, useTestBuild } from '../../support/game';
import { levelPictures, MAIN_IDS, profile, PROFILES, starsFor, WORLD_IDS } from '../../support/hook-m20';
import { SCENE_CANVAS } from '../../support/hook';
import { scenery, setSceneryClock } from '../../support/hook-m14c';
import { bundledLevelJson, passCurrentLevel } from '../../support/level-by-id';
import { screen } from '../../support/loop';
import { REPO_ROOT } from '../../support/repo';
import { openMenu, openSelect, picturesShown, tile } from './support/selector-page';
import { pictureLevels } from './support/selector-levels';

const build = useTestBuild({ realClock: true });
const ALL = [...MAIN_IDS, ...WORLD_IDS];
const picture = (page: Page, id: string) => tile(page, id).locator('[data-testid="level-picture"]');
const dataUrl = (page: Page, id: string): Promise<string> => picture(page, id).evaluate((c) => (c as HTMLCanvasElement).toDataURL());
const distinctColours = (page: Page, id: string): Promise<number> =>
  picture(page, id).evaluate((el) => {
    const c = el as HTMLCanvasElement;
    const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
    const set = new Set<number>();
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 0) set.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
    return set.size;
  });

test('AC-M20-13: with all 16 open, each picture takes at most 60 ms (median) and all are shown within 1.5 s', async ({ page }) => {
  await openMenu(page, build.url(), { save: PROFILES.all39 });
  expect((await levelPictures(page)).drawn, 'none on the opening').toEqual([]);
  const start = Date.now();
  await byTestId(page, 'menu-play').click();
  await expect.poll(async () => (await levelPictures(page)).drawn.length, { timeout: 1500, intervals: [20] }).toBe(ALL.length);
  expect(Date.now() - start, 'ms until all 16 were drawn').toBeLessThanOrEqual(1500);
  const info = await levelPictures(page);
  expect([...info.drawn].sort()).toEqual([...ALL].sort());
  expect(info.ms).toHaveLength(ALL.length);
  const sorted = [...info.ms].sort((a, b) => a - b);
  expect(sorted[Math.floor(sorted.length / 2)], `drawing times ${sorted.join(', ')}`).toBeLessThanOrEqual(60);
  expect(info.maxPerFrame, 'no frame draws more than one').toBe(1);
  for (const id of ALL) await expect(picture(page, id), id).toBeVisible();
});

/** A shipped level's mood and gap, from its file: main levels by ID, world levels in src/levels/world/<id>.json. */
const shipped = (id: string): { mood: string; road: { end: { x: number } } } => {
  const world = path.join(REPO_ROOT, 'src/levels/world', `${id}.json`);
  return (fs.existsSync(world) ? JSON.parse(fs.readFileSync(world, 'utf8')) : bundledLevelJson(id)) as { mood: string; road: { end: { x: number } } };
};

test('AC-M20-13: no picture is blank, and levels of different moods or gaps have different pictures', async ({ page }) => {
  await openSelect(page, build.url(), { save: PROFILES.all39 });
  await picturesShown(page);
  const urls = new Map<string, string>();
  for (const id of ALL) {
    expect(await distinctColours(page, id), `${id}: colours in its picture`).toBeGreaterThanOrEqual(4);
    urls.set(id, await dataUrl(page, id));
  }
  // Levels that share both mood and gap may look the same (Wider gap and Stone arch: meadow-midday, 12 m); any other two differ.
  const looks = (id: string) => {
    const l = shipped(id);
    return `${l.mood}, ${l.road.end.x} m`;
  };
  expect(new Set(ALL.map(looks)).size, 'fixture check: many different scenes').toBeGreaterThan(10);
  for (const a of ALL) for (const b of ALL) if (looks(a) !== looks(b)) expect(urls.get(a) === urls.get(b), `${a} (${looks(a)}) and ${b} (${looks(b)}) look the same`).toBe(false);
});

/** The width in picture pixels of what lies between the left and right banks: the run from the middle that differs from the left
 *  edge's colour in the same row; the median over the lower rows. */
const gapWidth = (page: Page, id: string): Promise<number> =>
  picture(page, id).evaluate((el) => {
    const c = el as HTMLCanvasElement;
    const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
    const at = (x: number, y: number) => d.subarray((y * c.width + x) * 4, (y * c.width + x) * 4 + 3);
    const widths: number[] = [];
    for (let y = Math.round(c.height * 0.6); y < Math.round(c.height * 0.9); y++) {
      const bank = at(1, y);
      const differs = (x: number) => at(x, y).reduce((s, v, k) => s + Math.abs(v - bank[k]), 0) > 30;
      const mid = Math.floor(c.width / 2);
      if (!differs(mid)) continue;
      let lo = mid;
      let hi = mid;
      while (lo > 0 && differs(lo - 1)) lo--;
      while (hi < c.width - 1 && differs(hi + 1)) hi++;
      widths.push(hi - lo + 1);
    }
    widths.sort((a, b) => a - b);
    return widths.length ? widths[Math.floor(widths.length / 2)] : 0;
  });

test('AC-M20-13: one scale, so a 12 m gap looks wider than an 8 m one; another mood gives another picture', async ({ page }) => {
  const save = profile(starsFor([...MAIN_IDS.slice(0, 8), 'pic-narrow', 'pic-wide'], [1, 1]));
  await openSelect(page, build.url(), { world: pictureLevels(), save });
  await picturesShown(page);
  const narrow = await gapWidth(page, 'pic-narrow');
  const wide = await gapWidth(page, 'pic-wide');
  expect(narrow, 'fixture check: a gap was found between two banks').toBeGreaterThan(0);
  expect(wide / narrow, `gap widths ${narrow} and ${wide} px (8 m and 12 m)`).toBeGreaterThanOrEqual(1.25);
  expect(await dataUrl(page, 'pic-sunset')).not.toBe(await dataUrl(page, 'pic-narrow'));
});

test('AC-M20-13: a saved bridge is not in the picture', async ({ page }) => {
  await openSelect(page, build.url(), { save: PROFILES.main4 });
  await picturesShown(page);
  const without = await dataUrl(page, 'first-crossing');
  const reference = bundledLevelJson('first-crossing').reference;
  expect(reference, 'fixture check: a full bridge').toBeTruthy();
  const save = profile(starsFor(MAIN_IDS.slice(0, 4), [1, 1]), { 'first-crossing': reference });
  await page.evaluate((text) => localStorage.setItem('bridge-game.progress', text), JSON.stringify(save));
  await page.reload();
  await byTestId(page, 'menu-play').click();
  await picturesShown(page);
  expect(await dataUrl(page, 'first-crossing')).toBe(without);
});

test('AC-M20-13: the water line is in the picture of a level with water', async ({ page }) => {
  await openSelect(page, build.url(), { save: PROFILES.all39 });
  await picturesShown(page);
  // The water's colours as the game draws them in the level itself.
  await tile(page, 'river-crossing').click();
  await expect.poll(() => screen(page)).toBe('build');
  const water = (await scenery(page)).floor.water;
  expect(water, 'fixture check: River crossing has water').not.toBeNull();
  await page.goBack();
  await expect(tile(page, 'river-crossing')).toBeVisible();
  const near = await picture(page, 'river-crossing').evaluate(
    (el, colours) => {
      const c = el as HTMLCanvasElement;
      const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
      const rgb = colours.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
      let n = 0;
      for (let i = 0; i < d.length; i += 4) if (rgb.some((w) => w.every((v, k) => Math.abs(v - d[i + k]) <= 24))) n++;
      return n;
    },
    [water!.surface, water!.deep],
  );
  expect(near, 'pixels of water colour').toBeGreaterThanOrEqual(20);
});

// Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
test('AC-M20-13: only open levels are drawn, each once per page load, and none in a level or the sandbox', async ({ page }) => {
  await openMenu(page, build.url(), { save: PROFILES.main4 });
  await openFreeBuild(page);
  await expect.poll(() => screen(page)).toBe('build');
  await page.waitForTimeout(300);
  expect((await levelPictures(page)).drawn, 'none on the opening or in the sandbox').toEqual([]);
  await page.goBack();
  await expect.poll(() => screen(page)).toBe('sandbox');
  await expect(byTestId(page, 'sandbox-site-sandbox')).toBeFocused(); // Revised 2026-12-29 (M27 slice B)
  await page.goBack();
  await expect.poll(() => screen(page)).toBe('menu');
  await byTestId(page, 'menu-play').click();
  await picturesShown(page);
  const first = (await levelPictures(page)).drawn;
  expect([...first].sort(), 'the five open levels only').toEqual(MAIN_IDS.slice(0, 5).slice().sort());
  await byTestId(page, 'level-select-back').click();
  await byTestId(page, 'menu-play').click();
  await picturesShown(page);
  await tile(page, 'first-crossing').click();
  await expect.poll(() => screen(page)).toBe('build');
  await page.waitForTimeout(300);
  expect((await levelPictures(page)).drawn, 'nothing drawn again, or in a level').toEqual(first);
});

test('AC-M20-13: a level unlocked later gets its picture the next time you see its card', async ({ page }) => {
  if (fakeClockWanted()) await installClock(page);
  await openSelect(page, build.url());
  await picturesShown(page);
  expect((await levelPictures(page)).drawn).toEqual(['first-crossing']);
  await tile(page, 'first-crossing').click();
  await passCurrentLevel(page);
  await byTestId(page, 'result-levels').click();
  await picturesShown(page);
  expect((await levelPictures(page)).drawn).toEqual(['first-crossing', 'wider-gap']);
  await expect(picture(page, 'wider-gap')).toBeVisible();
});

test('AC-M20-13: names, stars and buttons work before any picture is ready', async ({ page }) => {
  await installClock(page);
  await openMenu(page, build.url(), { save: PROFILES.main4 });
  // Stop the page's clock, so no animation frame or timer runs.
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
  await byTestId(page, 'menu-play').click();
  await expect(tile(page, 'first-crossing').locator('.level-name')).toHaveText('First crossing');
  await expect(tile(page, 'first-crossing').locator('[data-testid="level-star"]')).toHaveCount(3);
  expect((await levelPictures(page)).drawn.length, 'the cards did not wait for the pictures').toBeLessThanOrEqual(1);
  await byTestId(page, 'level-select-back').click();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await byTestId(page, 'menu-play').click();
  await tile(page, 'first-crossing').click();
  expect(await screen(page)).toBe('build');
  await page.clock.resume();
});

test("AC-M20-13: after a visit to the level selection a level's first frame is the same as without one", async ({ page }) => {
  const firstFrame = async () => {
    await expect.poll(() => screen(page)).toBe('build');
    expect((await level(page)).id).toBe('river-crossing');
    await setSceneryClock(page, 0);
    await page.mouse.move(1, 1);
    await page.waitForTimeout(500);
    const facts = await scenery(page);
    const order = await page.evaluate(() => (window.__bridgeTest as unknown as { getDrawOrder(): string[] }).getDrawOrder());
    return { facts, order, pixels: await page.locator(SCENE_CANVAS).evaluate((c) => (c as HTMLCanvasElement).toDataURL()) };
  };
  await openMenu(page, build.url(), { save: PROFILES.main4 });
  await byTestId(page, 'menu-continue').click();
  const direct = await firstFrame();
  await page.reload();
  await byTestId(page, 'menu-play').click();
  await picturesShown(page);
  await tile(page, 'river-crossing').click();
  const visited = await firstFrame();
  expect(visited.facts).toEqual(direct.facts);
  expect(visited.order).toEqual(direct.order);
  expect(visited.pixels === direct.pixels, 'the same pixels on the scene canvas').toBe(true);
});
