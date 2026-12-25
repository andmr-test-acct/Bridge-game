// M19b2 acceptance: the guide shows you where, and never gets in the way (AC-M19-18; revised 2026-12-23 after the play-test).
//
// Contract: tests/acceptance/m19/support/guide.ts (test IDs, data-guide, storage) and tests/support/hook-m19b2.ts (getGuide().marks).
// The texts are AC-M19-17's (support/guide-texts.ts); guide-step.test.ts fixes guideStep and every state of the marks, so the tests
// here only check that the screen follows it.
// Guide fixes revision, 2026-12-23: after a real fall the card says the road folded.
// Revised 2026-12-25 (the user's play-test: AC-M23-22 and 24): the marks are 1 m above the road (they were at 1.5 m), and the badge's card comes before the guide's last.
import { expect, test, type Page } from '@playwright/test';
import { fastForwardUntil } from '../../support/clock';
import { byTestId, design, editor, loadFixture, useTestBuild } from '../../support/game';
import { guideInfo, guideMarks, markList } from '../../support/hook-m19b2';
import { useDesign } from '../../support/loop';
import { Fingers, IPAD, IPAD_LANDSCAPE } from '../../support/touch';
import { expectGuide, expectOutlined, mouseHand, openFirstCrossing, openWelcome, panel, screenOf, test_, touchHand, welcome, type World } from './support/guide';
import { BUILD, CLOSE, DONE, FELL, FOLDED_WOOD, FORCES, GAVE_WAY, HEADING, inspect, RETEST, ROAD, ROAD_GO_ON, stopNote, TAKE_OUT, TEST, TOO_DEAR, tooFar, tops, TOPS_BUILD, TOPS_WOOD, triangles, WELCOME, WOOD } from './support/guide-texts';

const build = useTestBuild();
const fixture = (name: string) => loadFixture(`m19/${name}.json`);
const isPlacing = async (page: Page) => !!(await editor(page)).placing;
const P = (x: number, y = 0): World => ({ x, y });

/** Every mark lets clicks through to the canvas. */
async function expectMarksOpen(page: Page) {
  const marks = await guideMarks(page);
  expect(marks.length, 'marks shown').toBeGreaterThan(0);
  for (const m of marks) {
    const under = await page.evaluate((s) => {
      const box = document.querySelector('[data-testid="scene-canvas"]')!.getBoundingClientRect();
      return document.elementFromPoint(box.left + s.x, box.top + s.y)?.getAttribute('data-testid');
    }, m.screen);
    expect(under, `mark ${m.n} takes no clicks`).toBe('scene-canvas');
  }
}

test('AC-M19-18: the welcome card comes first: "Show me how" starts step 1; nothing is outlined or marked until then', async ({ page }) => {
  await openWelcome(page, build.url());
  await expect(welcome(page)).toContainText(HEADING);
  await expect(welcome(page)).toContainText(WELCOME);
  await expect(byTestId(page, 'guide-start')).toHaveText('Show me how');
  await expect(byTestId(page, 'guide-decline')).toHaveText("I'll work it out");
  await expect(panel(page)).toBeHidden();
  await expect(page.locator('[data-guide="true"]')).toHaveCount(0);
  expect(await guideMarks(page)).toEqual([]);
  await byTestId(page, 'guide-start').click();
  await expect(welcome(page)).toBeHidden();
  await expectGuide(page, 1, ROAD);
});

test('AC-M19-18: the card has a heading, the step, "Step n of 6" and Skip, out of the left rail; nothing is done for you', async ({ page }) => {
  await openFirstCrossing(page, build.url());
  await expectGuide(page, 1, ROAD);
  await expect(panel(page)).toContainText(HEADING);
  await expect(byTestId(page, 'level-note')).toBeHidden();
  await expect(byTestId(page, 'left-rail'), 'the rail has nothing to show').toBeHidden();
  await expect(byTestId(page, 'guide-skip')).toHaveText('Skip');
  const box = (await panel(page).boundingBox())!;
  const canvas = (await byTestId(page, 'scene-canvas').boundingBox())!;
  expect(Math.abs(box.x + box.width / 2 - (canvas.x + canvas.width / 2)), 'at the centre').toBeLessThanOrEqual(2);
  await expectOutlined(page, ['lay-road']);
  expect(await guideMarks(page), 'no marks for the road').toEqual([]);
  expect((await design(page)).members, 'nothing is placed for you').toEqual([]);
  expect((await editor(page)).material, 'nothing is chosen for you').toBe('road');
  await byTestId(page, 'guide-skip').click();
  await expect(panel(page)).toBeHidden();
  await expect(byTestId(page, 'level-note')).toBeVisible();
  expect(await guideInfo(page)).toBeNull();
  await expect(page.locator('[data-guide="true"]')).toHaveCount(0);
});

