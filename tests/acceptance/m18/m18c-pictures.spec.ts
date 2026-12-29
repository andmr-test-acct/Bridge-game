// AC-M18-64. Compare the visible part of the M20 canvas with the card's SVG rasterised independently.
// Keep the same colour space, browser and device scale on both sides, with no platform-specific screenshots.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { MAIN_IDS, profile, starsFor } from '../../support/hook-m20';
import { passWithReference, runTest, screen, useDesign } from '../../support/loop';
import { PROGRESS_KEY } from '../../support/m18-packs';
import { buildSync } from 'esbuild';
import path from 'node:path';
import { REPO_ROOT } from '../../support/repo';
import { boxOf, openSelect, picturesShown, section, tile } from '../m20/support/selector-page';
import { FIRST_SIX, shippedOf } from './support/m18c';
import { pressBuildIt } from '../../support/free-build'; // Revised 2026-12-29 (S14)

const build = useTestBuild();
// Render AC-M20-13's ordinary scenery in a fresh canvas cache, without any selector progress.
const renderer = buildSync({
  entryPoints: [path.join(REPO_ROOT, 'src/ui/level-pictures.ts')],
  bundle: true, write: false, format: 'iife', globalName: 'SceneryControl',
}).outputFiles[0].text;

async function expectEmptyScenes(page: Page, ids: string[]) {
  await page.addScriptTag({ content: renderer });
  const faults = await page.evaluate(async ids => {
    const control = (window as unknown as { SceneryControl: {
      drawPictures(ids: string[]): void;
      pictureOf(id: string): HTMLCanvasElement;
    } }).SceneryControl;
    control.drawPictures(ids);
    for (let i = 0; i < ids.length; i++) await new Promise(requestAnimationFrame);
    return ids.filter(id => {
      const c = document.querySelector<HTMLCanvasElement>(`[data-level-id="${id}"] [data-testid="level-picture"]`)!;
      return control.pictureOf(id).toDataURL() !== c.toDataURL();
    });
  }, ids);
  expect(faults, 'ordinary empty scenes').toEqual([]);
}
const image = (page: Page, id: string) => tile(page, id).getByTestId('level-picture');
const main = starsFor(MAIN_IDS, [3, 3]);
const scenes = (page: Page) => Promise.all(MAIN_IDS.map(id => image(page, id).evaluate(c => (c as HTMLCanvasElement).toDataURL())));

async function checkPicture(page: Page, id: string, earned: boolean) {
  const frame = image(page, id);
  await expect(frame, id).toBeVisible();
  const svg = (shippedOf(id).card as { picture: string }).picture;
  // Revised 2026-12-28 (keep the gate and arch crowns in frame). Empty scenes stay centred.
  const crops: Record<string, number> = { 'stone-arch': 38, 'tied-arch': 32, 'steel-arch': 28 };
  const vertical = earned ? (crops[id] ?? 50) : 50;
  await expect.poll(() => frame.evaluate(async (el, { picture, vertical }) => {
    const actual = el as HTMLCanvasElement;
    const style = getComputedStyle(el);
    const w = actual.clientWidth, h = actual.clientHeight;
    if (!w || !h || style.objectFit !== 'cover' || style.objectPosition !== `50% ${vertical}%`) return 'wrong framing';
    const expected = new Image();
    expected.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(picture);
    await expected.decode();
    const canvas = document.createElement('canvas');
    canvas.width = actual.width;
    canvas.height = actual.height;
    const ctx = canvas.getContext('2d')!;
    const pixels = () => ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    ctx.drawImage(actual, 0, 0);
    const got = pixels();
    if (!got.some((v, i) => i % 4 === 3 && v)) return 'blank';
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Every card is 200 by 120. Scale uniformly to the width, clipping above and below at the agreed position.
    const height = canvas.width * 120 / 200;
    if (w * 120 / 200 <= h) return 'no vertical crop';
    ctx.drawImage(expected, 0, (canvas.height - height) * vertical / 100, canvas.width, height);
    const want = pixels();
    return got.every((v, i) => v === want[i]) ? 'drawing' : 'scene';
  }, { picture: svg, vertical }), { message: id }).toBe(earned ? 'drawing' : 'scene');
}

