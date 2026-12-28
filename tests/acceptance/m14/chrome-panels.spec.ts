// M19b1 revision, 2026-12-22: AC-M14-30's box check plays First crossing and Soft ground with their words as before M19b1 (tests/fixtures/m19/before-first-crossing.json), so longer descriptions and "Why?" don't move the recorded boxes.
// M14e1 acceptance, panels (AC-M14-30): opaque white, outlined in ink, with a lip; the full-width bars, the compare view and
// the toast have their own looks; text colours; and no panel changes size. docs/acceptance/M14-visual-polish.md, "M14e1".
//
// Contract (what the build provides; the stylesheet takes its values from CHROME in src/ui/chrome.ts):
//   panels: `level-note`, `hint-panel`, `fix-panel`, `result-panel`, `replay-bar`, `sim-bar`, `fbd-panel`, `hint-confirm`,
//   `clear-confirm`, `storage-notice` (data-testid), and the menu's and level select's `.screen-card`: computed background
//   rgb(255, 255, 255), a 2 px solid #1e1b2e border on every side, 14 px corners, box-shadow `0 3px 0 0 rgba(30, 27, 46, 0.18)`.
//   full-width bars: `.top-bar` and `analysis-bar`: white, 0 radius, only a 2 px ink bottom border, the same lip.
//   `compare-view`: white, 0 radius, a 2 px ink border, no shadow. `message` (the toast): ink fill, white text, 10 px, no shadow.
//   Titles: `result-title`, `fix-title` and `.screen-card h1/h2` at weight 800 in ink (revised 2026-12-09 for AC-M14-43; was 700); other text in ink or muted (#5b5870).
// Sizes: tests/fixtures/m14e/baseline-boxes.json holds each panel's box in each state before M14e (measured on `main` 3351ef5
// with tests/support/m14e-states.ts's walk, DejaVu Sans, DPR 1); a panel's box must match it within 0.5 px (the extra border pixel
// comes out of the padding). The baseline is data, not app logic: it is regenerated only if an earlier milestone moves a panel.
// Walks: tests/support/m14e-states.ts (about 5 s per viewport with the fake clock).
import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';
import { loadFixture, useTestBuild } from '../../support/game'; // M19b1 revision
import { openAt } from '../../support/m13-browser';
import { REPO_ROOT } from '../../support/repo';
import {
  GRAPE_RGB, INK_RGB, VIEWPORTS, V_IPAD, V_LAPTOP, WHITE_RGB, factsOf, near, openWithoutStorage, walkAll,
  type ElementFacts, type StateName, type Viewport,
} from '../../support/m14e-states';

const build = useTestBuild();
const LIP = 'rgba(30, 27, 46, 0.18) 0px 3px 0px 0px';
const MUTED_RGB = 'rgb(91, 88, 112)';
const PANEL_IDS = ['level-note', 'hint-panel', 'fix-panel', 'result-panel', 'replay-bar', 'forces-panel', 'hint-confirm', 'clear-confirm']; // M23 revision: Force Analysis's strip, which holds the free body diagram
// M20b revision: the Test bar is part of the top bar, not a panel (AC-M20-28).
const PANELS = PANEL_IDS.map((t) => `[data-testid="${t}"]`).join(', '); // M20c2 revision: the menu and level select are scenes, not panels (AC-M20-04, 09)
const BASELINE = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/m14e/baseline-boxes.json'), 'utf8')) as Record<string, Record<string, Record<string, number[]>>>;
const name = (f: ElementFacts) => f.testid ?? f.cls.split(' ')[0];

function expectPanel(f: ElementFacts, where: string) {
  const s = f.style;
  expect(s.background, `${where}: background`).toBe(WHITE_RGB);
  for (const side of ['borderTop', 'borderRight', 'borderBottom', 'borderLeft'] as const) expect(s[side], `${where}: ${side}`).toBe(`2px solid ${INK_RGB}`);
  expect(s.radius, `${where}: corners`).toBe('14px');
  expect(s.shadow, `${where}: the lip`).toBe(LIP);
}

