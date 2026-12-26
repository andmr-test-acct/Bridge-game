// M14e1 acceptance, nothing moves and touch still works (AC-M14-34). docs/acceptance/M14-visual-polish.md, "M14e1".
//
// Contract (decision Q1, approved 2026-12-08: the restyle adds no width): the top bar is 83.8 px high on the laptop (1280 x 800) and
// 104 px on the 1024 mouse and the iPad (1024 x 768; the iPad has touch); the toolbar has two rows on the laptop and the iPad
// (iPad: y = 5-49 and 53-97, M20a revision) and fits inside the bar on the 1024 mouse; with all four hints revealed and Force Analysis on, each
// row has at least 20 px between its two groups (laptop and iPad; M20a revision); the
// hint button's box, and every other toolbar control's, is the same with "Hint (N left)", "No more hints" and "Show hints" (AC-M14-35);
// no visible button's content overflows its box; on the iPad (touch, DPR 2) every visible control in every state is at least 44 x 44,
// inside the viewport and the topmost element at its centre; the replay bar and the result panel stay within the bottom band
// (200 laptop / 180 iPad); Force Analysis's bar stays within its 72 px cap. AC-M13-03's own states are re-run by M13's tests.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { revealTo } from '../../support/help';
import { layout } from '../../support/hook-m13';
import { openAt, region } from '../../support/m13-browser';
import { VIEWPORTS, V_IPAD, V_LAPTOP, factsOf, near, walkAll, type StateName, type Viewport } from '../../support/m14e-states';
import { hintLeft } from '../../support/hint-label'; // M23 revision (AC-M23-88)

const build = useTestBuild();
const TOP_BAR = { laptop: 83.8, '1024 mouse': 104, iPad: 104 } as const;
const BAND = { laptop: 200, '1024 mouse': 180, iPad: 180 } as const;

/** The toolbar's controls with a box (a hidden Cancel counts), grouped into rows by their centre. */ // M20a revision
async function toolbarRows(page: Page) {
  return page.evaluate(() => {
    const bar = document.querySelector('#ui .toolbar')!.getBoundingClientRect();
    const kids = Array.from(document.querySelectorAll<HTMLElement>('#ui .toolbar button, #ui .toolbar select'))
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0);
    const rows = new Map<number, { top: number; bottom: number; right: number }>();
    for (const r of kids) {
      const key = Math.round((r.top + r.bottom) / 2 / 12); // by the vertical centre: a slot may be taller than its button
      const row = rows.get(key) ?? { top: r.top, bottom: r.bottom, right: r.right };
      row.top = Math.min(row.top, r.top);
      row.bottom = Math.max(row.bottom, r.bottom);
      row.right = Math.max(row.right, r.right);
      rows.set(key, row);
    }
    return { right: bar.right, rows: [...rows.values()].sort((a, b) => a.top - b.top) };
  });
}