for (const [i, id] of FIRST_SIX.entries()) {
  test(`AC-M18-64: ${id} keeps its empty scene until its own card is earned`, async ({ page }) => {
    test.setTimeout(150_000);
    const save = profile({ ...main, ...starsFor(FIRST_SIX.slice(0, i), [1, 1]) });
    await openSelect(page, build.url(), { save });
    await picturesShown(page);
    await expect(image(page, id), id).toBeVisible();
    await expectEmptyScenes(page, [...MAIN_IDS, id]);
    await checkPicture(page, id, false);
    if (i + 1 < FIRST_SIX.length) {
      await expect(tile(page, FIRST_SIX[i + 1])).toHaveAttribute('data-locked', 'true');
      await expect(image(page, FIRST_SIX[i + 1])).toHaveCount(0);
    }
    const before = await scenes(page);
    await tile(page, id).click();
    await useDesign(page, shippedOf(id).reference);
    expect((await runTest(page)).passed).toBe(true);
    await byTestId(page, 'result-levels').click();
    await picturesShown(page);
    await checkPicture(page, id, true);
    expect(await scenes(page)).toEqual(before);
    await expect(byTestId(page, 'level-bridge-book')).toContainText(`(${i + 1} of 7)`); // Revised 2026-12-29 (Cable-stayed is the seventh level; the user agreed)
  });
}

for (const size of [{ width: 1366, height: 768 }, { width: 1280, height: 720 }, { width: 1024, height: 768 }]) {
  test(`AC-M18-64: all six earned pictures fill their frames at ${size.width} × ${size.height}`, async ({ page }) => {
    await openSelect(page, build.url(), { size, save: profile({ ...main, ...starsFor(FIRST_SIX, [3, 3]), 'tied-arch': [0, 1] }) });
    await picturesShown(page);
    for (const id of FIRST_SIX) await checkPicture(page, id, true);
  });
}

const flag = (page: Page, id: string) => tile(page, id).getByTestId('level-passed');

// Revised 2026-12-28 (from your play-test: show which First bridges levels you've passed).
for (const size of [{ width: 1366, height: 768 }, { width: 1280, height: 720 }, { width: 1024, height: 768 }]) {
  test(`AC-M18-64: saved First bridges passes show centred finish flags at ${size.width} × ${size.height}`, async ({ page }) => {
    const save = profile({ ...starsFor([...MAIN_IDS, ...FIRST_SIX], [1, 1]), marsh: [0, 1] });
    await openSelect(page, build.url(), { size, save });
    await expect(page.getByTestId('level-passed'), 'one flag for each passed First bridges card').toHaveCount(10);
    await expect(section(page, 'world').getByTestId('level-passed')).toHaveCount(0);
    for (const id of MAIN_IDS) {
      const mark = flag(page, id);
      await expect(mark).toBeVisible();
      await expect(mark).toHaveAttribute('aria-hidden', 'true');
      await expect(mark).toHaveCSS('animation-name', 'none');
      const a = await boxOf(mark);
      const b = await boxOf(image(page, id));
      expect(Math.abs(a.width - 44), id).toBeLessThanOrEqual(1);
      expect(Math.abs(a.height - 34), id).toBeLessThanOrEqual(1);
      expect(Math.abs(a.x + a.width / 2 - b.x - b.width / 2), id).toBeLessThanOrEqual(2);
      expect(Math.abs(a.y + a.height / 2 - b.y - b.height / 2), id).toBeLessThanOrEqual(2);
    }
    const mark = flag(page, MAIN_IDS[0]);
    await mark.scrollIntoViewIfNeeded();
    const { x, y, width, height } = await boxOf(mark);
    await page.mouse.click(x + width / 2, y + height / 2);
    await expect.poll(() => screen(page)).toBe('build');
  });
}

test('AC-M18-64: the finish flag appears after a pass and disappears on a progress reset', async ({ page }) => {
  const [first, second, third] = MAIN_IDS;
  await openSelect(page, build.url());
  await expect(page.getByTestId('level-passed')).toHaveCount(0);
  await expect(tile(page, third)).toHaveAttribute('data-locked', 'true');
  await picturesShown(page);
  const picture = () => image(page, first).evaluate(c => (c as HTMLCanvasElement).toDataURL());
  const before = await picture();
  await tile(page, first).click();
  await passWithReference(page, 1);
  await byTestId(page, 'result-levels').click();
  await expect(flag(page, first), 'finish flag after passing First crossing').toBeVisible();
  await expect(tile(page, second)).toHaveAttribute('data-locked', 'false');
  await expect(flag(page, second)).toHaveCount(0);
  await expect(flag(page, third)).toHaveCount(0);
  await picturesShown(page);
  expect(await picture(), 'the original scene after a pass').toBe(before);

  await byTestId(page, 'level-select-back').click();
  await byTestId(page, 'menu-sandbox').click();
  await expect.poll(() => screen(page)).toBe('sandbox');
  await pressBuildIt(page); // Revised 2026-12-29 (S14): by way of the chooser
  await expect.poll(() => screen(page)).toBe('build');
  await expect(page.locator('[data-testid="level-passed"]:visible')).toHaveCount(0);

  await page.evaluate(key => localStorage.removeItem(key), PROGRESS_KEY);
  await page.reload();
  await byTestId(page, 'menu-play').click();
  await expect(image(page, first)).toBeVisible();
  await expect(page.getByTestId('level-passed')).toHaveCount(0);
});
