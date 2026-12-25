// M23 slice 1: a level's card on the screen (AC-M23-02, 04, and the touch and mouse words of 03). Contract: support/page.ts. When it shows, and
// what closing it saves, is s1-cards.test.ts.
import { expect, test } from '@playwright/test';
import { byTestId, design, editor, useTestBuild } from '../../support/game';
import { fitView } from '../../support/grid';
import { focused } from '../m20/support/test-run';
import { bottom, boxOf, contextOf, controlBoxes, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, press, right, type Box, type View } from '../m20/support/toolbar';
import { expectTouchable } from '../../support/touch';
import { box, cameraOf, covers, cutOffIn, freeRect, inside, kNLabels, moving, openLevelAs, pressScene, reopen, sceneBoxes, seenKey, watchLabels, words } from './support/page';
import { CARD_LEVELS, CARDS, say, WORDS } from './support/words';

const build = useTestBuild();
// Revised 2026-12-25 (the user's play-test: AC-M23-27 and 28): River crossing rings all three tags (it was one), and Test closes the card.
const RINGS: Record<string, readonly string[]> = { 'soft-ground': ['A3', 'A4'], 'cable-stays': ['H1', 'H2'] };

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW] as readonly View[]) {
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M23-04: ${view.name}: every card reads as approved, fits at the top centre of the scene, and covers nothing; only level 4 on a laptop needs the view moved`, async ({ page }) => {
      test.setTimeout(90_000);
      await watchLabels(page);
      for (const id of CARD_LEVELS) {
        await openLevelAs(page, build.url(), view, id);
        const card = byTestId(page, 'intro-card');
        await expect(card, id).toBeVisible();
        const { title, text, unlock } = CARDS[id];
        const spoken = `${unlock ? `${WORDS.unlocked} ` : ''}${title} ${say(text, view.touch)} ${unlock ? WORDS.tryIt : WORDS.gotIt}`;
        expect(await words(page, 'intro-card'), id).toBe(spoken);
        await expect(card.locator('svg').first(), `${id}: its picture`).toBeVisible();
        expect(await cutOffIn(page, 'intro-card'), id).toEqual([]);

        const c = await box(page, 'intro-card');
        const free = await freeRect(page);
        expect(inside(c, { x: free.x, y: free.y, width: free.width, height: free.height }), `${id}: in the scene`).toBe(true);
        expect(c.y - free.y, `${id}: at the top`).toBeLessThanOrEqual(16);
        const middle = c.x + c.width / 2;
        expect([middle > free.x + 0.3 * free.width, middle < right(free) - 0.3 * free.width], `${id}: in the middle`).toEqual([true, true]);

        const scene = await sceneBoxes(page);
        const note = await box(page, 'level-note');
        const others: [string, Box][] = [['the build area', scene.buildArea], ['the side note', note], ['Hide', await box(page, 'left-rail-toggle')], ...Object.entries(scene.supports), ...Object.entries(scene.tags), ...Object.entries(await controlBoxes(page))];
        expect(others.filter(([, b]) => covers(c, b)).map(([name]) => name), `${id}: the card covers`).toEqual([]);

        const rings = await Promise.all((await byTestId(page, 'intro-ring').all()).map(async (r) => (await r.boundingBox()) as Box));
        const marked = RINGS[id] ? RINGS[id].map((a) => scene.supports[a]) : id === 'river-crossing' ? Object.values(scene.tags) : [];
        expect(rings, `${id}: rings`).toHaveLength(marked.length);
        if (id === 'river-crossing') expect(marked, 'fixture check: the price tags').toHaveLength(3);
        for (const m of marked) expect(rings.filter((r) => inside({ x: m.x + m.width / 2, y: m.y + m.height / 2, width: 0, height: 0 }, r) && inside(r, { x: m.x - 30, y: m.y - 30, width: m.width + 60, height: m.height + 60 })), `${id}: one ring round each`).toHaveLength(1);
        const labels = await kNLabels(page);
        expect(labels, `${id}: fixture check: the labels`).toHaveLength(id === 'soft-ground' ? 4 : 0);
        for (const l of labels) {
          expect(rings.filter((r) => covers(r, l)), `${id}: a ring covers "32 kN"`).toEqual([]);
          expect(inside(l, { x: 0, y: 0, ...view.size }), `${id}: "32 kN" is on the screen`).toBe(true);
        }
        expect(await moving(page, ['intro-card', 'intro-ring']), `${id}: still`).toEqual([]);

        // Closing it leaves the view alone; Fit view is the view without a card.
        if (view.touch) await expectTouchable(page, card.locator('button'));
        const before = await cameraOf(page);
        await press(page, view, 'intro-ok');
        await expect(card).toBeHidden();
        await expect(byTestId(page, 'intro-ring')).toHaveCount(0);
        expect(await cameraOf(page), `${id}: closing it doesn't move the view`).toEqual(before);
        if (view.touch) await expectTouchable(page, byTestId(page, 'intro-again'));
        await fitView(page, view.touch ? 'tap' : 'click');
        const fitted = await cameraOf(page);
        expect(Math.abs(fitted.zoom - before.zoom), `${id}: the same size`).toBeLessThan(1e-6);
        const moved = (before.center.y - fitted.center.y) * fitted.zoom;
        if (id === 'soft-ground' && !view.touch) {
          expect(moved, `${id}: the view had moved down`).toBeGreaterThan(5);
          expect(moved, `${id}: by no more than it needs`).toBeLessThan(80);
        } else expect(Math.abs(moved), `${id}: the view hadn't moved`).toBeLessThan(0.5);
      }
    });
  });
}

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M23-02: it takes no focus, is read out once, can be reached with Tab, and "Try it" picks steel; "What’s new here?" is under the side note', async ({ page }) => {
    await openLevelAs(page, build.url(), LAPTOP, 'stronger-stuff');
    const card = byTestId(page, 'intro-card');
    await expect(card).toBeVisible();
    expect(await focused(page), 'the focus isn’t on it').not.toMatch(/^intro/);
    expect(await card.evaluate((e) => !!e.closest('[role="status"], [aria-live="polite"]'))).toBe(true);
    expect(await seenKey(page), 'showing it saves nothing').toBeNull();
    const rewritten = card.evaluate(
      (e) =>
        new Promise<number>((done) => {
          let n = 0;
          new MutationObserver((list) => (n += list.length)).observe(e, { childList: true, characterData: true, subtree: true });
          setTimeout(() => done(n), 1_000);
        }),
    );
    // Moving the mouse over the scene draws new frames; the words mustn't be written again.
    for (let i = 0; i < 10; i++) {
      await page.mouse.move(700 + 20 * i, 500);
      await page.clock.runFor(150);
    }
    expect(await rewritten).toBe(0);
    const reached: string[] = [];
    for (let i = 0; i < 40 && reached.at(-1) !== 'intro-ok'; i++) {
      await page.keyboard.press('Tab');
      reached.push(await focused(page));
    }
    expect(reached.at(-1), 'by Tab').toBe('intro-ok');
    await expect(byTestId(page, 'intro-again'), 'not while the card is up').toBeHidden();
    await page.keyboard.press('Enter');
    await expect(card).toBeHidden();
    expect(await editor(page)).toMatchObject({ tool: 'build', material: 'steel' });
    expect(await seenKey(page)).toBe('stronger-stuff');

    const again = byTestId(page, 'intro-again');
    await expect(again).toHaveText(WORDS.again);
    const [a, note, rail] = [await box(page, 'intro-again'), await box(page, 'level-note'), await box(page, 'left-rail')];
    expect(a.y, 'under the side note').toBeGreaterThanOrEqual(bottom(note) - 1);
    expect(inside(a, rail, 1), 'in the side panel').toBe(true);
    await again.click();
    await expect(card).toBeVisible();
    await reopen(page, LAPTOP, 'first-crossing');
    await expect(byTestId(page, 'level-note'), 'fixture check').toBeVisible();
    await expect(card, 'not on another level').toBeHidden();
    await expect(again, 'nor is the button').toBeHidden();
  });

  test('AC-M23-02: you can build, undo and test under it: a ring takes no press, and it’s away during the test, the result, the replay and Force Analysis', async ({ page }) => {
    await openLevelAs(page, build.url(), LAPTOP, 'soft-ground');
    const card = byTestId(page, 'intro-card');
    const rings = byTestId(page, 'intro-ring');
    const up = async (yes: boolean, when: string) => {
      await expect(card, when).toBeVisible({ visible: yes });
      await expect(rings, `${when}: rings`).toHaveCount(yes ? 2 : 0);
    };
    await up(true, 'opened');
    await pressScene(page, LAPTOP, { x: 0, y: -2 });
    expect((await editor(page)).placing?.from, 'a press on the ringed support').toEqual({ x: 0, y: -2 });
    await pressScene(page, LAPTOP, { x: 1, y: -1 });
    await page.keyboard.press('Escape');
    expect((await design(page)).members).toHaveLength(1);
    await byTestId(page, 'undo').click();
    expect((await design(page)).members).toHaveLength(0);
    await up(true, 'after building');

    // The rings stay on their supports when the view moves.
    const camera = await cameraOf(page);
    await page.evaluate((c) => window.__bridgeTest!.setCamera({ center: { x: c.center.x + 1, y: c.center.y } }), camera);
    const { supports } = await sceneBoxes(page);
    await expect.poll(async () => Math.abs(((await rings.first().boundingBox())!.x + (await rings.first().boundingBox())!.width / 2) - (supports.A3.x + supports.A3.width / 2))).toBeLessThan(2);

    await byTestId(page, 'analysis-toggle').click();
    await up(false, 'Force Analysis');
    await byTestId(page, 'analysis-toggle').click();
    await up(true, 'Force Analysis closed');
    await byTestId(page, 'test-start').click();
    await up(false, 'the test');
    await expect(byTestId(page, 'intro-again'), 'the test').toBeHidden();
    for (let i = 0; i < 40 && !(await byTestId(page, 'result-panel').isVisible()); i++) await page.clock.runFor(500);
    await up(false, 'the result');
    await byTestId(page, 'result-replay').click();
    await up(false, 'the replay');
    await byTestId(page, 'replay-close').click();
    await byTestId(page, 'result-back').click();
    await up(false, 'back in Build: Test closed it');
    expect(await seenKey(page)).toBe('soft-ground');
  });

  test('AC-M23-04: "What’s new here?" makes room again, and with the Stone arch’s grid message both are in view', async ({ page }) => {
    await openLevelAs(page, build.url(), LAPTOP, 'soft-ground', { seen: 'soft-ground' });
    await expect(byTestId(page, 'intro-card')).toBeHidden();
    const plain = await cameraOf(page);
    await byTestId(page, 'intro-again').click();
    await expect(byTestId(page, 'intro-card')).toBeVisible();
    await expect.poll(async () => (await cameraOf(page)).center.y).toBeGreaterThan(plain.center.y);
    expect(covers(await box(page, 'intro-card'), (await sceneBoxes(page)).buildArea)).toBe(false);

    await openLevelAs(page, build.url(), LAPTOP, 'stone-arch');
    await expect(byTestId(page, 'intro-card')).toBeVisible();
    await expect(byTestId(page, 'grid-note')).toBeVisible();
    expect(covers(await box(page, 'intro-card'), await boxOf(page, '.left-rail'))).toBe(false);
  });
});
