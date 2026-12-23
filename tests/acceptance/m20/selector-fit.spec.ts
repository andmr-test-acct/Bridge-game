// M20c2 acceptance: it fits, or it scrolls to the last card (AC-M20-12). Nine world levels, all ten main passed, the wide test font.
// World level 1 is passed too, so that "Covered wooden truss" (world level 2) is open and shows its name.
//
// Contract (docs/acceptance/M20-visual-redesign.md, "Conventions (M20c)"): the kept test IDs; the scenery in "screen-scenery".
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { MAIN_IDS, profile, SIX_SIZES, starsFor, worldPack, worldPackIds } from '../../support/hook-m20';
import { screen } from '../../support/loop';
import { expectTouchable, Fingers, IPAD } from '../../support/touch';
import { boxOf, expectSameBox, hiddenBy, openSelect, picturesShown, scenerySvg, scrollToTop, settled, tile } from './support/selector-page';

const build = useTestBuild();
const IDS = worldPackIds(9);
const LAST = IDS[8];
const open = (page: Page, size: { width: number; height: number }) =>
  openSelect(page, build.url(), { world: worldPack(9), save: profile(starsFor([...MAIN_IDS, IDS[0]], [1, 1])), size });
const SHORT = SIX_SIZES.slice(4);

async function expectLayout(page: Page, where: string) {
  const tiles = byTestId(page, 'level-tile');
  await expect(tiles).toHaveCount(19);
  await expect(tile(page, IDS[1]).locator('.level-name'), 'fixture check').toHaveText('Covered wooden truss');
  const faults = await page.evaluate(() => {
    const out: string[] = [];
    const root = document.querySelector('[data-testid="level-select"]')!;
    const shown = [...root.querySelectorAll('button')].filter((b) => b.getClientRects().length > 0);
    const name = (e: Element) => e.getAttribute('data-level-id') ?? e.getAttribute('data-testid') ?? e.textContent ?? '';
    shown.forEach((a, i) => {
      const r = a.getBoundingClientRect();
      if (r.width < 44 || r.height < 44) out.push(`${name(a)} is ${r.width} x ${r.height}`);
      if (r.left < -0.5 || r.right > window.innerWidth + 0.5) out.push(`${name(a)} is cut off sideways`);
      for (const b of shown.slice(i + 1)) {
        const q = b.getBoundingClientRect();
        if (Math.min(r.right, q.right) - Math.max(r.left, q.left) > 0.5 && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > 0.5) out.push(`${name(a)} overlaps ${name(b)}`);
      }
      for (const c of a.querySelectorAll<HTMLElement>('.level-number, .level-name, .level-stars, [data-testid="level-picture"]')) {
        const q = c.getBoundingClientRect();
        if (q.left < r.left - 0.5 || q.right > r.right + 0.5 || q.top < r.top - 0.5 || q.bottom > r.bottom + 0.5) out.push(`${name(a)}: ${c.className || c.dataset.testid} sticks out`);
        if (c.clientWidth > 0 && (c.scrollWidth > c.clientWidth + 1 || c.scrollHeight > c.clientHeight + 1) && getComputedStyle(c).overflow !== 'visible') out.push(`${name(a)}: ${c.className} is clipped`);
      }
    });
    for (const e of [document.scrollingElement!, ...root.parentElement!.querySelectorAll('*')]) {
      const s = getComputedStyle(e);
      if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0 && (s.overflowX === 'auto' || s.overflowX === 'scroll' || e === document.scrollingElement)) out.push(`${name(e)} scrolls sideways`);
    }
    return out;
  });
  expect(faults, where).toEqual([]);
}

test('AC-M20-12: at 1366 x 768, 1280 x 720, 1180 x 820 and 1024 x 768 everything fits without scrolling', async ({ page }) => {
  await open(page, SIX_SIZES[0]);
  for (const size of SIX_SIZES.slice(0, 4)) {
    await page.setViewportSize(size);
    const where = `${size.width} x ${size.height}`;
    await picturesShown(page);
    await settled(page, tile(page, LAST));
    await expectLayout(page, where);
    for (const c of await byTestId(page, 'level-select').locator('button:visible').all()) expect(await hiddenBy(c), `${where}: ${await c.getAttribute('data-level-id')}`).toBeLessThanOrEqual(0.5);
  }
});