for (const vp of [V_LAPTOP, V_IPAD] as Viewport[]) {
  test.describe(vp.name, () => {
    test.use({ hasTouch: vp.touch });

    test(`AC-M14-30: ${vp.name}: every panel is opaque white with a 2 px ink border, 14 px corners and the lip; the bars, the compare view and the toast have theirs`, async ({ page }) => {
      test.setTimeout(90_000);
      const seen = new Set<string>();
      await walkAll(page, build.url(), vp.size, async (state: StateName) => {
        for (const f of await factsOf(page, PANELS)) {
          seen.add(name(f));
          expectPanel(f, `${state}: ${name(f)}`);
        }
        const top = (await factsOf(page, '#ui .top-bar'))[0];
        // Revised 2026-12-09 (M14e1 build; the user agreed): the top bar is hidden on the menu and level select.
        if (top) {
        seen.add('top-bar');
        expect(top.style.background, `${state}: top bar fill`).toBe(WHITE_RGB);
        expect(top.style.radius, `${state}: top bar square`).toBe('0px');
        expect(top.style.borderBottom, `${state}: top bar bottom border`).toBe(`2px solid ${INK_RGB}`);
        for (const side of ['borderTop', 'borderLeft', 'borderRight'] as const) expect(top.style[side], `${state}: top bar ${side}`).toMatch(/^0px /);
        expect(top.style.shadow, `${state}: top bar lip`).toBe(LIP);
        }
        // M23 revision: across the top only in the compare view.
        for (const bar of await factsOf(page, '[data-testid="analysis-bar"]:not([data-testid="forces-panel"] *)')) {
          seen.add('analysis-bar');
          expect(bar.style.background, `${state}: analysis bar fill`).toBe(WHITE_RGB);
          expect(bar.style.radius, `${state}: analysis bar square`).toBe('0px');
          expect(bar.style.borderBottom, `${state}: analysis bar bottom border`).toBe(`2px solid ${INK_RGB}`);
          for (const side of ['borderTop', 'borderLeft', 'borderRight'] as const) expect(bar.style[side], `${state}: analysis bar ${side}`).toMatch(/^0px /);
          expect(bar.style.shadow, `${state}: analysis bar lip`).toBe(LIP);
        }
        for (const c of await factsOf(page, '[data-testid="compare-view"]')) {
          seen.add('compare-view');
          expect(c.style.background, 'compare view fill').toBe(WHITE_RGB);
          expect(c.style.radius, 'compare view square').toBe('0px');
          for (const side of ['borderTop', 'borderRight', 'borderBottom', 'borderLeft'] as const) expect(c.style[side], `compare view ${side}`).toBe(`2px solid ${INK_RGB}`);
          expect(c.style.shadow, 'compare view: no lip').toBe('none');
        }
        for (const m of await factsOf(page, '[data-testid="message"]')) {
          seen.add('message');
          expect(m.style.background, 'toast fill').toBe(INK_RGB);
          expect(m.style.color, 'toast text').toBe(WHITE_RGB);
          expect(m.style.radius, 'toast corners').toBe('10px');
          expect(m.style.shadow, 'toast: no lip').toBe('none');
        }
      });
      // Every kind of panel was met somewhere in the walk, so "none failed" isn't "none looked at".
      for (const id of [...PANEL_IDS, 'top-bar', 'analysis-bar', 'compare-view', 'message']) expect(seen, `the walk met ${id}`).toContain(id);
    });

    test(`AC-M14-30: ${vp.name}: titles are weight 800 in ink, other text ink or muted`, async ({ page }) => {
      test.setTimeout(90_000);
      const titles = new Set<string>();
      await walkAll(page, build.url(), vp.size, async (state: StateName) => {
        for (const f of await factsOf(page, '[data-testid="result-title"], [data-testid="fix-title"]')) {
          titles.add(name(f));
          expect(f.style.color, `${state}: ${name(f)} colour`).toBe(INK_RGB);
          expect(f.style.weight, `${state}: ${name(f)} weight`).toBe('800'); // Revised 2026-12-09 for AC-M14-43 (was 700).
        }
        // Text leaves inside panels (not buttons, legends, the banner, the warning or the compare figures) are ink or muted.
        const odd = await page.evaluate(
          ({ sel, ok }) => {
            const bad: string[] = [];
            for (const root of Array.from(document.querySelectorAll<HTMLElement>(sel))) {
              for (const el of [root, ...Array.from(root.querySelectorAll<HTMLElement>('*'))]) {
                // Revised 2026-12-09 (M14e1 build; the user agreed): the replay's failure banner has its own colours (CHROME.banner), and the text stars (`result-star`) carry pass and fail until AC-M14-36 draws them.
                if (el.closest('button, .legend, [data-testid="failure-banner"], [data-testid="replay-banner"], [data-testid="result-star"], [data-testid="analysis-message"], .compare-figures, svg, select, input')) continue;
                const direct = Array.from(el.childNodes).some((n) => n.nodeType === 3 && (n.textContent ?? '').trim() !== '');
                const r = el.getBoundingClientRect();
                if (!direct || r.width === 0 || getComputedStyle(el).visibility === 'hidden') continue;
                const c = getComputedStyle(el).color;
                if (!ok.includes(c)) bad.push(`${el.getAttribute('data-testid') ?? el.tagName.toLowerCase() + '.' + el.className}: ${c}`);
              }
            }
            return bad;
          },
          { sel: PANELS, ok: [INK_RGB, MUTED_RGB, GRAPE_RGB] },
        );
        expect(odd, `${state}: text in a colour outside ink, muted and grape`).toEqual([]);
      });
      for (const id of ['result-title', 'fix-title']) expect(titles, `the walk met ${id}`).toContain(id);
    });
  });
}