test('AC-M19-18: the outlined button pulses, and stays still, outlined, with reduced motion', async ({ page }) => {
  await openFirstCrossing(page, build.url());
  const look = (id: string) =>
    byTestId(page, id).evaluate((e) => {
      const s = getComputedStyle(e);
      return { outline: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2, moves: s.animationName !== 'none' && s.animationIterationCount === 'infinite' };
    });
  await expectOutlined(page, ['lay-road']);
  expect(await look('lay-road')).toEqual({ outline: true, moves: true });
  expect((await look('test-start')).moves, 'only the outlined one').toBe(false);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await look('lay-road')).toEqual({ outline: true, moves: false });
});

test('AC-M19-18: by mouse, the text, the outlines and the marks follow each step, and finished steps end the wood', async ({ page }) => {
  test.setTimeout(60_000);
  await openFirstCrossing(page, build.url());
  const hand = mouseHand(page);

  await hand.press('lay-road');
  await expectGuide(page, 2, TEST);
  await expectOutlined(page, ['test-start']);
  expect(await page.evaluate(() => window.__bridgeTest!.getSim()), 'nothing is tested for you').toBeNull();

  expect(await test_(page, hand), 'fixture check: the bare road fails').toBe(false);
  await expectGuide(page, null, FELL);
  await expectOutlined(page, ['result-back']);
  await hand.press('result-back');
  await expectGuide(page, 3, FOLDED_WOOD); // Guide fixes revision
  await expectOutlined(page, ['material-wood']);
  expect((await editor(page)).material, 'Wood is not chosen for you').toBe('road');
  await hand.press('material-wood');
  await expectGuide(page, 3, triangles(1, 0));
  await expect.poll(() => markList(page)).toEqual(['1@0,0 next', '2@1,1 later', '3@2,0 later']);
  await expectMarksOpen(page);
  await expect(panel(page)).not.toContainText('To stop laying wood');

  // You can place a piece anywhere else, and stop with Esc, as the card says.
  await hand.at(P(0));
  await expect(panel(page)).toContainText(stopNote());
  await hand.at(P(1, 1.5));
  expect((await design(page)).joints.some((j) => j.x === 1 && j.y === 1.5), 'a joint off the marks').toBe(true);
  await page.keyboard.press('Escape');
  await expect(panel(page)).not.toContainText('To stop laying wood');
  await hand.press('undo');

  // Following the marks: 1, 2, 3, then 2 and 3 of each next triangle.
  await hand.at(P(0));
  await expectGuide(page, 3, triangles(2, 0));
  await hand.at(P(1, 1));
  await expectGuide(page, 3, triangles(3, 0));
  await hand.at(P(2));
  await expectGuide(page, 3, triangles(2, 1));
  await expect.poll(() => markList(page)).toEqual(['1@2,0 done', '2@3,1 next', '3@4,0 later']);
  for (const p of [P(3, 1), P(4), P(5, 1), P(6), P(7, 1)]) await hand.at(p);
  expect(await isPlacing(page), 'still going before the last click').toBe(true);
  await hand.at(P(8));
  expect((await design(page)).members.length).toBe(12);
  expect(await isPlacing(page), 'the last triangle ends the wood').toBe(false);
  expect((await editor(page)).material, 'and changes nothing else').toBe('wood');

  await expectGuide(page, 4, tops(1));
  await expect(panel(page)).not.toContainText('To stop laying wood');
  await expect.poll(() => markList(page)).toEqual(['1@1,1 next', '2@3,1 later', '3@5,1 later', '4@7,1 later']);
  await expectMarksOpen(page);
  await hand.at(P(1, 1));
  await hand.at(P(3, 1));
  await expectGuide(page, 4, tops(3));
  await hand.at(P(5, 1));
  await hand.at(P(7, 1));
  expect((await design(page)).members.length).toBe(15);
  expect(await isPlacing(page), 'the last top ends the wood').toBe(false);

  await expectGuide(page, 5, FORCES);
  await expectOutlined(page, ['analysis-toggle', 'test-start']);
  expect(await guideMarks(page)).toEqual([]);
  await expect(byTestId(page, 'analysis-bar'), 'Force Analysis isn’t opened for you').toBeHidden();
  await hand.press('analysis-toggle');
  await expectGuide(page, 5, inspect());
  await hand.look(P(4, 1));
  await expect(byTestId(page, 'member-tooltip'), 'fixture check: inspected').toBeVisible();
  await expectGuide(page, 6, RETEST);
  await expectOutlined(page, ['test-start']);

  expect(await test_(page, hand), 'Test works with Force Analysis open').toBe(true);
  // The badge's card comes first (AC-M23-24).
  await fastForwardUntil(page, () => byTestId(page, 'badge-card').isVisible(), 3_000, 100);
  await hand.press('badge-ok');
  await expectGuide(page, null, DONE);
  await expectOutlined(page, ['result-next']);
  await hand.press('result-next');
  await expect(panel(page)).toBeHidden();
  await expect(byTestId(page, 'level-note'), 'on Wider gap').toBeVisible();
});

