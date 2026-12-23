// M19b2 acceptance: the guide shows you where, and never gets in the way (AC-M19-18).
//
// Contract: tests/acceptance/m19/support/guide.ts (test IDs, data-guide, storage) and tests/support/hook-m19b2.ts (getGuide().rings).
// The texts are AC-M19-17's (support/guide-texts.ts); guide-step.test.ts fixes guideStep.
// Assumptions: "Close!" and "done" are shown while the result panel is up (Explain only exists then, so the guide-panel stays in
// the left rail during a result), with `result-explain` outlined for "Close!". In 'triangles' and 'tops' Wood is outlined while
// it isn't the chosen material; after that the canvas's rings show what's next. In 'triangles' a ring marks the top of the
// leftmost missing triangle (other rings may show too); in 'tops' the tops still to be joined are ringed.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, editor, loadFixture, useTestBuild } from '../../support/game';
import { guideInfo, guideRings } from '../../support/hook-m19b2';
import { useDesign } from '../../support/loop';
import { IPAD, IPAD_LANDSCAPE } from '../../support/touch';
import { expectGuide, expectOutlined, mouseHand, openFirstCrossing, panel, test_, touchHand } from './support/guide';
import { CLOSE, DONE, forces, RETEST, ROAD, TEST, TOPS, triangles } from './support/guide-texts';

const build = useTestBuild();
const fixture = (name: string) => loadFixture(`m19/${name}.json`);

const ringsAt = async (page: Page) => (await guideRings(page)).map((r) => `${r.x},${r.y}`);

/** For the triangles step, and tops built at 1.5 m: every ring is 1.5 m above the road, on the 0.5 m grid, and lets clicks through to the canvas. */
async function expectRingRules(page: Page) {
  const rings = await guideRings(page);
  expect(rings.length, 'rings shown').toBeGreaterThan(0);
  for (const r of rings) {
    expect(Math.abs(r.y - 1.5), 'at 1.5 m').toBeLessThan(1e-6);
    expect(Math.abs(r.x * 2 - Math.round(r.x * 2)), 'on the 0.5 m grid').toBeLessThan(1e-6);
    const under = await page.evaluate((s) => {
      const box = document.querySelector('[data-testid="scene-canvas"]')!.getBoundingClientRect();
      return document.elementFromPoint(box.left + s.x, box.top + s.y)?.getAttribute('data-testid');
    }, r.screen);
    expect(under, 'the ring takes no clicks').toBe('scene-canvas');
  }
}