for (const vp of VIEWPORTS) {
  test.describe(vp.name, () => {
    test.use({ hasTouch: vp.touch });

    test(`AC-M14-34: ${vp.name}: the top bar keeps its height and the toolbar its rows`, async ({ page }) => {
      await openAt(page, build.url(), vp.size, 'first-crossing');
      const [bar] = await factsOf(page, '#ui .top-bar');
      expect(bar.style.borderBottom, 'fixture check: restyled (M14e1)').toBe('2px solid rgb(30, 27, 46)');
      expect(Math.abs(bar.rect.height - TOP_BAR[vp.name]), `the top bar is ${bar.rect.height} px, not ${TOP_BAR[vp.name]}`).toBeLessThanOrEqual(0.5);
      const { rows } = await toolbarRows(page);
      if (vp === V_IPAD) {
        expect(rows.length, 'two rows').toBe(2);
        const got = [rows[0].top, rows[0].bottom, rows[1].top, rows[1].bottom];
        [5, 49, 53, 97].forEach( // M20a revision: was 6, 50, 54, 98
          (want, i) => expect(Math.abs(got[i] - want), `row edge ${i} is ${got[i]}, wanted ${want} (rows ${JSON.stringify(rows)})`).toBeLessThanOrEqual(1));
      } else if (vp === V_LAPTOP) {
        expect(rows.length, `two rows (${JSON.stringify(rows)})`).toBe(2);
      } else {
        for (const c of await factsOf(page, '#ui .toolbar button, #ui .toolbar select')) {
          expect(c.rect.y, `${c.testid} starts inside the bar`).toBeGreaterThanOrEqual(bar.rect.y - 0.5);
          expect(c.rect.y + c.rect.height, `${c.testid} ends inside the bar`).toBeLessThanOrEqual(bar.rect.y + bar.rect.height + 0.5);
        }
      }
    });

    test(`AC-M14-34: ${vp.name}: every toolbar control keeps its box with "Hint (N left)", "No more hints" and "Show hints"`, async ({ page }) => {
      test.setTimeout(60_000);
      await openAt(page, build.url(), vp.size, 'first-crossing');
      const hint = byTestId(page, 'hint-button');
      const boxes = (): Promise<Record<string, number[]>> =>
        page.locator('.toolbar [data-testid]').evaluateAll((els) =>
          Object.fromEntries(els.filter((e) => (e as HTMLElement).offsetParent !== null).map((e) => { const r = e.getBoundingClientRect(); return [e.getAttribute('data-testid') ?? '', [r.x, r.y, r.width, r.height]]; })),
        );
      const idle = await boxes();
      expect(Object.keys(idle).length, 'fixture check: toolbar controls').toBeGreaterThan(10);
      // Revised 2026-12-09 (M14e1 build; the user agreed): read a button that is off (the Build tool is on, so its border is grape).
      const [restyled] = await factsOf(page, '[data-testid="left-rail-toggle"]'); // M23 revision (AC-M23-78): the toolbar's have no outline
      expect(restyled.style.borderTop, 'fixture check: restyled (M14e1)').toBe('2px solid rgb(30, 27, 46)');
      const same = async (where: string) => {
        const now = await boxes();
        for (const [k, b] of Object.entries(idle)) {
          expect(now[k], `${where}: ${k} is still shown`).toBeTruthy();
          for (let i = 0; i < 4; i++) expect(near(now[k][i], b[i], 0.5), `${where}: ${k} [${['x', 'y', 'w', 'h'][i]}] was ${b[i]}, now ${now[k][i]}`).toBe(true);
        }
      };
      await expect(hint).toHaveText(hintLeft(4));
      await revealTo(page, 2);
      await expect(hint).toHaveText(hintLeft(2));
      await same('Hint (2 left)');
      await revealTo(page, 4);
      await expect(hint).toHaveText('No more hints');
      await same('No more hints');
      await byTestId(page, 'hint-toggle').click();
      await expect(hint, 'with the hints hidden').toHaveText('Show hints');
      await same('Show hints');
    });

    test(`AC-M14-34: ${vp.name}: nothing overflows its button, the bottom band and Force Analysis's bar keep their caps`, async ({ page }) => {
      test.setTimeout(90_000);
      let checked = 0;
      let barsSeen = 0;
      const heights: Record<string, number> = {};
      await walkAll(page, build.url(), vp.size, async (state: StateName) => {
        for (const f of await factsOf(page, '#ui button:not(.level-tile)')) {
          checked++;
          if (f.testid?.startsWith('material-') && f.pressed === 'true') continue; // M23 revision (AC-M23-78): its tick may sit across the corner; the words are AC-M23-79's
          expect(f.overflowX, `${state}: ${f.testid ?? f.text} content overflows its box by ${f.overflowX} px`).toBeLessThanOrEqual(0.5);
        }
        // M23 revision (AC-M23-64; the user agreed): the bar only in the compare view, and Force Analysis's strip at most 200 px.
        const [bar] = await factsOf(page, '[data-testid="analysis-bar"]:not([data-testid="forces-panel"] *)');
        if (state === 'compare') expect(bar, 'the compare view has the bar').toBeTruthy();
        if (bar) expect(bar.rect.height, `${state}: Force Analysis's bar`).toBeLessThanOrEqual(72);
        const [strip] = await factsOf(page, '[data-testid="forces-panel"]');
        if (state.startsWith('fa-')) expect(strip, `${state}: the strip`).toBeTruthy();
        if (strip) expect(strip.rect.height, `${state}: Force Analysis's strip`).toBeLessThanOrEqual(200.5);
        if (['result-pass', 'result-fail', 'replay', 'replay-fail', 'fix'].includes(state)) { // M23 revision
          const id = state.startsWith('replay') ? 'replay-bar' : state === 'fix' ? 'fix-panel' : 'result-panel'; // M23 revision
          const [p] = await factsOf(page, `[data-testid="${id}"]`);
          expect(p, `${state}: ${id} is shown`).toBeTruthy();
          heights[`${state} ${id}`] = p.rect.height;
          expect(p.rect.height, `${state}: ${id} within the band's ${BAND[vp.name]} px`).toBeLessThanOrEqual(BAND[vp.name]);
          const l = await layout(page);
          expect(region(l, 'bottom-band').rect.height, `${state}: the band itself`).toBeLessThanOrEqual(BAND[vp.name]);
        }
        const [bar2] = await factsOf(page, '#ui .top-bar');
        if (bar2) {
          expect(bar2.style.borderBottom, `${state}: restyled top bar`).toBe('2px solid rgb(30, 27, 46)');
          // M20b revision: one row high from the start of a test until you're back in Build (AC-M20-29).
          const oneRow = ['test', 'result-pass', 'result-fail', 'replay', 'replay-fail', 'fix', 'fix-physics'].includes(state);
          const high = oneRow ? (TOP_BAR[vp.name] > 100 ? 56 : 46) : TOP_BAR[vp.name];
          expect(Math.abs(bar2.rect.height - high), `${state}: the top bar is ${bar2.rect.height} px`).toBeLessThanOrEqual(0.5);
          barsSeen++;
        }
      });
      expect(checked, 'buttons checked').toBeGreaterThan(300);
      expect(barsSeen, 'the top bar was measured in the Build-side states').toBeGreaterThan(15);
      expect(Object.keys(heights).length, 'the bottom band was measured in five states').toBe(5);
    });
  });
}

