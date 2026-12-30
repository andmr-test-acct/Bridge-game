// The result panel with one star goal, the new engineer's line and the badge's button (AC-M23-58, 59, 61): what shows, and that it's never taller than
// before. Contract: support/clear-page.ts. When each line shows is clear-result.test.ts.
//
// tests/fixtures/m23/clear-panels.json has each state's height on `main` at 9209742, before Clear and honest, recorded by this file with RECORD=<file>
// for each view (docs in tests/m23-updates/README.md). The test font is the same on every machine, so 1 px is spare enough.
import fs from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { byTestId, loadFixture, useTestBuild } from '../../support/game';
import { useDesign } from '../../support/loop';
import { expectTouchable } from '../../support/touch';
import { COST_IDS, helped, inSteel, kept, RIVER, RIVER_BRIDGES, roadOnly, savedRecord, withPosts, type DesignJson, type Raw } from '../m17/support/engineer';
import { engineerLine, openAt, panelFaults, runWith, saveWith } from '../m17/support/panel';
import { focused, toResult } from '../m20/support/test-run';
import { bottom, contextOf, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, press, type Box, type View } from '../m20/support/toolbar';
import { CLEAR, fill, goal } from './support/clear';
import { linesOf } from './support/clear-page';
import { cutOffIn, openLevelAs, untilShown, words } from './support/page';

const build = useTestBuild();
const HEAVY = 'heavy-river';
const GROUND = 'soft-ground';
const SEEN = ['demo', 'discovery', 'hint-offer', ...COST_IDS].join();
/** $180 dearer than the bridge kept: three stars and no badge. */
const dearer = (id: string) => withPosts(kept(id), [['J2', 0, -2], ['J2', 1.25, -1]]);
const GAP = /^\$[\d,]+ more than our engineer's bridge\. Match it to earn the engineer's badge\.$/;
const BEST_GAP = /^Your best is \$[\d,]+ more than our engineer's bridge\. Match it to earn the engineer's badge\.$/;
const TWO = /^★★ at \$[\d,]+ or less: \$[\d,]+ to save$/;
const THREE = /^★★★ at \$[\d,]+ or less: \$[\d,]+ to save$/;
const record = (id: string, stars: 0 | 1 | 2 | 3, cost: number | null, hints = 0): Record<string, Raw> => ({ [id]: savedRecord(stars, cost, cost && kept(id), hints) });

