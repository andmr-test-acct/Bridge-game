// M23's play-test fixes on the screen: the badge's card, the unlock's, the celebration, the rings, the price tags and the guide's marks by touch
// (AC-M23-22 to 26, 28, 29). Contract: support/page.ts. When a card comes, and what falls, is fixes-game.test.ts.
//
// CONTRACT: "badge-card" (the large badge, an svg; the title; the text; "badge-ok"), "unlock-card" as before without a label, and ADDED
//   "celebration": one canvas over the scene, there only while pieces fall.
import { expect, test, type Page } from '@playwright/test';
import { fastForwardUntil } from '../../support/clock';
import { byTestId, design, editor, useTestBuild } from '../../support/game';
import { keepGuide } from '../../support/guide-flag';
import { drawnPiers } from '../../support/hook-m16';
import { drawnStructure } from '../../support/hook-m14';
import { drawnVehicles, effects } from '../../support/hook-m14b';
import { guideMarks } from '../../support/hook-m19b2';
import { useDesign } from '../../support/loop';
import { expectTouchable, IPAD, IPAD_LANDSCAPE } from '../../support/touch';
import { openFirstCrossing, touchHand } from '../m19/support/guide';
import { COST_IDS, kept, RIVER, RIVER_BRIDGES, savedRecord } from '../m17/support/engineer';
import { engineerLine, panelFaults } from '../m17/support/panel';
import { focused, toResult } from '../m20/support/test-run';
import { contextOf, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, press, type Box, type View } from '../m20/support/toolbar';
import { box, covers, cutOffIn, firstShown, freeRect, inside, moving, openLevelAs, pressScene, untilShown, wait, watchFirstShown, words } from './support/page';
import { FIXES, WORDS } from './support/words';

const build = useTestBuild();
const FIRST = 'first-crossing';
const GAP = 'wider-gap';
const SEEN = ['demo', ...COST_IDS].join();
const { title, text, first, next, great } = FIXES.badge;
const card = (page: Page) => byTestId(page, 'badge-card');
const falling = (page: Page) => byTestId(page, 'celebration');