test('AC-M20-12: on the short screens, Tab alone brings the last card fully into view; the scenery stays still', async ({ page }) => {
  await open(page, SHORT[0]);
  for (const size of SHORT) {
    await page.setViewportSize(size);
    await picturesShown(page);
    await expectLayout(page, `${size.width} x ${size.height}`);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await scrollToTop(page);
    const last = tile(page, LAST);
    await settled(page, last);
    expect(await hiddenBy(last), 'fixture check: the cards need scrolling here').toBeGreaterThan(0.5);
    const scenery = await boxOf(scenerySvg(page));
    let focused = '';
    for (let i = 0; i < 40 && focused !== LAST; i++) {
      await page.keyboard.press('Tab');
      focused = await page.evaluate(() => document.activeElement?.getAttribute('data-level-id') ?? '');
    }
    expect(focused, 'Tab reaches the last card').toBe(LAST);
    await settled(page, last);
    expect(await hiddenBy(last), `${size.width} x ${size.height}: px of the last card still hidden`).toBeLessThanOrEqual(0.5);
    expectSameBox(await boxOf(scenerySvg(page)), scenery, 'the scenery');
  }
});

test.describe('touch', () => {
  test.use(IPAD);

  for (const size of SHORT) {
    test(`AC-M20-12: at ${size.width} x ${size.height} a touch drag from a card brings the last card fully into view and opens no level`, async ({ page }) => {
      await open(page, size);
      await picturesShown(page);
      await expectTouchable(page, byTestId(page, 'level-select-back'));
      await scrollToTop(page);
      const last = tile(page, LAST);
      await settled(page, last);
      expect(await hiddenBy(last), 'fixture check: the cards need scrolling here').toBeGreaterThan(0.5);
      const scenery = await boxOf(scenerySvg(page));
      const fingers = await Fingers.on(page);
      for (let i = 0; i < 5 && (await hiddenBy(last)) > 0.5; i++) {
        // Start on the lowest card that's wholly on screen.
        const from = await page.evaluate(() => {
          const c = [...document.querySelectorAll('[data-testid="level-tile"]')]
            .map((t) => t.getBoundingClientRect())
            .filter((r) => r.top >= 0 && r.bottom <= window.innerHeight)
            .sort((a, b) => b.top - a.top)[0];
          return { x: c.left + c.width / 2, y: c.top + c.height / 2 };
        });
        await fingers.drag(from, { x: from.x, y: Math.max(5, from.y - 350) });
        await settled(page, last);
        expect(await screen(page), 'a drag opens no level').toBe('levels');
      }
      expect(await hiddenBy(last), 'px of the last card still hidden').toBeLessThanOrEqual(0.5);
      expectSameBox(await boxOf(scenerySvg(page)), scenery, 'the scenery');
    });
  }
});

/** How many pixels of two equal-sized screenshots differ. */
const changed = (page: Page, a: Buffer, b: Buffer): Promise<number> =>
  page.evaluate(
    async ([x, y]) => {
      const pixels = async (b64: string) => {
        const img = new Image();
        img.src = `data:image/png;base64,${b64}`;
        await img.decode();
        const c = document.createElement('canvas');
        c.width = img.width;
        c.height = img.height;
        const g = c.getContext('2d')!;
        g.drawImage(img, 0, 0);
        return g.getImageData(0, 0, c.width, c.height).data;
      };
      const [p, q] = [await pixels(x), await pixels(y)];
      let n = 0;
      for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 40) n++;
      return n;
    },
    [a.toString('base64'), b.toString('base64')],
  );

test('AC-M20-12: the keyboard focus is clearly visible on every card, locked and marked ones included', async ({ page }) => {
  await open(page, SHORT[1]);
  await picturesShown(page);
  await expect(tile(page, IDS[1]).locator('[data-testid="level-next"]'), 'fixture check: a marked card').toBeVisible();
  await expect(tile(page, LAST), 'fixture check: a locked card').toHaveAttribute('data-locked', 'true');
  const seen = new Set<string>();
  for (let i = 0; i < 45 && seen.size < 19; i++) {
    await page.keyboard.press('Tab');
    const id = await page.evaluate(() => document.activeElement?.getAttribute('data-level-id') ?? '');
    if (!id || seen.has(id)) continue;
    seen.add(id);
    await settled(page, tile(page, id));
    const b = await boxOf(tile(page, id));
    const clip = { x: Math.max(0, b.x - 8), y: Math.max(0, b.y - 8), width: b.width + 16, height: Math.min(b.height + 16, SHORT[1].height - Math.max(0, b.y - 8)) };
    const focused = await page.screenshot({ clip });
    // Blur, then put the focus back so that Tab carries on from here.
    await page.evaluate(() => (document.activeElement as HTMLElement).blur());
    const plain = await page.screenshot({ clip });
    await tile(page, id).evaluate((el) => (el as HTMLElement).focus({ preventScroll: true }));
    // A ring at least 1 px wide round half the card.
    expect(await changed(page, focused, plain), `${id}: pixels that change with focus`).toBeGreaterThanOrEqual(b.width + b.height);
  }
  expect(seen.size, 'Tab reached every card').toBe(19);
});