for (const vp of [V_LAPTOP, V_IPAD] as Viewport[]) {
  test.describe(`${vp.name} room`, () => {
    test.use({ hasTouch: vp.touch });

    test(`AC-M14-34: ${vp.name}: in the widest state (four hints revealed, Force Analysis on), the toolbar keeps two rows inside its edge, with room between each row's two groups`, async ({ page }) => {
      test.setTimeout(60_000);
      await openAt(page, build.url(), vp.size, 'first-crossing');
      await revealTo(page, 4);
      await byTestId(page, 'analysis-toggle').click();
      await expect(byTestId(page, 'analysis-bar')).toBeVisible();
      await expect(byTestId(page, 'hint-button')).toHaveText('No more hints');
      // Revised 2026-12-09 (M14e1 build; the user agreed): read a button that is off (the Build tool is on, so its border is grape).
      const [restyled] = await factsOf(page, '[data-testid="left-rail-toggle"]'); // M23 revision (AC-M23-78): the toolbar's have no outline
      expect(restyled.style.borderTop, 'fixture check: restyled (M14e1)').toBe('2px solid rgb(30, 27, 46)');
      const { right, rows } = await toolbarRows(page);
      expect(rows.length, 'two rows').toBe(2);
      // M20a revision: the right-hand group ends at the edge, and the room is in the middle (AC-M20-19).
      for (const [i, r] of rows.entries()) expect(r.right, `row ${i + 1} ends at ${r.right}, the toolbar at ${right}`).toBeLessThanOrEqual(right + 0.5);
      const at = async (sel: string) => (await page.locator(sel).boundingBox())!;
      const [help, hud] = [await at('[data-testid="help-button"]'), await at('.hud')];
      expect(help.x - hud.x - hud.width, 'M23 revision (AC-M23-77, 79): room between the first row’s groups').toBeGreaterThanOrEqual(20);
    });
  });
}