/** Everything a card mustn't cover: the pieces, the vehicles, the piers bought and the result panel. */
async function inTheWay(page: Page): Promise<[string, Box][]> {
  const s = await drawnStructure(page);
  const span = (name: string, pts: { x: number; y: number }[], r: number): [string, Box] => {
    const [x, y] = [Math.min(...pts.map((p) => p.x)) - r, Math.min(...pts.map((p) => p.y)) - r];
    return [name, { x, y, width: Math.max(...pts.map((p) => p.x)) + r - x, height: Math.max(...pts.map((p) => p.y)) + r - y }];
  };
  return [
    ...s.members.map((m) => span(`piece ${m.id}`, [m.from, m.to], m.width / 2)),
    ...(await drawnVehicles(page)).map((v) => span(`vehicle ${v.index}`, v.box, 0)),
    ...(await drawnPiers(page)).filter((p) => p.state === 'bought').map((p) => [`pier ${p.id}`, { x: p.box.x, y: p.box.y, width: p.box.w, height: p.box.h }] as [string, Box]),
    ['the result panel', await box(page, 'result-panel')],
  ];
}
async function pass(page: Page, view: View, id: string, bridge: unknown = kept(id)) {
  await openLevelAs(page, build.url(), view, id, { seen: SEEN });
  await useDesign(page, bridge);
  await toResult(page, view);
}
/** The colours on the celebration's canvas, and how many of its points have something on them. */
const drawnOn = (page: Page) =>
  falling(page).evaluate((c) => {
    const { width, height } = c as HTMLCanvasElement;
    const { data } = (c as HTMLCanvasElement).getContext('2d')!.getImageData(0, 0, width, height);
    const colours: Record<string, number> = {};
    const columns = new Set<number>();
    for (let i = 0; i < data.length; i += 4)
      if (data[i + 3] === 255) {
        const k = `${data[i]},${data[i + 1]},${data[i + 2]}`;
        colours[k] = (colours[k] ?? 0) + 1;
        columns.add(Math.floor((4 * ((i / 4) % width)) / width));
      }
    return { colours, quarters: columns.size };
  });

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW] as readonly View[]) {
  test.describe(view.name, () => {
    test.use(contextOf(view));

    // Three lots, so that no test runs long.
    for (const lot of [0, 1, 2])
      test(`AC-M23-24: ${view.name}: the badge’s card at the top centre, hiding no bridge, vehicle, bought pier or result panel, on every level (${lot + 1} of 3)`, async ({ page }) => {
        test.setTimeout(90_000);
        for (const id of COST_IDS.filter((_, i) => i % 3 === lot)) {
          await pass(page, view, id);
          await untilShown(page, 'badge-card');
          const button = id === GAP || id === RIVER ? next : great;
          expect(await words(page, 'badge-card'), id).toBe(`${title} ${first} ${button}`);
          await expect(card(page).locator('svg').first(), 'the badge').toBeVisible();
          expect((await card(page).locator('svg').first().boundingBox())!.width, `${id}: a large badge`).toBeGreaterThanOrEqual(90);
          expect(await cutOffIn(page, 'badge-card'), id).toEqual([]);
          const c = await box(page, 'badge-card');
          const free = await freeRect(page);
          expect(inside(c, free), `${id}: in the scene`).toBe(true);
          expect(c.y - free.y, `${id}: at the top`).toBeLessThanOrEqual(16);
          expect(Math.abs(c.x + c.width / 2 - (free.x + free.width / 2)), `${id}: in the middle`).toBeLessThan(0.1 * free.width);
          expect((await inTheWay(page)).filter(([, b]) => covers(c, b)).map(([name]) => name), `${id}: covered`).toEqual([]);
          for (const other of ['unlock-card', 'guide-panel', 'bridge-card']) await expect(byTestId(page, other), `${id}: ${other} waits`).toBeHidden();
          if (view.touch) await expectTouchable(page, byTestId(page, 'badge-ok'));
        }
      });

    test(`AC-M23-23: ${view.name}: with the longest gap and all four hints used, every line of the result shows without scrolling, on at most two lines`, async ({ page }) => {
      await openLevelAs(page, build.url(), view, RIVER, { seen: SEEN, levels: { [RIVER]: savedRecord(2, 7000, null, 4) } });
      await useDesign(page, RIVER_BRIDGES[6392]);
      await toResult(page, view);
      await expect(engineerLine(page)).toHaveText(FIXES.gap.replace('{n}', '$180'));
      await expect(byTestId(page, 'result-hints'), 'fixture check').toHaveText('Hints used: 4 of 4');
      expect(await panelFaults(page)).toEqual([]);
      expect(await panelFaults(page, { 'result-engineer': FIXES.gap.replace('{n}', '$1,190') }), 'the longest').toEqual([]);
    });

    test(`AC-M23-25: ${view.name}: steel, then cable, after the badge: the words, the picture and paper confetti, whole, and hiding nothing`, async ({ page }) => {
      test.setTimeout(90_000);
      for (const [id, material] of [[GAP, 'steel'], [RIVER, 'cable']] as const) {
        await pass(page, view, id);
        await untilShown(page, 'badge-card');
        await press(page, view, 'badge-ok');
        await expect(card(page)).toBeHidden();
        await expect(byTestId(page, 'unlock-card'), 'at once').toBeVisible();
        expect(await words(page, 'unlock-card')).toBe(`${FIXES.earned[material].title} ${FIXES.earned[material].text}`);
        await expect(byTestId(page, 'unlock-card').locator('svg').first(), 'its picture').toBeVisible();
        expect(await byTestId(page, 'unlock-card').evaluate((e) => getComputedStyle(e).backgroundImage), 'rays').toContain('repeating-conic-gradient');
        expect(await byTestId(page, 'unlock-card').locator('s').count(), 'confetti').toBeGreaterThan(10);
        expect(await cutOffIn(page, 'unlock-card'), id).toEqual([]);
        const c = await box(page, 'unlock-card');
        expect((await inTheWay(page)).filter(([, b]) => covers(c, b)).map(([name]) => name), `${id}: covered`).toEqual([]);
      }
    });
  });
}

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M23-24: half a second after the result; Next level keeps the focus and works at once; not on a later pass', async ({ page }) => {
    await watchFirstShown(page, ['result-panel', 'badge-card']);
    await pass(page, LAPTOP, FIRST);
    await untilShown(page, 'badge-card');
    await expect.poll(async () => Object.keys(await firstShown(page))).toContain('badge-card');
    const at = await firstShown(page);
    const ms = at['badge-card'] - at['result-panel'];
    expect(ms, `${ms} ms after the panel`).toBeGreaterThanOrEqual(400);
    expect(ms, `${ms} ms after the panel`).toBeLessThanOrEqual(650);
    expect(await focused(page)).toBe('result-next');
    await press(page, LAPTOP, 'result-back');
    await expect(card(page)).toBeHidden();
    await toResult(page, LAPTOP);
    await wait(page, 1_500);
    await expect(card(page), 'you have it already').toBeHidden();
    await expect(falling(page)).toBeHidden();

    await pass(page, LAPTOP, FIRST);
    await untilShown(page, 'badge-card');
    await page.keyboard.press('Enter');
    await expect.poll(() => page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe(GAP);
    await expect(card(page)).toBeHidden();
    await expect(falling(page), 'nothing goes on falling').toBeHidden();
  });

  test('AC-M23-24: closed with the keyboard, the focus goes to Next level; the later badges’ words', async ({ page }) => {
    await openLevelAs(page, build.url(), LAPTOP, GAP, { seen: SEEN, levels: { [FIRST]: savedRecord(3, 1666, kept(FIRST)) } });
    await useDesign(page, kept(GAP));
    await toResult(page, LAPTOP);
    await untilShown(page, 'badge-card');
    expect(await words(page, 'badge-card')).toBe(`${title} ${text} ${next}`);
    await byTestId(page, 'badge-ok').focus();
    await page.keyboard.press('Enter');
    await expect(byTestId(page, 'unlock-card')).toBeVisible();
    expect(await focused(page)).toBe('result-next');
  });

  test('AC-M23-24: on level 1 the guide’s last card waits until the badge’s is closed; the replay shows neither', async ({ page }) => {
    keepGuide(page);
    await openFirstCrossing(page, build.url());
    await useDesign(page, kept(FIRST));
    await toResult(page, LAPTOP);
    await expect(byTestId(page, 'guide-panel'), 'from the start').toBeHidden();
    await untilShown(page, 'badge-card');
    await expect(byTestId(page, 'guide-panel')).toBeHidden();
    await press(page, LAPTOP, 'result-replay');
    await expect(card(page), 'the replay').toBeHidden();
    await expect(falling(page), 'the replay').toBeHidden();
    await press(page, LAPTOP, 'replay-close');
    await untilShown(page, 'badge-card');
    await expect(falling(page), 'once').toBeHidden();
    await press(page, LAPTOP, 'badge-ok');
    await expect(card(page)).toBeHidden();
    await expect(byTestId(page, 'guide-panel')).toBeVisible();
  });

  test('AC-M23-24: on a world level the real bridge’s card comes when the badge’s is closed', async ({ page }) => {
    await pass(page, LAPTOP, 'stone-arch');
    await untilShown(page, 'badge-card');
    await wait(page, 1_500);
    await expect(byTestId(page, 'bridge-card')).toBeHidden();
    await press(page, LAPTOP, 'badge-ok');
    await expect(byTestId(page, 'bridge-card')).toBeVisible();
    await expect(card(page)).toBeHidden();
  });

  test('AC-M23-26: pieces rain over the whole scene as each card comes, behind it and the panel, for about 2.5 seconds, and stop no press', async ({ page }) => {
    await pass(page, LAPTOP, GAP);
    for (const [id, colours, close] of [['badge-card', ['245,166,35', '90,45,130'], 'badge-ok'], ['unlock-card', ['143,176,216'], null]] as const) {
      await untilShown(page, id);
      await expect(falling(page), `with ${id}`).toBeVisible();
      await wait(page, 1_100);
      const now = await drawnOn(page);
      expect(now.quarters, 'across the scene').toBe(4);
      for (const c of [...colours, '30,27,46']) expect(now.colours[c] ?? 0, `${id}: ${c}`).toBeGreaterThan(100);
      const over = await page.evaluate(() => {
        const mid = (sel: string) => {
          const b = document.querySelector(sel)!.getBoundingClientRect();
          return [b.x + b.width / 2, b.y + b.height / 2] as const;
        };
        const layer = (sel: string) => Number(getComputedStyle(document.querySelector(sel)!).zIndex);
        const c = document.querySelector('[data-testid="celebration"]')!.getBoundingClientRect();
        return {
          size: [c.width, c.height],
          hit: document.elementsFromPoint(...mid('.party:not([hidden])')).some((e) => e.getAttribute('data-testid') === 'celebration'),
          behind: ['.party:not([hidden])', '[data-testid="result-panel"]'].every((sel) => layer(sel) > layer('[data-testid="celebration"]')),
        };
      });
      expect(over).toEqual({ size: [1366, 768], hit: false, behind: true });
      await wait(page, 1_100);
      await expect(falling(page), 'after 2.2 s').toBeVisible();
      await wait(page, 700);
      await expect(falling(page), 'after 2.9 s: nothing is left').toHaveCount(0);
      if (close) await press(page, LAPTOP, close);
    }
    await expect(byTestId(page, 'unlock-card'), 'the card stays').toBeVisible();
    await wait(page, 3_000);
    await expect(falling(page), 'once').toHaveCount(0);
  });

  test('AC-M23-26: the flag’s own confetti still plays; a pass that earns nothing new has only that', async ({ page }) => {
    const flags = async () => {
      let n = 0;
      await press(page, LAPTOP, 'test-start');
      await fastForwardUntil(
        page,
        async () => {
          n = Math.max(n, (await effects(page)).filter((e) => e.kind === 'confetti').length);
          return byTestId(page, 'result-panel').isVisible();
        },
        60_000,
        100,
      );
      return n;
    };
    await openLevelAs(page, build.url(), LAPTOP, RIVER, { seen: SEEN, levels: { [RIVER]: savedRecord(2, 7000) } });
    await useDesign(page, RIVER_BRIDGES[6392]);
    expect(await flags(), 'the flag’s').toBe(1);
    for (let i = 0; i < 8; i++) {
      await wait(page, 200);
      await expect(falling(page)).toHaveCount(0);
    }
    await press(page, LAPTOP, 'result-back');
    await useDesign(page, kept(RIVER));
    expect(await flags(), 'with a badge too').toBe(1);
    await untilShown(page, 'badge-card');
    await expect(falling(page)).toBeVisible();
  });

  test('AC-M23-26: with Reduce Motion the cards come at once, nothing falls and nothing in them moves', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await watchFirstShown(page, ['result-panel', 'badge-card', 'celebration']);
    await pass(page, LAPTOP, GAP);
    await untilShown(page, 'badge-card');
    await expect.poll(async () => Object.keys(await firstShown(page))).toContain('badge-card');
    let at = await firstShown(page);
    expect(at['badge-card'] - at['result-panel']).toBeLessThanOrEqual(60);
    expect(await moving(page, ['badge-card'])).toEqual([]);
    await press(page, LAPTOP, 'badge-ok');
    await expect(byTestId(page, 'unlock-card')).toBeVisible();
    await wait(page, 500);
    expect(await moving(page, ['unlock-card'])).toEqual([]);
    at = await firstShown(page);
    expect(at, 'nothing fell').not.toHaveProperty('celebration');
  });
});

