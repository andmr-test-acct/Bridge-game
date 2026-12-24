// M19a revision (slice 2), 2026-12-22: AC-M14-33: the Delete button is gone, so its recorded tooltip is skipped (AC-M19-03).
// M14e1 acceptance, icons in the browser (AC-M14-33's [Browser] part). docs/acceptance/M14-visual-polish.md, "M14e1".
//
// Contract (src/ui/chrome.ts icon(name, px), used by the toolbar, replay bar, result panel, explanation, hint panel and screens):
//   an icon is `<svg data-icon="NAME" aria-hidden="true" width=px height=px viewBox="0 0 24 24" fill="none" stroke="currentColor"
//   stroke-width="2" stroke-linecap="round" stroke-linejoin="round">`; 14 px inside `.toolbar` (both pointers), 16 px elsewhere;
//   4 px between the icon and the words (the icon after the words for replay-step-forward, replay-next-mark, result-next, hint-more).
//   The accessible name is the words alone; the collapsed rail tab has no words and `aria-label` "Show the level note and hints".
//   No visible control, locked tile's star row or the key line has a character in U+2190-U+2BFF, U+2039, U+203A, U+1F300-U+1FAFF
//   (a tile's star row of ★ ☆ stays until AC-M14-36; "★★ at $X or less" and "Slow-mo ¼×" stay).
//   Every `title` tooltip is unchanged (tests/fixtures/m14e/titles.json: each control's title per state before M14e, read from the
//   app on `main` 3351ef5), except the hint button's, which AC-M14-35 changes.
import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { REPO_ROOT } from '../../support/repo';
import { V_IPAD, V_LAPTOP, walkAll, type StateName, type Viewport } from '../../support/m14e-states';

const build = useTestBuild();
const TITLES = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/m14e/titles.json'), 'utf8')) as Record<string, Record<string, string>>;
const GLYPHS = /[←-⯿‹›\u{1F300}-\u{1FAFF}]/u;

/** testid -> [icon, side of the words]; the words are the accessible name. */
const TABLE: Record<string, { icon: string; words: string; after?: boolean }> = {
  'levels-button': { icon: 'chevron-left', words: 'Levels' }, // M20a revision: was 'menu'
  undo: { icon: 'undo', words: 'Undo' }, // M20a revision
  redo: { icon: 'redo', words: 'Redo' }, // M20a revision
  'fit-view': { icon: 'fit', words: 'Fit view' }, // M20a revision
  'cancel-placement': { icon: 'close', words: 'Cancel' },
  'compare-close': { icon: 'close', words: 'Close' },
  'card-close': { icon: 'close', words: 'Close' },
  'replay-close': { icon: 'close', words: 'Result' },
  'test-start': { icon: 'play', words: 'Test' },
  'replay-play': { icon: 'play', words: 'Play' },
  'replay-step-forward': { icon: 'step-forward', words: 'Step', after: true },
  'replay-step-back': { icon: 'step-back', words: 'Step' },
  'sim-pause': { icon: 'pause', words: 'Pause' }, // M20b revision: 'sim-play' is the same button, paused (AC-M20-30)
  'replay-pause': { icon: 'pause', words: 'Pause' },
  'replay-prev-mark': { icon: 'mark-prev', words: 'Mark' },
  'replay-next-mark': { icon: 'mark-next', words: 'Mark', after: true },
  'replay-jump-failure': { icon: 'warning', words: 'Failure' },
  'result-replay': { icon: 'replay', words: 'Replay' },
  'result-next': { icon: 'arrow-right', words: 'Next level: .+', after: true }, // M20b revision
  'level-select-back': { icon: 'arrow-left', words: 'Menu' },
  'hint-more': { icon: 'chevron-down', words: 'More below', after: true },
};

interface IconFacts {
  found: boolean;
  count: number;
  icon: string | null;
  ariaHidden: string | null;
  size: [number, number];
  attrs: Record<string, string | null>;
  inToolbar: boolean;
  words: string;
  name: string | null;
  gap: number | null;
  after: boolean | null;
}

