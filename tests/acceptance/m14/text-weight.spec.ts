// M14e2 acceptance, firmer text (AC-M14-43, added 2026-12-09 after the M14e1 play-test). docs/acceptance/M14-visual-polish.md.
//
// Contract: titles (`result-title`, `result-level`, `result-status`, `fix-title`, `level-title`, the menu's and level select's `.screen-card h1`
// and `h2`) have a computed font-weight of 800; every other visible piece of text in #ui has a computed weight of at least 500
// (500, or 600 where it was 600 before; emphasis may be heavier). Computed weights are CSS values, so they don't depend on the
// pinned test font (DejaVu Sans, which draws 500 as Book and 800 as Bold). Sizes are AC-M14-30, 34 and 35's checks, unchanged.
// Walks: tests/support/m14e-states.ts (about 5 s per viewport with the fake clock).
import { expect, test } from '@playwright/test';
import { useTestBuild } from '../../support/game';
import { VIEWPORTS, factsOf, walkAll, type StateName, type Viewport } from '../../support/m14e-states';

const build = useTestBuild();
const TITLES = '[data-testid="result-title"], [data-testid="result-level"], [data-testid="result-status"], [data-testid="fix-title"], [data-testid="level-title"]'; // M20c2 revision: the menu's and level select's titles are cream letters with a dark edge (AC-M20-04, 14)

for (const vp of VIEWPORTS as Viewport[]) {
  test.describe(vp.name, () => {
    test.use({ hasTouch: vp.touch });

    test(`AC-M14-43: ${vp.name}: titles are weight 800; no other text in #ui is lighter than 500`, async ({ page }) => {
      test.setTimeout(90_000);
      const titles = new Set<string>();
      let scanned = 0;
      await walkAll(page, build.url(), vp.size, async (state: StateName) => {
        for (const f of await factsOf(page, TITLES)) {
          const id = f.testid ?? `${f.tag}.${f.cls}`;
          titles.add(id);
          expect(f.style.weight, `${state}: ${id} ("${f.text.slice(0, 30)}") weight`).toBe('800');
        }
        const found = await page.evaluate(() => {
          const light: string[] = [];
          let n = 0;
          for (const el of Array.from(document.querySelectorAll<HTMLElement>('#ui *'))) {
            const direct = Array.from(el.childNodes).some((c) => c.nodeType === 3 && (c.textContent ?? '').trim() !== '');
            if (!direct) continue;
            const r = el.getBoundingClientRect();
            const cs = getComputedStyle(el);
            if (r.width === 0 || r.height === 0 || cs.visibility === 'hidden' || cs.display === 'none') continue;
            n++;
            if (Number(cs.fontWeight) < 500) light.push(`${el.getAttribute('data-testid') ?? el.tagName.toLowerCase() + '.' + el.className}: ${cs.fontWeight} "${(el.textContent ?? '').trim().slice(0, 30)}"`);
          }
          return { light, n };
        });
        expect(found.light, `${state}: text lighter than 500`).toEqual([]);
        scanned += found.n;
      });
      for (const id of ['result-level', 'result-status', 'level-title', 'fix-title']) expect(titles, `the walk met ${id}`).toContain(id);
      expect(scanned, 'text elements scanned').toBeGreaterThan(100);
    });
  });
}