for (const view of [LAPTOP, IPAD_VIEW])
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M23-28: ${view.name}: a pier’s ring goes when you buy it; on Cable stays both go with the first cable, and the card stays`, async ({ page }) => {
      await openLevelAs(page, build.url(), view, RIVER, { seen: 'demo' });
      const rings = byTestId(page, 'intro-ring');
      await expect(rings).toHaveCount(3);
      const { tagBox } = (await drawnPiers(page)).find((p) => p.id === 'P1')!;
      const ring = async (b: { x: number; y: number }) => (await rings.evaluateAll((all) => all.map((e) => e.getBoundingClientRect().toJSON() as Box))).some((r) => inside({ x: b.x, y: b.y, width: 0, height: 0 }, r));
      expect(await ring(tagBox!), 'fixture check').toBe(true);
      await pressAtPx(page, view, { x: tagBox!.x + tagBox!.w / 2, y: tagBox!.y + tagBox!.h / 2 });
      await expect(rings).toHaveCount(2);
      expect(await ring(tagBox!), 'the bought one’s').toBe(false);

      await openLevelAs(page, build.url(), view, 'cable-stays', { seen: 'demo' });
      await expect(rings).toHaveCount(2);
      const h1 = await page.evaluate(() => window.__bridgeTest!.getLevel().anchors.find((a) => a.id === 'H1')!);
      await press(page, view, 'lay-road');
      await press(page, view, 'material-cable');
      await pressScene(page, view, h1);
      await pressScene(page, view, { x: 2, y: 0 });
      expect((await design(page)).members.filter((m) => m.material === 'cable'), 'fixture check').toHaveLength(1);
      await expect(rings).toHaveCount(0);
      await expect(byTestId(page, 'intro-card')).toBeVisible();
    });

    test(`AC-M23-29: ${view.name}: with a piece started, a press on a tag buys the pier, with the card up and without`, async ({ page }) => {
      for (const seen of ['demo', SEEN]) {
        await openLevelAs(page, build.url(), view, RIVER, { seen });
        await expect(byTestId(page, 'intro-card')).toBeVisible({ visible: seen === 'demo' });
        await press(page, view, 'material-wood');
        await pressScene(page, view, { x: 8, y: -2 });
        expect((await editor(page)).placing, 'fixture check: over the pier itself, a piece is started').not.toBeNull();
        const { tagBox } = (await drawnPiers(page)).find((p) => p.id === 'P1')!;
        await pressAtPx(page, view, { x: tagBox!.x + tagBox!.w / 2, y: tagBox!.y + tagBox!.h / 2 });
        await expect.poll(async () => (await drawnPiers(page)).find((p) => p.id === 'P1')!.state).toBe('bought');
        expect([(await editor(page)).placing, (await design(page)).members.length]).toEqual([null, 0]);
        await expect(byTestId(page, 'message')).toHaveText(WORDS.pierBought);
      }
    });
  });

/** Press a point of the screen, by mouse or finger. */
async function pressAtPx(page: Page, view: View, p: { x: number; y: number }): Promise<void> {
  if (view.touch) await page.touchscreen.tap(p.x, p.y);
  else await page.mouse.click(p.x, p.y);
}

test.describe('iPad (touch)', () => {
  test.use(IPAD);

  test('AC-M23-22: by touch, neighbouring marks are at least 44 px apart, and each is its own', async ({ page }) => {
    await openFirstCrossing(page, build.url(), IPAD_LANDSCAPE);
    const hand = await touchHand(page);
    await hand.press('lay-road');
    await hand.press('material-wood');
    await hand.at({ x: 0, y: 0 });
    const marks = await guideMarks(page);
    // Wood before a test: the marks come with the first piece.
    await hand.at({ x: 1, y: 1 });
    const all = [...marks, ...(await guideMarks(page))];
    expect(all.length, 'fixture check').toBeGreaterThanOrEqual(3);
    for (const a of all) for (const b of all) if (a.x !== b.x || a.y !== b.y) expect(Math.hypot(a.screen.x - b.screen.x, a.screen.y - b.screen.y)).toBeGreaterThanOrEqual(44);
    for (let i = 0; i < 20; i++) {
      const go = (await guideMarks(page)).find((m) => m.state === 'next');
      if (!go) break;
      await hand.at(go);
    }
    expect(await page.evaluate(() => window.__bridgeTest!.getCost())).toBe(1666);
  });
});