test('AC-M19-18: changing step partway doesn’t end the wood: only a finished step does; nor does it without the guide', async ({ page }) => {
  await openFirstCrossing(page, build.url());
  const hand = mouseHand(page);
  // Road laid by hand: the last piece ends it.
  await hand.at(P(0));
  await hand.at(P(2));
  await expectGuide(page, 1, ROAD_GO_ON);
  await expect(byTestId(page, 'lay-road'), 'greyed out, so not outlined').not.toHaveAttribute('data-guide', 'true');
  await hand.at(P(4));
  await hand.at(P(6));
  expect(await isPlacing(page)).toBe(true);
  await hand.at(P(8));
  expect(await isPlacing(page), 'the road is finished').toBe(false);
  // Wood before any test: the first piece moves the guide from "test" to "triangles", and the wood goes on.
  await expectGuide(page, 2, TEST);
  await hand.press('material-wood');
  await hand.at(P(0));
  await hand.at(P(1, 1.5));
  await expectGuide(page, 3, triangles(3, 0));
  expect(await isPlacing(page), 'partway through the triangle').toBe(true);

  await page.keyboard.press('Escape');
  await hand.press('guide-skip');
  await useDesign(page, fixture('one-triangle'));
  for (const p of [P(2), P(3, 1.5), P(4), P(5, 1.5), P(6), P(7, 1.5), P(8)]) await hand.at(p);
  expect((await design(page)).members.length, 'fixture check: all four triangles').toBe(12);
  expect(await isPlacing(page), 'without the guide the chain goes on, as AC-M13-07 says').toBe(true);
});

test('AC-M19-18: a stable bridge that fails: "Close!" outlines Help me fix it, then its Back to build; in Build it says what to do', async ({ page }) => {
  await openFirstCrossing(page, build.url());
  await useDesign(page, fixture('joined-half-metre'));
  await expectGuide(page, 5, FORCES);
  const hand = mouseHand(page);
  expect(await test_(page, hand), 'Test works without Force Analysis').toBe(false);
  await expectGuide(page, null, CLOSE);
  await expectOutlined(page, ['result-fix']); // M23 revision
  await hand.press('result-fix');
  await expect(byTestId(page, 'fix-panel')).toBeVisible();
  await expect(panel(page), 'the card steps aside for the strip').toBeHidden();
  await expectOutlined(page, ['fix-back']);
  await hand.press('fix-back');
  await expectGuide(page, 6, GAVE_WAY);
  await expectOutlined(page, ['test-start']);
});

// Revised 2026-12-23 (Select left on with Wood chosen; the user agreed). Open Force Analysis turns Select and Force Analysis on.
test('AC-M19-18: after Open Force Analysis, doing only what the card says gets you back to laying wood', async ({ page }) => {
  test.setTimeout(60_000);
  await openFirstCrossing(page, build.url());
  const hand = mouseHand(page);
  const seeWhy = async () => {
    await useDesign(page, fixture('loose-tops'));
    expect(await test_(page, hand), 'fixture check: fails').toBe(false);
    await expectGuide(page, null, FELL);
    await hand.press('result-fix'); // M23 revision: was Explain, then See it
    await hand.press('fix-where');
    await hand.press('fix-more');
    await expect(byTestId(page, 'analysis-bar'), 'fixture check: Force Analysis').toBeVisible();
    expect((await editor(page)).tool, 'fixture check: it turns Select on').toBe('select');
  };
  /** The card says `text`, with only `id` outlined: press whatever is outlined. */
  const follow = async (text: string, id: string) => {
    await expectGuide(page, 4, text);
    await expectOutlined(page, [id]);
    expect(await guideMarks(page), 'no marks yet').toEqual([]);
    await page.locator('[data-guide="true"]').click();
  };
  const layOneTop = async () => {
    await expectGuide(page, 4, tops(1));
    await expect.poll(() => markList(page)).toHaveLength(4);
    await expectMarksOpen(page);
    const before = (await design(page)).members.length;
    for (let i = 0; i < 2; i++) await hand.at((await guideMarks(page)).find((m) => m.state === 'next')!);
    expect((await design(page)).members.length, 'a piece of wood is laid').toBe(before + 1);
    expect(await isPlacing(page)).toBe(true);
  };

  // Road is still the material: the card asks for Build, and then for Wood (revised 2026-12-23, agreed).
  await seeWhy();
  await follow(TOPS_BUILD, 'tool-build');
  await follow(TOPS_WOOD, 'material-wood');
  await layOneTop();
  // Wood is chosen this time: straight to Build.
  await page.keyboard.press('Escape');
  await seeWhy();
  await follow(TOPS_BUILD, 'tool-build');
  await layOneTop();
});