interface State {
  id: string;
  save: Record<string, Raw>;
  design: DesignJson;
  /** The goal line, or null for none; the engineer's line, if there's one. */
  goal: RegExp | string | null;
  line?: RegExp | string;
}
/** AC-M20-34's table, then what the engineer's line and the goal add. */
const STATES: Record<string, State> = {
  'a pass, with a best': { id: GROUND, save: record(GROUND, 2, 2_640), design: kept(GROUND), goal: null, line: /Engineer's badge/ },
  'a pass that opens the collection, with 4 hints': { id: HEAVY, save: record(HEAVY, 0, null, 4), design: kept(HEAVY), goal: null, line: /Engineer's badge/ },
  'the same, with help': { id: HEAVY, save: record(HEAVY, 0, null, 4), design: helped(kept(HEAVY)), goal: /^★★ at \$[\d,]+ or less$/ },
  'a world level, with help and 4 hints': { id: 'stone-arch', save: record('stone-arch', 0, null, 4), design: helped(kept('stone-arch')), goal: /^★★ at \$[\d,]+ or less$/ },
  'over budget': { id: GROUND, save: {}, design: inSteel(kept(GROUND), 99), goal: null },
  'a loss, with 4 hints': { id: GROUND, save: record(GROUND, 1, null, 4), design: roadOnly(kept(GROUND)), goal: null },
  'the longest engineer’s gap, a pass that opens the collection, 4 hints': { id: HEAVY, save: record(HEAVY, 0, null, 4), design: dearer(HEAVY), goal: null, line: GAP },
  'the longest engineer’s gap, not your best, 4 hints': { id: RIVER, save: record(RIVER, 3, 6_392, 4), design: RIVER_BRIDGES[6500], goal: null, line: BEST_GAP },
  'one star to go, 4 hints': { id: RIVER, save: record(RIVER, 1, 7_700, 4), design: RIVER_BRIDGES[6612], goal: THREE },
  'two stars to go, a pass that opens the collection, 4 hints': { id: HEAVY, save: record(HEAVY, 0, null, 4), design: inSteel(kept(HEAVY), 10), goal: TWO },
};
const file = 'm23/clear-panels.json';
type Heights = Record<string, Record<string, number>>;
/** The gap's words as long as they get (Railway truss at its three-star target). */
const longest = (text: string) => text.replace(/\$[\d,]+/, '$1,190');

/** The panel's height with all its words showing, with these put in: written and measured before the game can draw again. */
const heightOf = (page: Page, write: Record<string, string> = {}): Promise<number> =>
  byTestId(page, 'result-panel').evaluate((panel, write) => {
    const { maxHeight } = panel.style;
    panel.style.maxHeight = 'none';
    const was = Object.keys(write).map((id) => [panel.querySelector(`[data-testid="${id}"]`)!, panel.querySelector(`[data-testid="${id}"]`)!.textContent] as const);
    for (const [id, text] of Object.entries(write)) panel.querySelector(`[data-testid="${id}"]`)!.textContent = text;
    const { height } = panel.getBoundingClientRect();
    for (const [e, text] of was) e.textContent = text;
    panel.style.maxHeight = maxHeight;
    return height;
  }, write);

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW] as readonly View[]) {
  test.describe(view.name, () => {
    test.use({ ...contextOf(view), deviceScaleFactor: 1 });

    // The smaller laptop has the fullest ones.
    const names = Object.keys(STATES).filter((n) => view !== LAPTOP_SMALL || /longest|to go/.test(n));
    // In two lots, so that no test runs long.
    for (const lot of [0, 1])
      test(`AC-M23-58: ${view.name}: one goal at most, on one line, in a panel no taller than before, in every state (${lot + 1} of 2)`, async ({ page }) => {
        test.setTimeout(90_000);
        const heights: Record<string, number> = {};
        for (const name of names.filter((_, i) => i % 2 === lot)) {
          const s = STATES[name];
          // Storage starts afresh each time, with one star on each level before this one.
          await openLevelAs(page, build.url(), view, s.id, { levels: s.save, seen: SEEN });
          const r = await runWith(page, view, s.design);
          const tallest = [await heightOf(page)];
          const gapWith = async () => ({ 'result-engineer': longest((await engineerLine(page).textContent())!) });
          if (process.env.RECORD) {
            if (s.line === GAP || s.line === BEST_GAP) tallest.push(await heightOf(page, await gapWith()));
            heights[name] = Math.max(...tallest);
            continue;
          }
          const target = byTestId(page, 'result-thresholds');
          if (s.goal === null) await expect(target, `${name}: no goal`).toBeHidden();
          else {
            const lines = await linesOf(page, 'result-thresholds');
            expect(lines, name).toHaveLength(1);
            expect(lines[0], name).toMatch(s.goal);
          }
          if (s.line) await expect(engineerLine(page), name).toHaveText(s.line);
          else await expect(engineerLine(page), name).toBeHidden();
          if (name.includes('opens')) await expect(byTestId(page, 'result-pack-opened')).toBeVisible();
          if (name.includes('4 hints')) await expect(byTestId(page, 'result-hints')).toHaveText('Hints used: 4 of 4');
          expect(await panelFaults(page), name).toEqual([]);
          if (s.line === GAP || s.line === BEST_GAP) {
            expect(await panelFaults(page, await gapWith()), `${name}: with four figures`).toEqual([]);
            tallest.push(await heightOf(page, await gapWith()));
          }
          const now = Math.max(...tallest);
          const before = loadFixture<Heights>(file)[view.name][name];
          expect(before, 'fixture check').toBeGreaterThan(60);
          // M32 revision (AC-M32-04): a pass has one more line, about forces, and may be that much taller.
          const line = byTestId(page, 'result-forces');
          const forces = (await line.isVisible()) ? (await line.boundingBox())!.height + 5 : 0; // the support line may take two rows (AC-M32-05)
          expect(now, `${name}: ${now} px, was ${before}`).toBeLessThanOrEqual(before + forces + 1);
          // The band is the panel and 6 px above and below it (AC-M20-34).
          expect(now + 12).toBeLessThanOrEqual(view.tall ? 180 : 200);
          expect(bottom((await byTestId(page, 'result-panel').boundingBox()) as Box)).toBeLessThanOrEqual(view.size.height);
          if (view.touch) await expectTouchable(page, byTestId(page, 'result-panel').locator('button:visible'));
          // The main button and the focus stay as they are.
          if (r.passed) {
            await expect(byTestId(page, 'result-next')).toHaveClass(/\bprimary\b/);
            expect(await focused(page), name).toBe('result-next');
          }
        }
        if (process.env.RECORD) fs.appendFileSync(process.env.RECORD, `${JSON.stringify({ view: view.name, heights })}\n`);
      });
  });
}

