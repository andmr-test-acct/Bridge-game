// M24, B-017 (AC-M24-03): after a pass of River crossing, the win panel clears the pier you bought, whichever lines it shows.
import { expect, test } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { kept, savedRecord, withPosts } from '../m17/support/engineer';
import { openAt, panelFaults, runWith, saveWith } from '../m17/support/panel';
import { bottom, contextOf, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, right, type Box } from '../m20/support/toolbar';

const build = useTestBuild();
const ID = 'river-crossing';
const posts = (...joints: string[]) => withPosts(kept(ID), joints.flatMap((j) => [[j, 0, -2], [j, 1.25, -1]] as const));
const STATES = [
  { name: 'the badge', bridge: () => kept(ID), stars: 3, line: 'result-engineer' },
  { name: 'the engineer’s-cost line', bridge: () => posts('J2'), stars: 3, line: 'result-engineer' },
  { name: 'a star target', bridge: () => posts('J2', 'J4'), stars: 2, line: 'result-thresholds' },
] as const;

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW]) {
  test.describe(view.name, () => {
    test.use(contextOf(view));
    for (const s of STATES)
      for (const hints of [0, 4])
        test(`AC-M24-03: ${view.name}: ${s.name}, ${hints} hints: the pier is clear and nothing scrolls`, async ({ page }) => {
          await openAt(page, build.url(), ID, saveWith({ [ID]: savedRecord(1, 99_999, kept(ID), hints) }));
          expect(await runWith(page, view, s.bridge()), 'fixture check').toMatchObject({ passed: true, stars: s.stars });
          await expect(byTestId(page, s.line)).toBeVisible();
          expect(await panelFaults(page, {})).toEqual([]);
          const panel = (await byTestId(page, 'result-panel').boundingBox()) as Box;
          // Revised 2027-01-01 (M37; the user agreed): by touch, with the two new buttons, the panel may be as wide as the screen (AC-M37-04).
          const widest = view.touch && (await byTestId(page, 'result-to-create').isVisible()) ? view.size.width : 680;
          expect(panel.width).toBeLessThanOrEqual(widest + 0.5);
          expect(bottom(panel)).toBeLessThanOrEqual(view.size.height);
          for (const b of await byTestId(page, 'result-panel').locator('button').filter({ visible: true }).all()) {
            const box = (await b.boundingBox()) as Box;
            if (view.tall) expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(43.5);
          }
          const piers = (await page.evaluate(() => (window.__bridgeTest as unknown as { getDrawnStructure(): { piers: { state: string; box: { x: number; y: number; w: number; h: number } }[] } }).getDrawnStructure().piers)).filter((p) => p.state === 'bought');
          expect(piers.length, 'fixture check: a pier was bought').toBeGreaterThan(0);
          for (const { box: b } of piers) expect(Math.min(right(panel) - b.x, b.y + b.h - panel.y)).toBeLessThanOrEqual(1);
        });
  });
}