test.describe('iPad touch', () => {
  test.use({ hasTouch: true, deviceScaleFactor: 2 });

  test('AC-M14-34: on the iPad every visible control, in every state, is at least 44 x 44 px, inside the viewport and the topmost element at its centre', async ({ page }) => {
    test.setTimeout(90_000);
    let checked = 0;
    let reachable = 0;
    await walkAll(page, build.url(), V_IPAD.size, async (state: StateName) => {
      // Revised 2026-12-09 (M14e1 build; the user agreed): read a button that is off and not a main action (those borders are grape).
      const [restyled] = await factsOf(page, '#ui button:not(.level-tile):not([aria-pressed="true"]):not(.primary):not(.toolbar button)'); // Revised 2026-12-24 (the View button; the user agreed): only Clear has no outline
      expect(restyled.style.borderTop, `${state}: fixture check: restyled (M14e1)`).toBe('2px solid rgb(30, 27, 46)');
      // Behind a dialog's dim the screen's controls can't be reached (that is what the dim is for): there, only the dialog's own.
      const modal = state === 'clear-dialog' ? 'clear-confirm' : state === 'hint-dialog' ? 'hint-confirm' : null;
      const sel = modal ? `[data-testid="${modal}"] button` : state === 'menu' || state === 'level-select' ? '#ui .screen:not([hidden]) button' : '#ui button, #ui select';
      const controls = await page.evaluate((q) => {
        const out: { id: string; x: number; y: number; w: number; h: number; scrolledOut: boolean; topmost: boolean }[] = [];
        for (const el of Array.from(document.querySelectorAll<HTMLElement>(q))) {
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0 || getComputedStyle(el).visibility === 'hidden') continue;
          const cx = r.x + r.width / 2;
          const cy = r.y + r.height / 2;
          // A control inside a scrolling panel that is scrolled out of the panel's view isn't on screen to be tapped.
          let scrolledOut = false;
          for (let p = el.parentElement; p && !scrolledOut; p = p.parentElement) {
            const cs = getComputedStyle(p);
            if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
            const pr = p.getBoundingClientRect();
            scrolledOut = cx < pr.left || cx > pr.right || cy < pr.top || cy > pr.bottom;
          }
          const top = document.elementFromPoint(cx, cy);
          out.push({ id: el.getAttribute('data-testid') ?? (el.textContent ?? '').trim(), x: r.x, y: r.y, w: r.width, h: r.height, scrolledOut, topmost: !!top && (top === el || el.contains(top)) });
        }
        return out;
      }, sel);
      for (const c of controls) {
        checked++;
        const where = `${state}: ${c.id}`;
        expect(c.w, `${where} width`).toBeGreaterThanOrEqual(43.5);
        expect(c.h, `${where} height`).toBeGreaterThanOrEqual(43.5);
        if (c.scrolledOut) continue;
        reachable++;
        expect(c.x, `${where} left`).toBeGreaterThanOrEqual(-0.5);
        expect(c.y, `${where} top`).toBeGreaterThanOrEqual(-0.5);
        expect(c.x + c.w, `${where} right`).toBeLessThanOrEqual(V_IPAD.size.width + 0.5);
        expect(c.y + c.h, `${where} bottom`).toBeLessThanOrEqual(V_IPAD.size.height + 0.5);
        expect(c.topmost, `${where} is the topmost element at its centre`).toBe(true);
      }
    });
    expect(checked, 'controls checked').toBeGreaterThan(250);
    expect(reachable, 'controls on screen').toBeGreaterThan(250);
  });
});
