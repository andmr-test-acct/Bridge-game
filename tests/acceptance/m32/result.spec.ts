// M32: the line on the result, on the page (AC-M32-01 to 04). Contract: support/page.ts; the words for each case are lines.test.ts.
import { expect, test } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { openFix } from '../../support/explain';
import { contextOf, IPAD_VIEW, LAPTOP, press } from '../m20/support/toolbar';
import { runWith } from '../m17/support/panel';
import { reference, wrong } from './support/bridges';
import { hardestPiece, hardestSupport, LINE, SEE } from './support/words';
import { expectLinkTouchable, forcesLine, toResultOn } from './support/page';

const build = useTestBuild();

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M32-01: the line is under the failure’s message, with the link only where pieces are over', async ({ page }) => {
    expect(await toResultOn(page, build.url(), LAPTOP, 'wider-gap', wrong('wider-gap')), 'fixture check').toMatchObject({ outcome: 'lose' });
    await expect(forcesLine(page)).toHaveText(`${LINE.otherPieces} ${SEE}`);
    await expect(byTestId(page, 'result-see-forces')).toHaveText(SEE);
    const banner = (await byTestId(page, 'failure-banner').boundingBox())!;
    expect((await forcesLine(page).boundingBox())!.y).toBeGreaterThanOrEqual(banner.y + banner.height - 1);
  });

  test('AC-M32-01: another support: no link; and no line when the bridge can move, after which the next result has its own', async ({ page }) => {
    await toResultOn(page, build.url(), LAPTOP, 'tied-arch', wrong('tied-arch'));
    await expect(forcesLine(page)).toHaveText(LINE.anotherSupport);
    await expect(byTestId(page, 'result-see-forces')).toHaveCount(0);
    expect(await runWith(page, LAPTOP, reference('tied-arch')), 'fixture check').toMatchObject({ passed: true });
    await expect(forcesLine(page), 'the pass has its own line').toHaveText(hardestPiece(87));
    const moving = { ...reference('tied-arch'), members: reference('tied-arch').members.filter((m) => m.material === 'road') };
    expect(await runWith(page, LAPTOP, moving), 'fixture check').toMatchObject({ outcome: 'lose' });
    await expect(byTestId(page, 'failure-banner')).toBeVisible();
    await expect(forcesLine(page)).toBeHidden();
  });

  test('AC-M32-03: Why, in Help me fix it, counts your pieces', async ({ page }) => {
    await toResultOn(page, build.url(), LAPTOP, 'wider-gap', wrong('wider-gap'));
    await openFix(page);
    await byTestId(page, 'fix-why').click();
    await expect(byTestId(page, 'fix-text')).toContainText('By our estimate, 5 of your 23 pieces go over their limit during the crossing.');
  });

  test('AC-M32-04: a pass names the hardest-working piece or support, after hints too; nothing when it cost too much', async ({ page }) => {
    expect(await toResultOn(page, build.url(), LAPTOP, 'soft-ground', reference('soft-ground'), 4), 'fixture check').toMatchObject({ passed: true });
    await expect(byTestId(page, 'result-hints'), 'fixture check: hints were used').toBeVisible();
    await expect(forcesLine(page)).toHaveText(hardestSupport(89));

    const dear = reference('soft-ground');
    for (const m of dear.members) if (m.material === 'wood') m.material = 'steel';
    expect(await runWith(page, LAPTOP, dear), 'fixture check: it held and cost too much').toMatchObject({ outcome: 'win', passed: false });
    await expect(forcesLine(page)).toBeHidden();

    expect(await runWith(page, LAPTOP, { ...reference('soft-ground'), origin: 'solution' }), 'fixture check: with help').toMatchObject({ passed: true, assisted: true });
    await expect(forcesLine(page)).toHaveText(hardestSupport(89));
  });
});

for (const view of [LAPTOP, IPAD_VIEW])
  test.describe(`${view.name}, the link`, () => {
    test.use(contextOf(view));

    test(`AC-M32-02: ${view.name}: it goes to Build with Force Analysis on How hard?, on the Estimate${view.touch ? ', and takes a finger' : ''}`, async ({ page }) => {
      await toResultOn(page, build.url(), view, 'wider-gap', wrong('wider-gap'));
      if (view.touch) await expectLinkTouchable(page, 'result-see-forces');
      await press(page, view, 'result-see-forces');
      await expect(byTestId(page, 'result-panel')).toBeHidden();
      expect(await page.evaluate(() => window.__bridgeTest!.getScreen())).toBe('build');
      await expect(byTestId(page, 'forces-panel')).toBeVisible();
      await expect(byTestId(page, 'forces-hard')).toHaveAttribute('aria-pressed', 'true');
      await expect(byTestId(page, 'forces-source')).toHaveText('Estimate');
    });
  });
