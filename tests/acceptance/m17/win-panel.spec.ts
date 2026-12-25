import { openFreeBuild } from '../../support/free-build';
// M17a acceptance: the line about the engineer's cost in the win panel (AC-M17-36), and the panel of a level with no figure (AC-M17-34).
// Contract: support/panel.ts. The rest of the criterion's table is in engineer-text.test.ts and engineers-badge.test.ts.
//
// River crossing: engineer's cost $6,212, three stars at $6,520, two at $7,660, budget $8,800.
// Revised 2026-12-25 (the user's play-test: AC-M23-23): the gap's new words.
import { expect, test } from '@playwright/test';
import { byTestId, loadFixture, useTestBuild } from '../../support/game';
import { useProfileOn, worldPack } from '../../support/hook-m20';
import { startLevelById } from '../../support/level-by-id';
import { openApp, useDesign } from '../../support/loop';
import { usePackFixtureOn } from '../../support/m18-packs';
import { openFix } from '../../support/explain';
import { openReplay } from '../../support/replay';
import { toResult } from '../m20/support/test-run';
import { bottom, contextOf, IPAD_VIEW, LAPTOP, press, right, type Box } from '../m20/support/toolbar';
import { helped, inSteel, kept, RIVER, RIVER_BRIDGES, roadOnly, savedRecord, type DesignJson } from './support/engineer';
import { engineerLine, expectNoLine, GRAPE, openAt, panelBadge, panelFaults, runWith, saveWith, targets } from './support/panel';

const build = useTestBuild();
const GAP = '$180 more than our engineer\'s bridge. Match it to earn the engineer\'s badge.';
const EARNED = 'Engineer\'s badge earned!';
const HAVE = 'Engineer\'s badge';
const TWO = '★★ at $7,660 or less';
const THREE = '★★★ at $6,520 or less';

