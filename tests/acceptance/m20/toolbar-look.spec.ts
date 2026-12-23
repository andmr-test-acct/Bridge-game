// M20a acceptance: how the toolbar looks (AC-M20-18). Contract: support/toolbar.ts. Icons are `svg[data-icon]` as in AC-M14-33.
import { expect, test, type Page } from '@playwright/test';
import { contrastRatio, deltaE2000 } from '../../../src/render/looks';
import { STRESS_COLOURS } from '../../../src/render/stress-colours';
import { byTestId, useTestBuild } from '../../support/game';
import { bundledLevelJson } from '../../support/level-by-id';
import { useDesign } from '../../support/loop';
import { chooseGrid, contextOf, controlBoxes, LAPTOP, MAIN_VIEWS, openToolbar, overBudgetDesign } from './support/toolbar';

const build = useTestBuild();
const INK = 'rgb(30, 27, 46)';
const GRAPE = 'rgb(90, 45, 130)';
const TINT = 'rgb(241, 233, 248)';
const WHITE = 'rgb(255, 255, 255)';
const RED = 'rgb(179, 38, 30)';
const QUIET = ['undo', 'redo', 'clear-design'];

interface Look {
  id: string;
  fill: string;
  borders: string[];
  borderWidth: string;
  colour: string;
  shadow: string;
  corners: string[];
  weight: number;
  font: number;
  opacity: number;
}
const looks = (page: Page): Promise<Look[]> =>
  page.locator('.toolbar button').evaluateAll((els) =>
    els
      .filter((e) => (e as HTMLElement).offsetParent !== null)
      .map((e) => {
        const s = getComputedStyle(e);
        return {
          id: e.getAttribute('data-testid')!,
          fill: s.backgroundColor,
          borders: [s.borderTopColor, s.borderRightColor, s.borderBottomColor, s.borderLeftColor],
          borderWidth: s.borderTopWidth,
          colour: s.color,
          shadow: s.boxShadow,
          corners: [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomRightRadius, s.borderBottomLeftRadius],
          weight: Number(s.fontWeight),
          font: parseFloat(s.fontSize),
          opacity: Number(s.opacity),
        };
      }),
  );
const alpha = (c: string) => (c.startsWith('rgba') ? Number(c.slice(5, -1).split(',')[3]) : 1);
const hex = (c: string) => `#${(c.match(/[\d.]+/g) ?? []).slice(0, 3).map((n) => Math.round(Number(n)).toString(16).padStart(2, '0')).join('')}`;