/** What the page shows for one control's icon: its size, its words, and the gap between the two (words measured from the first letter). */
function iconFacts(page: Page, id: string): Promise<IconFacts> {
  return page.evaluate((tid) => {
    const el = document.querySelector<HTMLElement>(`[data-testid="${tid}"]`);
    // Revised 2026-12-09 (M14e1 build; the user agreed): found only when visible. A hidden control (Cancel in Build, AC-M13-03) has no accessible name.
    if (!el || el.getBoundingClientRect().width === 0 || getComputedStyle(el).visibility === 'hidden') return { found: false } as IconFacts;
    const svgs = Array.from(el.querySelectorAll<SVGElement>('svg[data-icon]'));
    const svg = svgs[0];
    const out: IconFacts = { found: true, count: svgs.length, icon: svg?.getAttribute('data-icon') ?? null, ariaHidden: svg?.getAttribute('aria-hidden') ?? null, size: [0, 0], attrs: {}, inToolbar: !!el.closest('.top-bar') /* M20b revision: the Test bar's too */, words: '', name: el.getAttribute('aria-label'), gap: null, after: null };
    for (const a of ['viewBox', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin']) out.attrs[a] = svg?.getAttribute(a) ?? null;
    if (svg) {
      const r = svg.getBoundingClientRect();
      out.size = [r.width, r.height];
    }
    // The words: the control's text without the icon, as the user reads it.
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    for (let n = walker.nextNode(); n; n = walker.nextNode()) if ((n.textContent ?? '').trim()) nodes.push(n as Text);
    out.words = nodes.map((n) => (n.textContent ?? '').trim()).join(' ');
    if (svg && nodes.length) {
      const node = nodes[0];
      const first = (node.textContent ?? '').search(/\S/);
      const last = (node.textContent ?? '').trimEnd().length;
      const range = document.createRange();
      range.setStart(node, first);
      range.setEnd(node, last);
      const t = range.getBoundingClientRect();
      const s = svg.getBoundingClientRect();
      out.after = s.left >= t.right - 0.5;
      out.gap = out.after ? s.left - t.right : t.left - s.right;
    }
    return out;
  }, id);
}

for (const vp of [V_LAPTOP, V_IPAD] as Viewport[]) {
  test.describe(vp.name, () => {
    test.use({ hasTouch: vp.touch });

    test(`AC-M14-33: ${vp.name}: no control's text, locked tile's star row or the key line holds a glyph or emoji`, async ({ page }) => {
      test.setTimeout(60_000);
      let scanned = 0;
      let locked = 0;
      let key = 0;
      await walkAll(page, build.url(), vp.size, async (state: StateName) => {
        const found = await page.evaluate((src) => {
          const re = new RegExp(src, 'u');
          const bad: string[] = [];
          const seen = { controls: 0, locked: 0, key: 0 };
          const shown = (el: Element) => (el as HTMLElement).getBoundingClientRect().width > 0 && getComputedStyle(el).visibility !== 'hidden';
          for (const el of Array.from(document.querySelectorAll<HTMLElement>('#ui button:not(.level-tile), #ui select, #ui [role="button"]'))) {
            if (!shown(el)) continue;
            seen.controls++;
            const t = el.textContent ?? '';
            if (re.test(t)) bad.push(`${el.getAttribute('data-testid') ?? el.className}: "${t.trim().slice(0, 30)}"`);
          }
          for (const el of Array.from(document.querySelectorAll<HTMLElement>('[data-testid="level-tile"][data-locked="true"], [data-testid="level-select-key"]'))) { // M20c2 revision: the whole locked card
            if (!shown(el)) continue;
            if (el.matches('[data-testid="level-select-key"]')) seen.key++;
            else seen.locked++;
            if (re.test(el.textContent ?? '')) bad.push(`${el.getAttribute('data-testid') ?? el.className}: "${(el.textContent ?? '').trim().slice(0, 30)}"`);
          }
          return { bad, seen };
        }, GLYPHS.source);
        expect(found.bad, `${state}: controls with a glyph in their text`).toEqual([]);
        scanned += found.seen.controls;
        locked += found.seen.locked;
        key += found.seen.key;
      });
      expect(scanned, 'controls scanned').toBeGreaterThan(100);
      expect(locked, 'locked tiles scanned').toBeGreaterThan(0);
      expect(key, 'the key line was scanned').toBeGreaterThan(0);
    });

    test(`AC-M14-33: ${vp.name}: each control has its icon (14 px in the toolbar, 16 px elsewhere, 4 px from the words), is named by its words alone, and keeps its tooltip`, async ({ page }) => {
      test.setTimeout(60_000);
      const met = new Set<string>();
      await walkAll(page, build.url(), vp.size, async (state: StateName) => {
        for (const [id, want] of Object.entries(TABLE)) {
          const f = await iconFacts(page, id);
          if (!f.found) continue;
          const where = `${state}: ${id}`;
          met.add(id);
          expect(f.count, `${where}: one icon`).toBe(1);
          expect(f.icon, `${where}: icon`).toBe(want.icon);
          expect(f.ariaHidden, `${where}: aria-hidden`).toBe('true');
          const px = f.inToolbar ? 14 : 16;
          expect(f.size, `${where}: ${px} px`).toEqual([px, px]);
          expect(f.attrs, `${where}: stroke icon on a 24 grid`).toEqual({ viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
          expect(f.words, `${where}: words`).toMatch(new RegExp(`^${want.words === 'Levels' ? '(Levels|Menu)' : want.words}$`));
          expect(f.after, `${where}: icon ${want.after ? 'after' : 'before'} the words`).toBe(!!want.after);
          expect(Math.abs((f.gap ?? 0) - 4), `${where}: gap ${f.gap} to the words`).toBeLessThanOrEqual(0.5);
          await expect(byTestId(page, id).first(), `${where}: accessible name`).toHaveAccessibleName(f.words);
        }
        // Tooltips are unchanged (the hint button's title is AC-M14-35's).
        for (const [id, title] of Object.entries(TITLES[state] ?? {})) {
          if (id === 'hint-button' || id === 'delete' || id === 'grid-size') continue; /* Revised 2026-12-24 (the View button; the user agreed): its new title is AC-M20-22's */ // M19a revision: no Delete button
          if (id === 'sim-play' || (id.startsWith('sim-') && state !== 'test')) continue; // M20b revision: one button with Pause; they go once the result is up
          // Revised 2026-12-09 (M14e1 build; the user agreed): titles.json kept the last control per id, so read the last.
          const now = await byTestId(page, id).last().getAttribute('title');
          expect(now, `${state}: title of ${id}`).toBe(title);
        }
      });
      for (const id of Object.keys(TABLE)) expect(met, `the walk met ${id}`).toContain(id);
    });

    test(`AC-M14-33: ${vp.name}: the rail tab, The physics, the level-select key and a locked tile use icons`, async ({ page }) => {
      test.setTimeout(60_000);
      const seen: string[] = [];
      await walkAll(page, build.url(), vp.size, async (state: StateName) => {
        if (state === 'build') {
          const f = await iconFacts(page, 'left-rail-toggle');
          // First crossing's level note is shown at the start: the open tab says "Hide" with a left chevron.
          if (f.found) {
            expect([f.icon, f.words, f.size], 'the open rail tab').toEqual(['chevron-left', 'Hide', [f.inToolbar ? 14 : 16, f.inToolbar ? 14 : 16]]);
            seen.push('tab-open');
          }
        }
        if (state === 'rail-collapsed') {
          const f = await iconFacts(page, 'left-rail-toggle');
          expect([f.icon, f.words], 'the collapsed tab: a chevron and no words').toEqual(['chevron-right', '']);
          await expect(byTestId(page, 'left-rail-toggle')).toHaveAttribute('aria-label', 'Show the level note and hints');
          await expect(byTestId(page, 'left-rail-toggle')).toHaveAccessibleName('Show the level note and hints');
          seen.push('tab-collapsed');
        }
        if (state === 'explain' || state === 'explain-open') {
          const f = await iconFacts(page, 'card-physics-toggle');
          expect(f.icon, `${state}: The physics`).toBe(state === 'explain' ? 'chevron-right' : 'chevron-down');
          expect(f.words, 'words').toBe('The physics');
          expect(f.size, 'size').toEqual([16, 16]);
          seen.push(state);
        }
        if (state === 'level-select') {
          const key = await iconFacts(page, 'level-select-key');
          expect(key.icon, 'the key line').toBe('star-half');
          expect(key.words, 'the key line keeps its words').toBe('Earned with help: pass on your own to fill it in.');
          const lock = await page.locator('[data-testid="level-tile"][data-locked="true"] svg[data-icon="lock"]').count(); // M20c2 revision
          expect(lock, 'a locked tile shows the lock icon').toBeGreaterThan(0);
          seen.push('level-select');
        }
      });
      expect(seen.sort(), 'every part was checked').toEqual(['explain', 'explain-open', 'level-select', 'tab-collapsed', 'tab-open']);
    });
  });
}