// Revised 2026-12-23 (Wood pressed with a piece selected turned it into wood; the user agreed).
test('AC-M19-18: with a road piece selected, doing what the card says (Build, then Wood) doesn’t change the bridge', async ({ page }) => {
  await openFirstCrossing(page, build.url());
  const hand = mouseHand(page);
  await useDesign(page, fixture('one-triangle'));
  await expectGuide(page, 3, WOOD);
  await hand.press('tool-select');
  await hand.at(P(5));
  expect((await editor(page)).selection, 'fixture check: a road piece is selected').toMatchObject({ kind: 'member' });
  const before = await design(page);

  for (const [text, id] of [[BUILD, 'tool-build'], [WOOD, 'material-wood']] as const) {
    await expectGuide(page, 3, text);
    await expectOutlined(page, [id]);
    await page.locator('[data-guide="true"]').click();
  }
  await expectGuide(page, 3, triangles(1, 1));
  await expect.poll(() => markList(page)).toHaveLength(3);
  expect(await design(page), 'the bridge is as it was').toEqual(before);
});

// Revised 2026-12-23 (second play-test; the user agreed): tops too far apart for one piece of wood.
for (const touch of [false, true]) {
  test.describe(touch ? 'by touch' : 'by mouse', () => {
    if (touch) test.use(IPAD);
    test(`AC-M19-18: tops too far apart, ${touch ? 'by touch' : 'by mouse'}: following the card (Select, drag 6 up, Build, join 5 and 6) reaches forces`, async ({ page }) => {
      await openFirstCrossing(page, build.url(), touch ? IPAD_LANDSCAPE : undefined);
      const hand = touch ? await touchHand(page) : mouseHand(page);
      await useDesign(page, fixture('far-tops'));
      await hand.press('material-wood');
      await expectGuide(page, 4, tooFar(5));
      await expectOutlined(page, ['tool-select']);
      await expect(panel(page).locator('b', { hasText: 'Select' })).toBeVisible();
      await expect.poll(async () => (await guideMarks(page)).map((m) => m.state)).toEqual(['done', 'done', 'done', 'done', 'later', 'next']);
      // Trying to join them anyway lays nothing, and the card still says why.
      const before = (await design(page)).members.length;
      await hand.at(P(5, 1));
      await hand.at(P(7, 0.5));
      expect((await design(page)).members.length, 'too long to lay').toBe(before);
      await expectGuide(page, 4, tooFar(5));

      await hand.press('tool-select');
      await expectGuide(page, 4, tooFar(5));
      await expectOutlined(page, []);
      await expect.poll(async () => (await guideMarks(page)).map((m) => m.state)).toEqual(['done', 'done', 'done', 'done', 'later', 'next']);
      await expectMarksOpen(page);
      const from = await screenOf(page, P(7, 0.5));
      const to = await screenOf(page, P(7, 1));
      if (touch) await (await Fingers.on(page)).drag(from, to);
      else {
        await page.mouse.move(from.x, from.y);
        await page.mouse.down();
        await page.mouse.move(to.x, to.y, { steps: 8 });
        await page.mouse.up();
      }
      expect((await design(page)).joints.find((j) => j.id === 'T6'), 'dragged up one square').toMatchObject({ x: 7, y: 1 });

      await expectGuide(page, 4, TOPS_BUILD);
      await expectOutlined(page, ['tool-build']);
      await hand.press('tool-build');
      await expectGuide(page, 4, tops(5, touch ? 'touch' : 'mouse', 6));
      await hand.at(P(5, 1));
      await hand.at(P(7, 1));
      await expectGuide(page, 5, FORCES);
      expect(await isPlacing(page), 'the last top ends the wood').toBe(false);
    });
  });
}