for (const view of [LAPTOP, IPAD_VIEW]) {
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M17-36: ${view.name}: the gap, the badge earned, then the badge; straight after your best, and the same after the replay`, async ({ page }) => {
      const line = engineerLine(page);
      const style = () => line.evaluate((e) => [getComputedStyle(e).color, Number(getComputedStyle(e).fontWeight)] as const);
      const best = byTestId(page, 'result-best');
      const expectAfterBest = async () => {
        const [a, b] = [(await best.boundingBox()) as Box, (await line.boundingBox()) as Box];
        expect(b.y, 'under the line about your best').toBeGreaterThanOrEqual(bottom(a) - 1);
        expect(b.y - bottom(a), 'with nothing between them').toBeLessThanOrEqual(6);
      };
      await openAt(page, build.url(), RIVER);

      expect(await runWith(page, view, RIVER_BRIDGES[6392]), 'fixture check').toMatchObject({ passed: true, stars: 3, cost: 6392 });
      await expect(line).toHaveText(GAP);
      await expect(best, 'fixture check').toBeVisible();
      await expectAfterBest();
      const plain = await best.evaluate((e) => [getComputedStyle(e).color, Number(getComputedStyle(e).fontWeight)]);
      expect(await style(), 'the gap is plain text, like "Your best so far"').toEqual(plain);
      await expect(panelBadge(page), 'no picture with the gap').toBeHidden();
      expect(await targets(page), 'the line takes the place of the two-star target').toEqual([THREE]);

      await runWith(page, view, RIVER_BRIDGES[6212]);
      const expectEarned = async (when: string) => {
        await expect(line, when).toHaveText(EARNED);
        const [colour, weight] = await style();
        expect([colour, weight >= 700], `${when}: grape and bold`).toEqual([GRAPE, true]);
        await expect(panelBadge(page), when).toBeVisible();
        const picture = (await panelBadge(page).boundingBox()) as Box;
        for (const side of [picture.width, picture.height]) expect(Math.abs(side - 52), `${when}: ${side} px across`).toBeLessThanOrEqual(0.5);
        const cost = (await byTestId(page, 'result-cost').boundingBox()) as Box;
        expect(right(picture), `${when}: in the left column`).toBeLessThanOrEqual(((await byTestId(page, 'result-next').boundingBox()) as Box).x);
        expect(picture.y, `${when}: beside the cost`).toBeLessThan(bottom(cost));
        expect(bottom(picture)).toBeGreaterThan(cost.y);
        expect(await panelFaults(page), when).toEqual([]);
        expect(await targets(page), when).toEqual([THREE]);
      };
      await expectEarned('earned');
      await expectAfterBest();
      await openReplay(page);
      await press(page, view, 'replay-close');
      await expectEarned('after the replay');

      expect((await runWith(page, view, RIVER_BRIDGES[6500])).cost, 'fixture check: a dearer pass').toBe(6500);
      await expect(line).toHaveText(HAVE);
      const [colour, weight] = await style();
      expect([colour, weight >= 700], 'grape and bold').toEqual([GRAPE, true]);
      await expect(panelBadge(page)).toBeVisible();
      expect(await panelFaults(page)).toEqual([]);
    });
  });
}

test.describe('the picture, and when there’s no line', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M17-36: the badge’s picture is the agreed one: a gold hard hat on a purple rosette', async ({ page }) => {
    await openAt(page, build.url(), RIVER);
    await runWith(page, LAPTOP, RIVER_BRIDGES[6212]);
    await expect(panelBadge(page)).toBeVisible();
    // The colours of docs/design/mockups/m17a-badge.svg, in what is drawn.
    const painted = await panelBadge(page).evaluate((e) => [...new Set([e, ...e.querySelectorAll('*')].map((x) => getComputedStyle(x).fill))]);
    expect(painted).toEqual(expect.arrayContaining([GRAPE, 'rgb(255, 211, 107)', 'rgb(245, 166, 35)']));
  });

  test('AC-M17-36: with two stars, help, a loss or over budget, or beside Help me fix it, there’s no line, though your best has the badge', async ({ page }) => {
    test.setTimeout(90_000);
    await openAt(page, build.url(), RIVER, saveWith({ [RIVER]: savedRecord(3, 6212, kept(RIVER)) }));
    await runWith(page, LAPTOP, RIVER_BRIDGES[6500]);
    await expect(engineerLine(page), 'fixture check: a three-star pass has one').toHaveText(HAVE);

    expect(await runWith(page, LAPTOP, RIVER_BRIDGES[6612]), 'fixture check').toMatchObject({ passed: true, stars: 2 });
    await expectNoLine(page, 'two stars');
    expect(await targets(page), 'both targets, as today').toEqual([TWO, THREE]);
    expect(await runWith(page, LAPTOP, helped(RIVER_BRIDGES[6212])), 'fixture check').toMatchObject({ passed: true, stars: 3 });
    await expectNoLine(page, 'with help');
    expect(await targets(page), 'both targets, as today').toEqual([TWO, THREE]);
    expect(await runWith(page, LAPTOP, inSteel(kept(RIVER), 99)), 'fixture check').toMatchObject({ outcome: 'win', passed: false });
    await expectNoLine(page, 'over budget');
    expect((await runWith(page, LAPTOP, roadOnly(kept(RIVER)))).outcome, 'fixture check').toBe('lose');
    await expectNoLine(page, 'a loss');

    await openFix(page); // M23 revision: was Explain, with the panel's compact form
    await expect(byTestId(page, 'result-panel'), 'the strip takes the panel’s place').toBeHidden();
    await expect(engineerLine(page), 'beside Help me fix it').toBeHidden();
  });

  // Revised 2026-12-24 (S2: Sandbox opens the Sandbox screen; the user agreed)
  test('AC-M17-36: a custom level and the sandbox have no line; a custom level shows both star targets', async ({ page }) => {
    await openAt(page, build.url(), RIVER, saveWith({ [RIVER]: savedRecord(3, 6212, kept(RIVER)) }));
    await runWith(page, LAPTOP, RIVER_BRIDGES[6212]);
    await expect(engineerLine(page), 'fixture check: a level of the game has one').toHaveText(HAVE);
    // A custom level, even with a figure in it and the ID of a level you have a best on.
    const own = { ...loadFixture<Record<string, unknown>>('levels/m6-valid.json'), id: RIVER, budget: 50_000, stars: { two: 40_000, three: 30_000 }, engineerCost: 29_000 };
    const steel = inSteel(loadFixture<DesignJson>('designs/balance-warren.json'), 99);
    await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), own);
    const r = await runWith(page, LAPTOP, steel);
    expect(r, 'fixture check').toMatchObject({ passed: true, stars: 3 });
    expect(r.cost, 'fixture check: below the figure').toBeLessThan(29_000);
    await expectNoLine(page, 'a custom level');
    expect(await targets(page), 'both targets, as today').toHaveLength(2);

    await page.reload();
    await openFreeBuild(page);
    expect((await runWith(page, LAPTOP, steel)).passed, 'fixture check').toBe(true);
    await expectNoLine(page, 'the sandbox');
  });

  test('AC-M17-34: a level of a collection with no figure: the panel is as it is today', async ({ page }) => {
    const [withFigure, without] = worldPack(2);
    await usePackFixtureOn(page, [{ ...withFigure, engineerCost: 1821 }, without]);
    await useProfileOn(page, saveWith({}, 10));
    await openApp(page, build.url());
    for (const [level, figure] of [[withFigure, true], [without, false]] as const) {
      await startLevelById(page, level.id as string);
      await useDesign(page, level.reference);
      await toResult(page, LAPTOP);
      if (figure) {
        await expect(engineerLine(page), 'fixture check: with a figure, there’s a line').toHaveText(EARNED);
        await press(page, LAPTOP, 'result-levels');
        continue;
      }
      await expectNoLine(page, 'no figure');
      await expect(byTestId(page, 'result-best')).toHaveText('Your best so far');
      expect(await targets(page)).toEqual(['★★ at $2,330 or less', '★★★ at $1,910 or less']);
    }
  });
});