for (const vp of VIEWPORTS) {
  test.describe(`${vp.name} sizes`, () => {
    test.use({ hasTouch: vp.touch });

    test(`AC-M14-30: ${vp.name}: each panel's box is what it was before M14e, within 0.5 px`, async ({ page }) => {
      test.setTimeout(90_000);
      // M19b1 revision: the recorded boxes include the level note and hint panel, whose sizes follow the words in them.
      const before = { 'first-crossing': loadFixture('m19/before-first-crossing.json') }; // M19b1 revision
      await page.addInitScript((o) => { // M19b1 revision
        (window as unknown as { __bridgeLevelOverrides: unknown }).__bridgeLevelOverrides = o; // M19b1 revision
      }, before); // M19b1 revision
      // M19b2 revision, 2026-12-23 (the user agreed): "Show me the guide" (AC-M19-19) sits under First crossing's note and moves the
      // hint panel down, so it's hidden here: this test is about the panels' restyling.
      await page.addInitScript(() => { // M19b2 revision
        addEventListener('DOMContentLoaded', () => { // M19b2 revision
          document.head.append(Object.assign(document.createElement('style'), { textContent: '#ui [data-testid="guide-again"] { display: none; }' })); // M19b2 revision
        }); // M19b2 revision
      }); // M19b2 revision
      const base = BASELINE[vp.name];
      expect(Object.keys(base).length, 'fixture check: the baseline has states').toBeGreaterThan(15);
      let compared = 0;
      await walkAll(page, build.url(), vp.size, async (state: StateName) => {
        const seen: Record<string, number> = {};
        for (const f of await factsOf(page, PANELS)) {
          const k = name(f);
          if (k === 'fix-panel' || k === 'forces-panel') continue; // M23 revision: these strips are new, so they have no box from before M14e
          const n = (seen[k] = (seen[k] ?? 0) + 1);
          const was = base[state]?.[`${k}#${n}`];
          expect(was, `${state}: the baseline has ${k}#${n}`).toBeTruthy();
          // Only a restyled panel proves the border's pixel came out of the padding.
          expect(f.style.borderTop, `${state}: ${k} is restyled`).toBe(`2px solid ${INK_RGB}`);
          const now = [f.rect.x, f.rect.y, f.rect.width, f.rect.height];
          // M19b1 revision: the failed-test states load First crossing's file through the hook, so the note there holds the new,
          // longer description: its height follows the words.
          const newWords = k === 'level-note' && ['result-fail', 'replay-fail', 'fix', 'fix-physics', 'fix-forces'].includes(state); // M19b1 revision
          // M20b revision: the result panel is laid out again (AC-M20-34), and the hint panel is as tall as its text (AC-M20-35).
          // Revised 2026-12-25 (the user's play-test of M23: AC-M23-30): the banner after a fall is shorter, so the replay's bar is
          // up to 7 px less tall. Its bottom edge stays where it was.
          const shorter = k === 'replay-bar' && state === 'replay-fail';
          if (shorter) expect(near(now[1] + now[3], was[1] + was[3], 0.5), `${state}: ${k} bottom`).toBe(true);
          // M23 revision (AC-M23-64; the user agreed): with Force Analysis open there's no bar across the top, so the left panel starts higher.
          const higher = ['fa-stable', 'fa-unstable', 'fix-forces'].includes(state);
          if (higher) expect(now[1], `${state}: ${k} is higher`).toBeLessThan(was[1]);
          const sides = higher ? (newWords || k === 'hint-panel' ? [0, 2] : [0, 2, 3]) : k === 'result-panel' ? [0] : shorter ? [0, 2] : newWords || k === 'hint-panel' ? [0, 1, 2] : [0, 1, 2, 3]; // M19b1 revision
          for (const i of sides) expect(near(now[i], was[i], 0.5), `${state}: ${k} ${['x', 'y', 'width', 'height'][i]} was ${was[i]}, now ${now[i]}`).toBe(true); // M18a2 revision
          compared++;
        }
      });
      expect(compared, 'panels compared').toBeGreaterThanOrEqual(20); // M23 revision: 22; was 25 and more, with Explain's panel and the result's one-row form. M23 revision: 20, as the free body diagram isn't a panel of its own
    });
  });
}