test('AC-M19-18: the panel takes the level note’s place, with the step, "Step n of 6" and Skip; nothing is done for you', async ({ page }) => {
  await openFirstCrossing(page, build.url());
  await expectGuide(page, 1, ROAD);
  await expect(byTestId(page, 'level-note')).toBeHidden();
  await expect(byTestId(page, 'guide-skip')).toHaveText('Skip');
  const rail = (await byTestId(page, 'left-rail').boundingBox())!;
  const box = (await panel(page).boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(rail.x - 1);
  expect(box.x + box.width).toBeLessThanOrEqual(rail.x + rail.width + 1);
  await expectOutlined(page, ['lay-road']);
  expect(await guideRings(page), 'no rings for the road').toEqual([]);
  expect((await design(page)).members, 'nothing is placed for you').toEqual([]);
  expect((await editor(page)).material, 'nothing is chosen for you').toBe('road');
  await byTestId(page, 'guide-skip').click();
  await expect(panel(page)).toBeHidden();
  await expect(byTestId(page, 'level-note')).toBeVisible();
  expect(await guideInfo(page)).toBeNull();
  await expect(page.locator('[data-guide="true"]')).toHaveCount(0);
});

test('AC-M19-18: by mouse, the text, the outlines and the rings follow each step', async ({ page }) => {
  test.setTimeout(60_000);
  await openFirstCrossing(page, build.url());
  const hand = mouseHand(page);

  await hand.press('lay-road');
  await expectGuide(page, 2, TEST);
  await expectOutlined(page, ['test-start']);
  expect(await page.evaluate(() => window.__bridgeTest!.getSim()), 'nothing is tested for you').toBeNull();

  expect(await test_(page, hand), 'fixture check: the bare road fails').toBe(false);
  await hand.press('result-back');
  await expectGuide(page, 3, triangles(0));
  await expectOutlined(page, ['material-wood']);
  expect((await editor(page)).material, 'Wood is not chosen for you').toBe('road');
  await hand.press('material-wood');
  await expect.poll(() => ringsAt(page)).toContain('1,1.5');
  await expectRingRules(page);

  // You can place a piece anywhere else.
  await hand.at({ x: 0, y: 0 });
  await hand.at({ x: 1, y: 1 });
  expect((await design(page)).joints.some((j) => j.x === 1 && j.y === 1), 'a joint off the rings').toBe(true);
  await page.keyboard.press('Escape');
  await hand.press('undo');

  // A click on a ring places there, and the rings move on.
  await hand.at({ x: 0, y: 0 });
  await hand.at({ x: 1, y: 1.5 });
  await hand.at({ x: 2, y: 0 });
  await page.keyboard.press('Escape');
  expect((await design(page)).joints.some((j) => j.x === 1 && j.y === 1.5)).toBe(true);
  await expectGuide(page, 3, triangles(1));
  await expect.poll(() => ringsAt(page)).toContain('3,1.5');
  expect(await ringsAt(page)).not.toContain('1,1.5');

  await useDesign(page, fixture('loose-tops'));
  await expectGuide(page, 4, TOPS);
  await expect.poll(() => ringsAt(page)).toContain('1,1.5');
  expect(await ringsAt(page)).toContain('3,1.5');
  await expectRingRules(page);

  await useDesign(page, fixture('joined-1.5m'));
  await expectGuide(page, 5, forces('mouse'));
  await expectOutlined(page, ['analysis-toggle', 'test-start']);
  expect(await guideRings(page)).toEqual([]);
  await expect(byTestId(page, 'analysis-bar'), 'Force Analysis isn’t opened for you').toBeHidden();

  await hand.press('analysis-toggle');
  await hand.look({ x: 4, y: 1.5 });
  await expect(byTestId(page, 'member-tooltip'), 'fixture check: inspected').toBeVisible();
  await expectGuide(page, 6, RETEST);
  await expectOutlined(page, ['test-start']);

  expect(await test_(page, hand), 'Test works with Force Analysis open').toBe(true);
  await expectGuide(page, null, DONE);
});

test('AC-M19-18: in the tops step the rings are on your own tops, whatever their height', async ({ page }) => {
  await openFirstCrossing(page, build.url());
  const low = loadFixture<{ joints: { id: string; x: number; y: number }[] }>('m19/loose-tops.json');
  await useDesign(page, { ...low, joints: low.joints.map((j) => (j.id.startsWith('T') ? { ...j, y: 1 } : j)) });
  await expectGuide(page, 4, TOPS);
  await expect.poll(() => ringsAt(page)).toContain('1,1');
  expect(await ringsAt(page)).toContain('3,1');
  expect((await guideRings(page)).map((r) => r.y), 'none at 1.5 m').not.toContain(1.5);
});

test('AC-M19-18: a stable bridge that fails says "Close!" and outlines Explain; Test works without Force Analysis', async ({ page }) => {
  await openFirstCrossing(page, build.url());
  await useDesign(page, fixture('joined-half-metre'));
  await expectGuide(page, 5, forces('mouse'));
  expect(await test_(page, mouseHand(page))).toBe(false);
  await expectGuide(page, 6, CLOSE);
  await expect(byTestId(page, 'result-explain')).toHaveAttribute('data-guide', 'true');
});

// Revised 2026-12-23 (the user agreed): the open Explain panel covered the right half of the bridge, rings included.
test('AC-M19-18: while the guide shows, going back to Build closes Explain, so no ring is covered; once skipped it stays', async ({ page }) => {
  test.setTimeout(90_000);
  await openFirstCrossing(page, build.url());
  const hand = mouseHand(page);
  await hand.press('lay-road');
  const explain = async () => {
    expect(await test_(page, hand), 'fixture check: the bare road fails').toBe(false);
    await hand.press('result-explain');
    await expect(byTestId(page, 'explain-panel'), 'fixture check: Explain is open').toBeVisible();
  };
  for (const route of ['back', 'replay', 'esc', 'outside'] as const) {
    await explain();
    if (route === 'back') await hand.press('result-back');
    if (route === 'replay') {
      await hand.press('result-replay');
      await expect(byTestId(page, 'explain-panel'), 'it stays open through the replay').toBeVisible();
      await hand.press('replay-build');
    }
    if (route === 'esc') await page.keyboard.press('Escape');
    if (route === 'outside') await page.mouse.click(5, page.viewportSize()!.height - 5);
    await expect(byTestId(page, 'result-panel'), route).toBeHidden();
    await expect(panel(page), `${route}: in Build with the guide`).toBeVisible();
    await expect(byTestId(page, 'explain-panel'), route).toBeHidden();
  }
  await hand.press('material-wood');
  await expect.poll(() => ringsAt(page)).toContain('1,1.5');
  await expectRingRules(page);

  await hand.press('guide-skip');
  await explain();
  await hand.press('result-back');
  await expect(byTestId(page, 'result-panel')).toBeHidden();
  await expect(byTestId(page, 'explain-panel'), 'without the guide it stays open, as before').toBeVisible();
});

test.describe('iPad (touch)', () => {
  test.use(IPAD);

  test('AC-M19-18: "Tap" after a touch and "Click" after the mouse, following the last pointer used', async ({ page }) => {
    await openFirstCrossing(page, build.url(), IPAD_LANDSCAPE);
    const finger = await touchHand(page);
    await useDesign(page, fixture('one-triangle'));
    await finger.press('material-wood');
    await expectGuide(page, 3, triangles(1, 'touch'));
    const mouse = mouseHand(page);
    await mouse.press('material-wood');
    await expectGuide(page, 3, triangles(1, 'mouse'));
    await finger.press('material-wood');
    await expectGuide(page, 3, triangles(1, 'touch'));
    await useDesign(page, fixture('joined-1.5m'));
    await expectGuide(page, 5, forces('touch'));
  });
});
