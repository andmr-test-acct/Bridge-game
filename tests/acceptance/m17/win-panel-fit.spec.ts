// M17a acceptance: the win panel still fits with the engineer's line, and still clears the piers (AC-M17-37, which revises AC-M20-34).
// Contract: support/panel.ts. The wide test font is the browser tests' own (tests/support/fonts.conf).
// Revised 2026-12-25 (the user's play-test: AC-M23-23): the gap's new words may take two lines; every other line still takes one.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { bottom, contextOf, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, right, type Box, type View } from '../m20/support/toolbar';
import { COST_IDS, kept, levelRaw, savedRecord, withPosts } from './support/engineer';
import { engineerLine, openAt, panelBadge, panelFaults, runWith, saveWith, targets } from './support/panel';

const build = useTestBuild();
const HINTS = 4;
const LONGEST_GAP = '$1,190 more than our engineer\'s bridge. Match it to earn the engineer\'s badge.'; // Railway truss, at its three-star target
const EARNED = 'Engineer\'s badge earned!';
const DEAR = '$25,050';
/** M18c's three, by the names planned. */
const PLANNED = ['Covered truss', 'Tied arch', 'Steel arch'];
const MAIN = COST_IDS.slice(0, 10);

/** The bridge kept for the level, $180 dearer: three stars and no badge. */
const dearer = (id: string) => withPosts(kept(id), [['J2', 0, -2], ['J2', 1.25, -1]]);
const STATES = {
  'the gap, and a new best': { id: 'river-crossing', save: () => saveWith({ 'river-crossing': savedRecord(2, 7000, kept('river-crossing')) }), bridge: dearer, line: /^\$180 more than our engineer/ },
  'the gap, a pass that opens the collection, 4 hints': { id: 'heavy-river', save: () => saveWith({ 'heavy-river': savedRecord(0, null, null, HINTS) }, 7), bridge: dearer, line: /Match it to earn the engineer's badge\.$/ },
  'the badge': { id: 'river-crossing', save: () => saveWith({ 'river-crossing': savedRecord(3, 6400, kept('river-crossing')) }), bridge: kept, line: EARNED },
  'the badge, a pass that opens the collection, 4 hints': { id: 'heavy-river', save: () => saveWith({ 'heavy-river': savedRecord(0, null, null, HINTS) }, 7), bridge: kept, line: EARNED },
  'the badge, a world level, 4 hints': { id: 'stone-arch', save: () => saveWith({ 'stone-arch': savedRecord(1, 2890, kept('stone-arch'), HINTS) }), bridge: kept, line: EARNED },
} as const;

async function expectFits(page: Page, view: View, write: Record<string, string> = {}, what = ''): Promise<void> {
  expect(await panelFaults(page, write), what).toEqual([]);
  const box = (await byTestId(page, 'result-panel').boundingBox()) as Box;
  // Revised 2027-01-01 (M37; the user agreed): by touch, with the two new buttons, the panel may be as wide as the screen (AC-M37-04).
  const widest = view.touch && (await byTestId(page, 'result-to-create').isVisible()) ? view.size.width : 680;
  expect(box.width, what).toBeLessThanOrEqual(widest + 0.5);
  // The band is the panel and 6 px above and below it (AC-M20-34).
  expect(box.height + 12, `${what}: ${box.height} px high`).toBeLessThanOrEqual(view.tall ? 180 : 200);
  expect(bottom(box), what).toBeLessThanOrEqual(view.size.height);
}

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW]) {
  test.describe(view.name, () => {
    test.use(contextOf(view));

    for (const [state, { id, save, bridge, line }] of Object.entries(STATES))
      test(`AC-M17-37: ${view.name}: ${state}: every line shows without scrolling, and no star target is left`, async ({ page }) => {
        await openAt(page, build.url(), id, save());
        expect(await runWith(page, view, bridge(id)), 'fixture check').toMatchObject({ passed: true, stars: 3 });
        await expect(engineerLine(page)).toHaveText(line);
        await expect(byTestId(page, 'result-best'), 'fixture check').toBeVisible();
        if (state.includes('opens')) await expect(byTestId(page, 'result-pack-opened')).toHaveText('New: Bridges of the world is open');
        if (state.includes('4 hints')) await expect(byTestId(page, 'result-hints')).toHaveText('Hints used: 4 of 4');
        // M23 revision (Clear and honest): three stars are earned, so there's no target beside the engineer's line (AC-M23-58).
        expect(await targets(page)).toEqual([]);
        await expectFits(page, view, {}, state);
        if (line !== EARNED) {
          await expect(panelBadge(page)).toBeHidden();
          await expectFits(page, view, { 'result-engineer': LONGEST_GAP }, 'the longest gap');
          return;
        }
        await expect(panelBadge(page)).toBeVisible();
        // The badge clears the words for every level's title, with the dearest cost there is. World levels have their collection's name too.
        const world = state.includes('world');
        const titles = world ? [...COST_IDS.slice(10).map((x) => levelRaw(x).name), ...PLANNED] : MAIN.map((x) => levelRaw(x).name);
        for (const [i, name] of titles.entries())
          expect(await panelFaults(page, { 'result-level': `Level ${i + 1} · ${name}`, 'result-cost': `Cost ${DEAR}`, 'result-best': `New best! It was ${DEAR}` }), `${name}, ${DEAR}`).toEqual([]);
      });

    // The Stone viaduct's crossing is long, so it's tested at the two sizes with the least room, as in M20b.
    for (const id of ['river-crossing', 'heavy-river', ...(view === LAPTOP ? [] : ['stone-viaduct'])])
      test(`AC-M17-37: ${view.name}: after a pass of ${id} that earns the badge, no pier you’ve bought is covered`, async ({ page }) => {
        test.setTimeout(90_000);
        // Revised 2026-12-28 (M24, AC-M24-03; the user agreed): River crossing uses its hints again, as the other two.
        await openAt(page, build.url(), id, saveWith({ [id]: savedRecord(1, null, null, HINTS) }));
        await runWith(page, view, kept(id));
        await expect(engineerLine(page)).toHaveText(EARNED);
        // The Stone viaduct's title takes two lines, so with four hints used it's the fullest panel of a world level.
        await expectFits(page, view, {}, `${HINTS} hints used`);
        const panel = (await byTestId(page, 'result-panel').boundingBox()) as Box;
        interface Pier {
          id: string;
          state: string;
          box: { x: number; y: number; w: number; h: number };
        }
        const piers = (await page.evaluate(() => (window.__bridgeTest as unknown as { getDrawnStructure(): { piers: Pier[] } }).getDrawnStructure().piers)).filter((p) => p.state === 'bought');
        expect(piers.length, 'fixture check: a pier was bought').toBeGreaterThan(0);
        for (const { id: pier, box: b } of piers) {
          const covered = Math.min(right(panel) - b.x, b.y + b.h - panel.y);
          expect(covered, `${pier}: ${covered} px of it is under the panel`).toBeLessThanOrEqual(1);
        }
      });
  });
}