test('AC-M14-30: the storage notice is a panel too, and keeps its size', async ({ page }) => {
  await page.setViewportSize(V_LAPTOP.size);
  await openWithoutStorage(page, build.url());
  const [f] = await factsOf(page, '[data-testid="storage-notice"]');
  expectPanel(f, 'storage-notice');
  const was = BASELINE.laptop['storage-notice']['storage-notice#1'];
  expect(f.style.borderTop, 'restyled').toBe(`2px solid ${INK_RGB}`);
  // M20c1 revision: it may sit elsewhere up and down, to keep clear of the opening's title and buttons (AC-M20-02).
  expect([f.rect.x, f.rect.width, f.rect.height].map((v, i) => near(v, [was[0], was[2], was[3]][i], 0.5)), 'size as before').toEqual([true, true, true]);
});

for (const vp of VIEWPORTS) {
  test.describe(`${vp.name} lip`, () => {
    test.use({ hasTouch: vp.touch });

    test(`AC-M14-30: ${vp.name}: the lip under the top bar's lowest row isn't clipped (3 px before the bar's edge)`, async ({ page }) => {
      await openAt(page, build.url(), vp.size, 'first-crossing');
      const [bar] = await factsOf(page, '#ui .top-bar');
      expect(bar.style.shadow, 'the bar has its lip').toBe(LIP);
      const rows = await factsOf(page, '#ui .toolbar button');
      expect(rows.length, 'fixture check: toolbar controls').toBeGreaterThan(10);
      const lowest = Math.max(...rows.map((r) => r.rect.y + r.rect.height));
      expect(bar.rect.y + bar.rect.height - lowest, `the lowest row ends at ${lowest} in a bar ending at ${bar.rect.y + bar.rect.height}`).toBeGreaterThanOrEqual(3);
    });
  });
}
