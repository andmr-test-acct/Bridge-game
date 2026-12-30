// M29 part A on screen (criteria in docs/acceptance/M29-golden-gate.md, AC-M29-02 and 03).
// No new test ids or hook methods: the level tile's picture, the bridge card and the Bridge book, as M18 has them.
import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { MAIN_IDS, profile, starsFor, WORLD_IDS } from '../../support/hook-m20';
import { runTest, useDesign } from '../../support/loop';
import { waitForCard } from '../m18/support/m18-cards';
import { openSelect, picturesShown, tile } from '../m20/support/selector-page';

const build = useTestBuild();
const NAME = 'Akashi Kaikyo Bridge';
const PLACE = 'Kobe, Japan';
const level = () => JSON.parse(fs.readFileSync('src/levels/world/suspension.json', 'utf8')) as { reference: unknown };

test('AC-M29-02: after a pass, Akashi’s drawing and words show on the card, the level’s tile and the Bridge book (with AC-M29-03)', async ({ page }) => {
  const size = { width: 1024, height: 768 };
  const before = WORLD_IDS.slice(0, WORLD_IDS.indexOf('suspension'));
  expect(before.length, 'fixture check').toBeGreaterThan(5);
  await openSelect(page, build.url(), { size, save: profile(starsFor([...MAIN_IDS, ...before], [1, 1])) });

  // Not passed yet: the page is blank and names no real bridge.
  const bookPage = byTestId(page, 'bridge-book-page');
  const openPage = async () => {
    await byTestId(page, 'level-bridge-book').click();
    await byTestId(page, 'bridge-book-entry').nth(WORLD_IDS.indexOf('suspension')).click();
    await expect(bookPage).toHaveAttribute('data-level-id', 'suspension');
  };
  await openPage();
  await expect(bookPage).toHaveAttribute('data-state', 'locked');
  for (const words of ['Akashi', 'Kobe', 'Golden Gate']) await expect(byTestId(page, 'bridge-book')).not.toContainText(words);
  await byTestId(page, 'bridge-book-close').click();

  await picturesShown(page);
  await tile(page, 'suspension').click();
  await useDesign(page, level().reference);
  expect((await runTest(page)).passed).toBe(true);

  const picture = fs.readFileSync('docs/design/b090/akashi-card.svg', 'utf8').replace(/\n$/, '');
  /** The <svg> in `testId` holds the supplied drawing. */
  const shows = (testId: string) => page.evaluate(({ testId, picture }) => {
    const want = document.createElement('div');
    want.innerHTML = picture;
    const el = document.querySelector(`[data-testid="${testId}"]`);
    const svg = el instanceof SVGSVGElement ? el : el?.querySelector('svg');
    return !!svg && svg.innerHTML === want.querySelector('svg')!.innerHTML;
  }, { testId, picture });

  await waitForCard(page);
  await expect(byTestId(page, 'bridge-card-name')).toHaveText(NAME);
  await expect(byTestId(page, 'bridge-card-place')).toHaveText(PLACE);
  expect(await shows('bridge-card-drawing'), 'the card’s drawing').toBe(true);
  await byTestId(page, 'bridge-card-close').click();

  await byTestId(page, 'result-levels').click();
  await picturesShown(page);
  // The tile is a canvas: the drawing, scaled to its width and centred (every card is 200 by 120), as AC-M18-64.
  await expect.poll(() => tile(page, 'suspension').getByTestId('level-picture').evaluate(async (el, picture) => {
    const actual = el as HTMLCanvasElement;
    const image = new Image();
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(picture);
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = actual.width;
    canvas.height = actual.height;
    const ctx = canvas.getContext('2d')!;
    const pixels = () => ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    ctx.drawImage(actual, 0, 0);
    const got = pixels();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const height = canvas.width * 120 / 200;
    ctx.drawImage(image, 0, (canvas.height - height) / 2, canvas.width, height);
    const want = pixels();
    return got.every((v, i) => v === want[i]);
  }, picture), { message: 'the tile shows the drawing' }).toBe(true);

  await openPage();
  await expect(bookPage).toHaveAttribute('data-state', 'open');
  await expect(byTestId(page, 'bridge-book-name')).toHaveText(NAME);
  await expect(byTestId(page, 'bridge-book-place')).toHaveText(PLACE);
  expect(await shows('bridge-book-drawing'), 'the book’s drawing').toBe(true);
  const stamp = byTestId(page, 'bridge-book-stamp');
  await expect(stamp).toContainText(NAME.toUpperCase());
  await expect(stamp).toContainText(PLACE.toUpperCase());

  // Nothing is cut off: no scrolling, and every part of the spread is inside the book and the screen.
  const cut = await byTestId(page, 'bridge-book').evaluate((book) => {
    const faults: string[] = [];
    const outer = book.getBoundingClientRect();
    for (const e of [book, ...book.querySelectorAll<HTMLElement>('[data-testid="bridge-book-page"], [data-testid^="bridge-book-"]')]) {
      const r = e.getBoundingClientRect();
      const id = e.getAttribute('data-testid')!;
      if (!r.width || !r.height) continue;
      if (r.left < outer.left - 1 || r.right > outer.right + 1 || r.top < outer.top - 1 || r.bottom > Math.min(outer.bottom, innerHeight) + 1) faults.push(`${id} sticks out`);
      if (e instanceof HTMLElement && id !== 'bridge-book-stamp' && (e.scrollHeight - e.clientHeight > 1 || e.scrollWidth - e.clientWidth > 1) && e.clientHeight > 0) faults.push(`${id} scrolls`);
    }
    return faults;
  });
  expect(cut).toEqual([]);
});