test('AC-M19-18: a bridge that holds but is over budget: "It held, but it cost too much", with no way on but Back to build', async ({ page }) => {
  await openFirstCrossing(page, build.url());
  // The reference with the same truss again under the road. Probed 2026-12-23: $2,842 of $2,750, stable, wins.
  type Raw = { joints: { id: string; x: number; y: number }[]; members: { id: string; a: string; b: string }[] };
  const d = loadFixture<Raw>('m19/joined-1.5m.json');
  const top = (id: string) => id.startsWith('T');
  const under = (id: string) => (top(id) ? `U${id}` : id);
  await useDesign(page, {
    ...d,
    joints: [...d.joints, ...d.joints.filter((j) => top(j.id)).map((j) => ({ ...j, id: under(j.id), y: -j.y }))],
    members: [...d.members, ...d.members.filter((m) => top(m.a) || top(m.b)).map((m) => ({ ...m, id: `X${m.id}`, a: under(m.a), b: under(m.b) }))],
  });
  expect(await test_(page, mouseHand(page)), 'not a pass').toBe(false);
  await expect(byTestId(page, 'result-status'), 'fixture check').toContainText('over budget');
  await expectGuide(page, null, TOO_DEAR);
  await expectOutlined(page, ['result-back']);
  await expect(byTestId(page, 'result-next'), 'over budget still opens no level (AC-M6-07, 09)').toBeHidden();
  await byTestId(page, 'result-back').click();
  await expectGuide(page, 6, TAKE_OUT);
});

// Revised 2026-12-23 (the user agreed): the open Explain panel covered the right half of the bridge, marks included. M23 revision: Help me fix it
// always closes on the way to Build, and its card waits for the guide (AC-M23-48).
test('AC-M19-18: while the guide shows, Help me fix it brings nothing to Build, so no mark is covered; once skipped a second fall’s tip comes', async ({ page }) => {
  test.setTimeout(90_000);
  await openFirstCrossing(page, build.url());
  const hand = mouseHand(page);
  await hand.press('lay-road');
  const fix = async () => {
    expect(await test_(page, hand), 'fixture check: the bare road fails').toBe(false);
    await hand.press('result-fix');
    await expect(byTestId(page, 'fix-panel'), 'fixture check: it’s open').toBeVisible();
  };
  for (const route of ['back', 'replay', 'esc', 'outside'] as const) {
    await fix();
    if (route === 'back') await hand.press('fix-back');
    if (route === 'replay') {
      await hand.press('fix-close');
      await hand.press('result-replay');
      await hand.press('replay-build');
    }
    if (route === 'esc') for (const from of ['fix-panel', 'result-panel']) {
      await expect(byTestId(page, from)).toBeVisible();
      await page.keyboard.press('Escape');
    }
    if (route === 'outside') await page.mouse.click(5, page.viewportSize()!.height / 2);
    await expect(byTestId(page, 'result-panel'), route).toBeHidden();
    await expect(panel(page), `${route}: in Build with the guide`).toBeVisible();
    for (const id of ['fix-panel', 'fix-note']) await expect(byTestId(page, id), `${route}: ${id}`).toBeHidden();
  }
  await hand.press('material-wood');
  await expect.poll(() => markList(page)).toHaveLength(3);
  await expectMarksOpen(page);

  await hand.press('guide-skip');
  await fix();
  await hand.press('fix-back');
  await expect(byTestId(page, 'fix-panel')).toBeHidden();
  await expect(byTestId(page, 'fix-note'), 'without the guide the tip comes too').toBeVisible();
});

test.describe('iPad (touch)', () => {
  test.use(IPAD);

  test('AC-M19-18: "tap" after a touch and "click" after the mouse; by touch, Cancel is named and outlined while wood is laid', async ({ page }) => {
    await openFirstCrossing(page, build.url(), IPAD_LANDSCAPE);
    const finger = await touchHand(page);
    await useDesign(page, fixture('one-triangle'));
    await finger.press('material-wood');
    await expectGuide(page, 3, triangles(1, 1, 'touch'));
    const mouse = mouseHand(page);
    await mouse.press('material-wood');
    await expectGuide(page, 3, triangles(1, 1, 'mouse'));
    await finger.press('material-wood');
    await expectGuide(page, 3, triangles(1, 1, 'touch'));

    await finger.at(P(2));
    await expectGuide(page, 3, triangles(2, 1, 'touch'));
    await expect(panel(page)).toContainText(stopNote('touch'));
    await expectOutlined(page, ['cancel-placement']);
    await finger.press('cancel-placement');
    expect(await isPlacing(page)).toBe(false);
    await expect(panel(page)).not.toContainText('To stop laying wood');
    await expectOutlined(page, []);
  });
});