for (const view of [LAPTOP, IPAD_VIEW] as readonly View[])
  test.describe(`${view.name}, the lines and the badge`, () => {
    test.use({ ...contextOf(view), deviceScaleFactor: 1 });

    test(`AC-M23-59: ${view.name}: a dearer pass: "Your best is", under the line about your best; the replay changes neither`, async ({ page }) => {
      await openAt(page, build.url(), RIVER, saveWith(record(RIVER, 3, 6_392)));
      await runWith(page, view, RIVER_BRIDGES[6500]);
      const line = fill(CLEAR.gap.best, { money: '$180' });
      await expect(engineerLine(page)).toHaveText(line);
      await expect(byTestId(page, 'result-best')).toHaveText('Your best: $6,392');
      await press(page, view, 'result-replay');
      await expect(byTestId(page, 'replay-bar')).toBeVisible();
      await press(page, view, 'replay-close');
      await expect(engineerLine(page)).toHaveText(line);
      await expect(byTestId(page, 'result-thresholds')).toBeHidden();
      await runWith(page, view, RIVER_BRIDGES[6612]);
      await expect(byTestId(page, 'result-thresholds'), 'your best has three stars').toBeHidden();
    });

    test(`AC-M23-59: ${view.name}: the badge’s button says "See what’s new", and it comes; on a level that unlocks nothing, "Got it"`, async ({ page }) => {
      test.setTimeout(60_000);
      for (const [id, button] of [['wider-gap', CLEAR.badge.unlock], [GROUND, CLEAR.badge.last]] as const) {
        await openLevelAs(page, build.url(), view, id, { seen: SEEN });
        await useDesign(page, kept(id));
        await toResult(page, view);
        await untilShown(page, 'badge-card');
        await expect(byTestId(page, 'badge-ok')).toHaveText(button);
        expect(await cutOffIn(page, 'badge-card'), button).toEqual([]);
        if (view.touch) await expectTouchable(page, byTestId(page, 'badge-ok'));
        // Only "Next level" moves you on.
        expect(await page.getByRole('button', { name: /^Next\b/ }).allTextContents(), id).toEqual([expect.stringMatching(/^Next level: /)]);
        if (view.touch) await press(page, view, 'badge-ok');
        else {
          await byTestId(page, 'badge-ok').focus();
          await page.keyboard.press('Enter');
          expect(await focused(page), 'AC-M23-61: by keyboard, on to Next level').toBe('result-next');
        }
        await expect(byTestId(page, 'badge-card')).toBeHidden();
        await expect(byTestId(page, 'unlock-card')).toBeVisible({ visible: button === CLEAR.badge.unlock });
        if (button === CLEAR.badge.unlock) expect(await words(page, 'unlock-card')).toContain('steel');
      }
    });
  });

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M23-58: the goal on the panel, from one star to three, then gone for good', async ({ page }) => {
    await openAt(page, build.url(), RIVER, saveWith(record(RIVER, 1, null)));
    const line = async (page: Page) => ((await byTestId(page, 'result-thresholds').isVisible()) ? linesOf(page, 'result-thresholds') : []);
    await runWith(page, LAPTOP, RIVER_BRIDGES[6612]);
    expect(await line(page)).toEqual([goal('three', 6_520, 92)]);
    await runWith(page, LAPTOP, RIVER_BRIDGES[6392]);
    expect(await line(page)).toEqual([]);
    await runWith(page, LAPTOP, RIVER_BRIDGES[6612]);
    expect(await line(page), 'your best has three stars now').toEqual([]);
    await expect(byTestId(page, 'result-stars'), 'the stars are this run’s').toHaveAttribute('data-stars', '2');
    await expect(byTestId(page, 'result-status')).toHaveText('Passed!');
    await runWith(page, LAPTOP, roadOnly(kept(RIVER)));
    expect(await line(page)).toEqual([]);
  });
});
