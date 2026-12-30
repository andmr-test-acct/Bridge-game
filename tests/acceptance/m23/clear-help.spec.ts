// Help's new words on the sheet (AC-M23-57, 61): they fit, on every tab, in a sheet of one size. The words are clear-help.test.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { MAIN_IDS } from '../../support/hook-m20';
import { expectTouchable } from '../../support/touch';
import { savedRecord } from '../m17/support/engineer';
import { contextOf, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, press, type View } from '../m20/support/toolbar';
import { CLEAR } from './support/clear';
import { box, inside, openLevelAs } from './support/page';
import { say, WORDS } from './support/words';

const build = useTestBuild();
// M30 revision (AC-M30-01): Reading the forces takes Demos' place.
const TABS = ['build', 'materials', 'buttons', 'forces'] as const;
const items = (page: Page) => byTestId(page, 'help-item').evaluateAll((all) => all.map((e) => (e as HTMLElement).innerText.replace(/\s+/g, ' ').trim()));
const { change, piers, steel, select } = CLEAR.help;

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW] as readonly View[])
  test.describe(view.name, () => {
    test.use({ ...contextOf(view), deviceScaleFactor: 1 });

    test(`AC-M23-57: ${view.name}: with everything open, no tab scrolls or cuts anything off, and the sheet is one size; it says "${view.touch ? 'tap' : 'click'}"`, async ({ page }) => {
      const all = Object.fromEntries(MAIN_IDS.map((id) => [id, savedRecord(1, null)]));
      await openLevelAs(page, build.url(), view, 'stone-arch', { levels: all, seen: 'stone-arch' });
      await press(page, view, 'help-button');
      const texts: Record<string, string[]> = {};
      const sizes: Record<string, number[]> = {};
      for (const tab of TABS) {
        await press(page, view, `help-${tab}`);
        texts[tab] = await items(page);
        const b = await box(page, 'help');
        sizes[tab] = [b.x, b.y, b.width, b.height];
        expect(inside(b, { x: 0, y: 0, ...view.size }), `${tab}: on the screen`).toBe(true);
        const faults = await byTestId(page, 'help').evaluate((sheet) => {
          const out: string[] = [];
          for (const e of [sheet, ...sheet.querySelectorAll('section, [data-testid="help-item"]')]) if (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1) out.push(`${e.getAttribute('data-testid') ?? e.tagName} scrolls`);
          const s = sheet.getBoundingClientRect();
          const boxes = [...sheet.querySelectorAll('[data-testid="help-item"]')].map((e) => e.getBoundingClientRect());
          boxes.forEach((r, i) => {
            if (r.bottom > s.bottom + 1 || r.right > s.right + 1) out.push(`item ${i + 1} sticks out`);
            boxes.slice(i + 1).forEach((q, j) => {
              if (r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1) out.push(`items ${i + 1} and ${i + j + 2} overlap`);
            });
          });
          return out;
        });
        expect(faults, tab).toEqual([]);
        if (view.touch) await expectTouchable(page, byTestId(page, 'help').locator('button:visible'));
      }
      for (const tab of TABS) sizes[tab].forEach((n, i) => expect(Math.abs(n - sizes.build[i]), `${tab}: ${['x', 'y', 'width', 'height'][i]}`).toBeLessThanOrEqual(1));
      const as = (text: string) => say(text, view.touch);
      expect(texts.build).toContain(`${change[1]} ${as(change[2])}`);
      expect(texts.build).toContain(`Piers ${as(piers)}`);
      expect(texts.materials).toContain(`Steel ${WORDS.unlocked} ${steel}`);
      // M30 revision (AC-M30-05): with a mouse the key follows the name.
      expect(texts.buttons).toContain(`Select${view.touch ? '' : ' (V)'}: ${as(select)}`);
      for (const text of Object.values(texts).flat()) expect(text).not.toMatch(view.touch ? /\bclicks?\b/i : /\btaps?\b/i);
      expect(texts.build.join(' '), '"Unlocked" is for materials only').not.toContain(WORDS.unlocked);
    });
  });

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M23-57: Change a piece from level 3, Piers from level 5, Select’s new words from the start', async ({ page }) => {
    for (const [id, has] of [['first-crossing', []], ['wider-gap', []], ['stronger-stuff', [change[1]]], ['soft-ground', [change[1]]], ['river-crossing', [change[1], 'Piers']]] as const) {
      await openLevelAs(page, build.url(), LAPTOP, id, { seen: `demo,${id}` });
      await press(page, LAPTOP, 'help-button');
      const list = await items(page);
      for (const title of [change[1], 'Piers']) expect(list.some((t) => t.startsWith(title)), `${id}: ${title}`).toBe((has as readonly string[]).includes(title));
      await press(page, LAPTOP, 'help-buttons');
      expect(await items(page), id).toContain(`Select (V): ${say(select, false)}`); // M30 revision (AC-M30-05)
      await press(page, LAPTOP, 'help-close');
    }
  });
});
