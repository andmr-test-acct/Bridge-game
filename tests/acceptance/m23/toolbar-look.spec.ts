// The new toolbar (H+ Light): the light look (AC-M23-78). Read from what's drawn, so how it's styled is the build's choice. Contract:
// support/toolbar-page.ts.
import { expect, test } from '@playwright/test';
import { contrastRatio, deltaE2000, MATERIAL_LOOKS } from '../../../src/render/looks';
import { STRESS_COLOURS } from '../../../src/render/stress-colours';
import { byTestId, useTestBuild } from '../../support/game';
import { useDesign } from '../../support/loop';
import { boxOf, contextOf, controlBoxes, LAPTOP, MAIN_VIEWS, openToolbar, press } from '../m20/support/toolbar';
import { triangles } from './support/fix';
import { levelOf, pause } from './support/fix-page';
import { box } from './support/page';
import { at, drawnControls, FIVE, grown, hexOf, openFive, over, picture, plainly, ticked, type Picture } from './support/toolbar-page';

const build = useTestBuild();
const GRAPE = '#5a2d82';
const INK = '#1e1b2e';
const wood = triangles(levelOf('river-crossing'), 1, 'wood');
const isGrape = (c: string) => deltaE2000(c, GRAPE) < 12;
/** Nearly black: the ink of the game's outlines, and nothing purple. */
const isDark = (c: string) => contrastRatio(c, '#ffffff') >= 9 && !isGrape(c);
/** How dark a shadow under a button is; a soft or pale one isn't a lip. */
const lip = (shadow: string) => shadow.split(/,(?![^(]*\))/).some((s) => s !== 'none' && !s.includes('inset') && isDark(over(s.match(/rgba?\([^)]*\)/)?.[0] ?? 'rgba(0,0,0,0)')));