for (const view of MAIN_VIEWS) {
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M20-18: ${view.name}: outlined white buttons with 8 px corners, a grape Test, what’s on in the tint; Undo, Redo and Clear without an outline`, async ({ page }) => {
      await openToolbar(page, build.url(), 'river-crossing');
      await useDesign(page, bundledLevelJson('river-crossing').reference);
      const all = await looks(page);
      expect(all.length, 'fixture check: buttons').toBeGreaterThan(15);
      for (const b of all) {
        // The two halves of Fit view and its arrow are square where they join.
        const corners = b.id === 'fit-view' ? ['8px', '0px', '0px', '8px'] : b.id === 'grid-size' ? ['0px', '8px', '8px', '0px'] : ['8px', '8px', '8px', '8px'];
        expect(b.corners, `${b.id}: corners`).toEqual(corners);
        expect(b.weight, `${b.id}: weight`).toBeGreaterThanOrEqual(600);
        expect(b.font, `${b.id}: text size`).toBeGreaterThanOrEqual(11.5);
        if (QUIET.includes(b.id)) {
          for (const c of b.borders) expect(alpha(c) === 0 || c === WHITE, `${b.id}: no visible outline (${c})`).toBe(true);
          expect(b.shadow, `${b.id}: no lip`).toBe('none');
          continue;
        }
        expect(b.borderWidth, `${b.id}: outline`).toBe('2px');
        const on = await byTestId(page, b.id).getAttribute('aria-pressed');
        const [fill, border, colour] = b.id === 'test-start' ? [GRAPE, GRAPE, WHITE] : on === 'true' ? [TINT, GRAPE, GRAPE] : [WHITE, INK, INK];
        expect([b.fill, b.borders[0], b.colour], `${b.id}: fill, outline and words`).toEqual([fill, border, colour]);
      }
      expect(all.filter((b) => b.fill === TINT).map((b) => b.id), 'fixture check: Build and Road are on').toEqual(expect.arrayContaining(['tool-build', 'material-road']));
      const boxes = await controlBoxes(page);
      expect(boxes['test-start'].width).toBeGreaterThanOrEqual(88);
      const font = (id: string) => all.find((b) => b.id === id)!.font;
      expect(font('test-start'), 'Test has larger words').toBeGreaterThan(font('tool-build'));
    });

    test(`AC-M20-18: ${view.name}: each icon stands with its words, and only the grid arrow stands alone, at 0.5 m`, async ({ page }) => {
      await openToolbar(page, build.url(), 'river-crossing');
      const icons = () =>
        page.locator('.toolbar button').evaluateAll((els) =>
          Object.fromEntries(
            els
              .filter((e) => e.querySelector('svg'))
              .map((e) => {
                const svgs = [...e.querySelectorAll('svg')];
                // Words you can see: not the ones in a one-pixel box for screen readers.
                const seen = [...e.childNodes].some((n) => n.textContent!.trim() !== '' && (n.nodeType === 3 || ((n as HTMLElement).getBoundingClientRect?.().width ?? 0) > 1.5));
                const r = svgs[0].getBoundingClientRect();
                return [e.getAttribute('data-testid')!, { icon: svgs[0].getAttribute('data-icon'), hidden: svgs[0].getAttribute('aria-hidden'), count: svgs.length, size: [r.width, r.height], seen }];
              }),
          ),
        );
      const at = await icons();
      expect(at['levels-button'].icon).toBe('chevron-left');
      expect(at['grid-size'].icon).toBe('chevron-down');
      expect(Object.keys(at)).toEqual(expect.arrayContaining(['levels-button', 'undo', 'redo', 'fit-view', 'grid-size', 'test-start', 'tool-erase', 'cancel-placement']));
      for (const [id, i] of Object.entries(at)) {
        expect(i.count, `${id}: one icon`).toBe(1);
        expect(i.hidden, `${id}: hidden from screen readers`).toBe('true');
        expect(i.size, `${id}: 14 px`).toEqual([14, 14]);
        expect(i.seen, `${id}: its words are visible`).toBe(id !== 'grid-size');
      }
      await chooseGrid(page, view, 0.25);
      const fine = (await icons())['grid-size'];
      expect(fine.seen, 'the size shows at 0.25 m').toBe(true);
      expect(fine.icon, 'with the arrow').toBe('chevron-down');
      await chooseGrid(page, view, 1);
      expect((await icons())['grid-size'].seen, 'and at 1 m').toBe(true);
    });

    test(`AC-M20-18: ${view.name}: the text is at least 11.5 px and 4.5:1, over budget too, and the red isn’t a stress colour`, async ({ page }) => {
      await openToolbar(page, build.url(), 'river-crossing');
      const texts = () =>
        page.locator('.top-bar').evaluate((bar) => {
          const out: { text: string; colour: string; size: number }[] = [];
          const walker = document.createTreeWalker(bar, NodeFilter.SHOW_TEXT);
          for (let n = walker.nextNode(); n; n = walker.nextNode()) {
            const e = n.parentElement!;
            if (!n.textContent!.trim() || !e.offsetParent || e.closest('button, select') || e.getBoundingClientRect().width <= 1.5) continue;
            const s = getComputedStyle(e);
            out.push({ text: n.textContent!.trim(), colour: s.color, size: parseFloat(s.fontSize) });
          }
          return out;
        });
      const check = (list: Awaited<ReturnType<typeof texts>>) => {
        for (const t of list) {
          expect(t.size, `"${t.text}": size`).toBeGreaterThanOrEqual(11.5);
          expect(contrastRatio(hex(t.colour), '#ffffff'), `"${t.text}": contrast`).toBeGreaterThanOrEqual(4.5);
        }
      };
      const within = await texts();
      expect(within.map((t) => t.text).join(' '), 'fixture check: the title and the budget were read').toMatch(/River crossing.*\$8,800/);
      check(within);
      await useDesign(page, overBudgetDesign());
      await expect(byTestId(page, 'hud-over-budget')).toBeVisible();
      check(await texts());
      for (const id of ['hud-cost', 'hud-over-budget']) await expect(byTestId(page, id), id).toHaveCSS('color', RED);
      for (const [name, c] of Object.entries(STRESS_COLOURS)) expect(deltaE2000(hex(RED), c), `the red against ${name}`).toBeGreaterThanOrEqual(10);

      // No amber or green anywhere in the toolbar but the material chips.
      const colours = await page.locator('.top-bar *').evaluateAll((els) =>
        els
          .filter((e) => (e as HTMLElement).offsetParent !== null && !e.closest('.swatch'))
          .flatMap((e) => {
            const s = getComputedStyle(e);
            return [s.color, s.backgroundColor, s.borderTopColor].map((c) => ({ of: e.getAttribute('data-testid') ?? e.className.toString(), c }));
          }),
      );
      expect(colours.length, 'fixture check').toBeGreaterThan(50);
      for (const { of, c } of colours) {
        if (alpha(c) === 0) continue;
        for (const name of ['ok', 'warn'] as const) expect(deltaE2000(hex(c), STRESS_COLOURS[name]), `${of}: ${c} against ${name}`).toBeGreaterThanOrEqual(10);
      }
    });
  });
}

test.describe('laptop, by keyboard', () => {
  test.use(contextOf(LAPTOP));
  test('AC-M20-18: the focus shows on Undo, Redo and Clear as it does on the others', async ({ page }) => {
    await openToolbar(page, build.url(), 'river-crossing');
    await useDesign(page, bundledLevelJson('river-crossing').reference);
    await byTestId(page, 'clear-design').click();
    await byTestId(page, 'clear-confirm-structure').click();
    await byTestId(page, 'undo').click();
    const outline = () =>
      page.evaluate(() => {
        const s = getComputedStyle(document.activeElement!);
        return [document.activeElement!.getAttribute('data-testid'), `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor}`];
      });
    await byTestId(page, 'levels-button').focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Shift+Tab');
    const [, usual] = await outline();
    expect(usual, 'fixture check: Levels shows the focus').not.toMatch(/^none| 0px /);
    for (const id of QUIET) {
      await page.keyboard.press('Tab');
      expect(await outline()).toEqual([id, usual]);
    }
  });
});