for (const view of MAIN_VIEWS)
  test.describe(view.name, () => {
    test.use({ ...contextOf(view), deviceScaleFactor: 1 });

    test(`AC-M23-78: ${view.name}: pale rows, no dark outline or lip; one dark block for the tool, Test the only solid purple, Clear and Speed quieter`, async ({ page }) => {
      await openToolbar(page, build.url(), 'river-crossing');
      await useDesign(page, wood);
      const boxes = await controlBoxes(page);
      for (const [row, x, id] of [['first', boxes['help-button'].x - 6, 'help-button'], ['second', view.size.width - 12, 'undo']] as const) {
        const strip = await picture(page, { x, y: boxes[id].y, width: 3, height: boxes[id].height });
        expect(contrastRatio(hexOf(at(strip, 1, 8)), '#ffffff'), `the ${row} row is pale`).toBeLessThan(1.35);
      }
      for (const tool of ['tool-build', 'tool-select', 'tool-erase']) {
        await pause(page, view);
        await press(page, view, tool);
        await page.mouse.move(700, 400); // no hover
        const all = await drawnControls(page);
        expect(all.length, 'fixture check').toBeGreaterThan(15);
        expect(all.filter((c) => isDark(c.fill)).map((c) => c.id), `${tool}: the one dark block`).toEqual([tool]);
        expect(all.filter((c) => isGrape(c.fill)).map((c) => c.id), 'solid purple').toEqual(['test-start']);
        for (const c of all) {
          expect(c.borders.map((b) => over(b, c.fill)).filter(isDark), `${c.id}: its outline`).toEqual([]);
          expect(lip(c.shadow), `${c.id}: its lip, ${c.shadow}`).toBe(false);
        }
        // Nothing else in the bridge's row looks switched on (Mirror is off): the same pale fill as Undo beside it.
        const materials = all.filter((c) => c.id.startsWith('material-') && !isGrape(c.fill));
        for (const c of all.filter((x) => ['undo', 'redo', 'clear-design', 'lay-road', 'mirror-toggle', 'tool-build', 'tool-select', 'tool-erase'].includes(x.id) && x.id !== tool)) expect(contrastRatio(c.fill, '#ffffff'), `${c.id} looks off`).toBeLessThan(1.5);
        expect(materials.length, 'fixture check').toBe(4);
      }
      const all = await drawnControls(page);
      const look = (id: string) => all.find((c) => c.id === id)!;
      const loud = (id: string) => contrastRatio(over(look(id).words, look(id).fill), look(id).fill) * look(id).weight;
      for (const id of ['clear-design', 'test-speed']) expect(loud(id), `${id} is quieter than Undo and Help`).toBeLessThan(0.9 * Math.min(loud('undo'), loud('help-button')));
      // A thin line sets the groups apart: something is drawn between Clear and Build, and between Erase and Road.
      for (const [a, b] of [['clear-design', 'tool-build'], ['tool-erase', 'material-road']]) {
        const x = boxes[a].x + boxes[a].width + 1;
        const gap = await picture(page, { x, y: boxes[a].y + boxes[a].height / 2, width: boxes[b].x - x - 3, height: 1 });
        const colours = new Set(Array.from({ length: gap.width }, (_, i) => hexOf(at(gap, i, 0))));
        expect(colours.size, `a line between ${a} and ${b}`).toBeGreaterThan(1);
      }
    });

    test(`AC-M23-78: ${view.name}: a purple tick and outline on the material in use, and on no other; each has the bridge's own colour and texture`, async ({ page }) => {
      await openFive(page, build.url());
      const margin = 6;
      const shot = async (m: string) => {
        await page.mouse.move(700, 400);
        return picture(page, grown(await box(page, `material-${m}`), margin));
      };
      const purple = (p: Picture, x: number, y: number) => isGrape(hexOf(at(p, x, y)));
      /** On which sides a purple line runs along the button's edge. */
      const outline = (p: Picture) => {
        const [cx, cy] = [Math.floor(p.width / 3), Math.floor(p.height * 0.6)];
        const near = Array.from({ length: 7 }, (_, i) => margin - 2 + i); // from 2 px outside its edge to 4 px inside
        return [near.some((i) => purple(p, cx, i)), near.some((i) => purple(p, cx, p.height - 1 - i)), near.some((i) => purple(p, i, cy)), near.some((i) => purple(p, p.width - 1 - i, cy))];
      };
      for (const m of FIVE) {
        await pause(page, view);
        await press(page, view, `material-${m}`);
        expect(await ticked(page)).toEqual([m]);
        for (const other of FIVE) expect(outline(await shot(other)), `${m} in use: ${other}`).toEqual(Array(4).fill(other === m));
      }
      for (const m of FIVE) {
        const swatch = byTestId(page, `material-${m}`).locator('.swatch');
        const b = (await swatch.boundingBox())!;
        const p = await picture(page, { x: b.x + 2, y: b.y + 2, width: b.width - 4, height: b.height - 4 });
        const colours = Array.from({ length: p.width * p.height }, (_, i) => hexOf(p.data.slice(3 * i, 3 * i + 3)));
        const own = colours.filter((c) => deltaE2000(c, MATERIAL_LOOKS[m].fill) < 6).length / colours.length;
        expect.soft(own, `${m}: the bridge's colour`).toBeGreaterThan(0.25);
        expect.soft(1 - own, `${m}: a texture on it`).toBeGreaterThan(0.04);
      }
    });

    test(`AC-M23-78: ${view.name}: icons with their words, ${view.touch ? 'above the label' : 'beside it'}; at least 11.5 px and 4.5:1; no green or amber`, async ({ page }) => {
      await openToolbar(page, build.url(), 'river-crossing');
      await useDesign(page, wood);
      const places = await page.locator('.toolbar button').evaluateAll((all) =>
        all
          .filter((e) => (e as HTMLElement).offsetParent !== null)
          .map((e) => {
            const icons = [...e.querySelectorAll('svg[data-icon]:not([data-icon="tick"])')];
            const range = document.createRange();
            const words = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
            let text: DOMRect | null = null;
            for (let n = words.nextNode(); n && !text; n = words.nextNode()) {
              range.selectNodeContents(n);
              const r = range.getBoundingClientRect();
              if (n.textContent!.trim() && r.width > 1.5 && n.parentElement!.getBoundingClientRect().width > 1.5) text = r;
            }
            const i = icons[0]?.getBoundingClientRect();
            return { id: e.getAttribute('data-testid')!, icons: icons.length, hidden: icons.every((x) => x.getAttribute('aria-hidden') === 'true'), words: !!text, above: !!i && !!text && i.bottom <= text.top + 3, beside: !!i && !!text && (i.right <= text.left + 1 || i.left >= text.right - 1) };
          }),
      );
      const named = Object.fromEntries(places.map((p) => [p.id, p]));
      for (const id of ['undo', 'redo', 'tool-build', 'tool-select', 'tool-erase', 'help-button', 'hint-button', 'analysis-toggle', 'lay-road', 'mirror-toggle', 'test-speed']) expect(named[id].icons, `${id} has an icon`).toBe(1);
      for (const p of places) {
        expect([p.words, p.hidden], `${p.id}: its words show, and its icon isn't read out`).toEqual([true, true]);
        if (p.icons) expect(p.above || p.beside, `${p.id}: the icon is with its words`).toBe(true);
      }
      for (const id of ['undo', 'redo', 'tool-build', 'tool-select', 'tool-erase']) expect([named[id].above, named[id].beside], id).toEqual([view.touch, !view.touch]);

      const texts = await page.locator('.top-bar').evaluate((bar) => {
        const blend = (e: Element | null): number[] => {
          if (!e) return [255, 255, 255];
          const [r, g, b, a = 1] = (getComputedStyle(e).backgroundColor.match(/[\d.]+/g) ?? ['0', '0', '0', '0']).map(Number);
          return a === 1 ? [r, g, b] : blend(e.parentElement).map((c, i) => [r, g, b][i] * a + c * (1 - a));
        };
        const out: { text: string; colour: string; behind: number[]; size: number }[] = [];
        const walk = document.createTreeWalker(bar, NodeFilter.SHOW_TEXT);
        for (let n = walk.nextNode(); n; n = walk.nextNode()) {
          const e = n.parentElement!;
          const s = getComputedStyle(e);
          if (!n.textContent!.trim() || !e.offsetParent || s.visibility === 'hidden' || e.closest(':disabled, option') || e.getBoundingClientRect().width <= 1.5) continue;
          out.push({ text: n.textContent!.trim(), colour: s.color, behind: blend(e), size: parseFloat(s.fontSize) });
        }
        return out;
      });
      expect(texts.map((t) => t.text).join(' '), 'fixture check').toMatch(/River crossing.*\$8,800.*Undo.*Wood/);
      for (const t of texts) {
        const behind = hexOf(t.behind);
        expect(t.size, `"${t.text}": its size`).toBeGreaterThanOrEqual(11.5);
        expect(contrastRatio(over(t.colour, behind), behind), `"${t.text}": its contrast`).toBeGreaterThanOrEqual(4.5);
      }
      const colours = await page.locator('.top-bar, .top-bar *').evaluateAll((all) =>
        all
          .filter((e) => (e as HTMLElement).offsetParent !== null && !e.closest('.swatch'))
          .flatMap((e) => {
            const s = getComputedStyle(e);
            return [s.color, s.backgroundColor, ...(parseFloat(s.borderTopWidth) ? [s.borderTopColor] : [])].map((c) => ({ of: e.getAttribute('data-testid') ?? String(e.className), c }));
          }),
      );
      for (const { of, c } of colours) {
        if (/, 0\)$/.test(c)) continue;
        for (const name of ['ok', 'warn'] as const) expect(deltaE2000(over(c), STRESS_COLOURS[name]), `${of}: ${c} against ${name}`).toBeGreaterThanOrEqual(10);
      }
    });

    test(`AC-M23-78: ${view.name}: what shows a state is at least 3:1, never a pale fill alone`, async ({ page }) => {
      await openToolbar(page, build.url(), 'river-crossing');
      await useDesign(page, wood);
      const shot = async (id: string) => {
        await page.mouse.move(700, 400);
        return picture(page, grown(await box(page, id), 6));
      };
      /** What changes, plainly enough to see, when this is pressed. */
      const changes = async (id: string, pressed: string) => {
        await pause(page, view);
        const before = await shot(id);
        await press(page, view, pressed);
        return plainly(before, await shot(id));
      };
      // The dark block fills its button; a tick and an outline 1 px wide are more than 150 px; the switch's knob is a circle 10 px across.
      expect(await changes('tool-select', 'tool-select'), 'the tool').toBeGreaterThan(600);
      await press(page, view, 'tool-build');
      expect(await changes('material-steel', 'material-steel'), 'the material').toBeGreaterThan(150);
      expect(await changes('mirror-toggle', 'mirror-toggle'), 'Mirror').toBeGreaterThan(70);
      await pause(page, view);
      for (const id of ['tool-build', 'tool-select', 'material-steel', 'material-wood', 'mirror-toggle', 'undo', 'test-start', 'hint-button']) {
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
        const before = await shot(id);
        // By keyboard, as :focus-visible wants.
        await page.keyboard.press('Shift');
        await byTestId(page, id).focus();
        expect(plainly(before, await shot(id)), `the focus on ${id}`).toBeGreaterThan(120);
      }
    });
  });

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));
  test('AC-M23-78: the panels on the left and the strips at the bottom keep their dark outline; the toolbar has none', async ({ page }) => {
    await openToolbar(page, build.url(), 'stronger-stuff');
    const edge = (selector: string) => page.locator(selector).first().evaluate((e) => [getComputedStyle(e).borderTopWidth, getComputedStyle(e).borderTopColor]);
    const [ink, width] = ['rgb(30, 27, 46)', '2px'];
    expect(over(ink), 'fixture check').toBe(INK);
    for (const s of ['.level-note', '[data-testid="left-rail-toggle"]']) expect(await edge(s), s).toEqual([width, ink]);
    await press(page, LAPTOP, 'analysis-toggle');
    expect(await edge('[data-testid="forces-panel"]')).toEqual([width, ink]);
    const help = await drawnControls(page);
    expect(help.find((c) => c.id === 'help-button')!.borders.map((b) => over(b)).filter(isDark)).toEqual([]);
    expect((await boxOf(page, '.top-bar')).height).toBeCloseTo(84, 0);
  });
});
