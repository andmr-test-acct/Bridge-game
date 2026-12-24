// M23 slice 1: buying a pier, a support's card, and the discovery, on the screen (AC-M23-07, 08, 09). Contract: support/page.ts. The rules
// are in s1-build.test.ts.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, cost, useTestBuild } from '../../support/game';
import { drawnPiers, pierTapAreas } from '../../support/hook-m16';
import { drawnStructure } from '../../support/hook-m14';
import { contextOf, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, press, type Box, type View } from '../m20/support/toolbar';
import { barBox } from '../m20/support/toolbar';
import { box, covers, cutOffIn, freeRect, inside, openLevelAs, pressScene, wait, words } from './support/page';
import { supportText, WORDS } from './support/words';

const build = useTestBuild();
const RIVER = 'river-crossing';
const boughtPiers = (page: Page) => page.evaluate(() => window.__bridgeTest!.getLevel().pierSlots!.filter((p) => p.bought).map((p) => p.id));

for (const view of [LAPTOP, IPAD_VIEW] as readonly View[]) {
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M23-07: ${view.name}: "Buy" fits in every tag; pressing one buys the pier and says what to do next, and Undo takes it back`, async ({ page }) => {
      for (const id of ['heavy-river', RIVER]) {
        await openLevelAs(page, build.url(), view, id, { seen: id });
        // Revised 2026-12-24 (timing only; the coordinator approved it for the user): wait for the level's first frame; before it there are no tags to check.
        await expect.poll(async () => (await drawnPiers(page)).length, `${id}: drawn`).toBeGreaterThan(0);
        const tags = await drawnPiers(page);
        const font = '600 11px system-ui, sans-serif';
        for (const p of tags) {
          expect(p.tag, `${id} ${p.id}`).toMatch(/^Buy \$\d,\d{3}$/);
          const wide = await page.evaluate(([text, font]) => Object.assign(document.createElement('canvas').getContext('2d')!, { font }).measureText(text).width, [p.tag!, font]);
          expect(wide, `${id} ${p.id}: the words fit the tag`).toBeLessThanOrEqual(p.tagBox!.w - 4);
        }
      }
      const before = await cost(page);
      const tag = (await drawnPiers(page)).find((p) => p.id === 'P2')!.tagBox!;
      const at = { x: tag.x + tag.w / 2, y: tag.y + tag.h / 2 };
      if (view.touch) await page.touchscreen.tap(at.x, at.y);
      else await page.mouse.click(at.x, at.y);
      expect(await boughtPiers(page)).toEqual(['P2']);
      await expect(byTestId(page, 'message')).toHaveText(WORDS.pierBought);
      expect(await cost(page)).toBe(before + 2150);
      await expect.poll(async () => (await drawnPiers(page)).find((p) => p.id === 'P2')!.tag, 'its tag goes').toBeNull();
      await press(page, view, 'undo');
      expect([await boughtPiers(page), await cost(page)]).toEqual([[], before]);
    });
  });
}

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW] as readonly View[]) {
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M23-08: ${view.name}: with Select, each support and a bought pier shows its card beside it, on the screen, clear of what it’s about and of the toolbar`, async ({ page }) => {
      test.setTimeout(90_000);
      const card = byTestId(page, 'support-card');
      const check = async (id: string, thing: Box, at: { x: number; y: number }, text: string) => {
        await pressScene(page, view, at);
        await expect(card, id).toBeVisible();
        expect(await words(page, 'support-card'), id).toBe(text);
        const b = await box(page, 'support-card');
        expect(await cutOffIn(page, 'support-card'), id).toEqual([]);
        expect(inside(b, { x: 0, y: 0, ...view.size }), `${id}: on the screen`).toBe(true);
        expect(covers(b, await barBox(page)), `${id}: clear of the toolbar`).toBe(false);
        expect(covers(b, thing), `${id}: clear of what it's about`).toBe(false);
        const gap = Math.max(b.x - (thing.x + thing.width), thing.x - (b.x + b.width), b.y - (thing.y + thing.height), thing.y - (b.y + b.height));
        expect(gap, `${id}: beside it`).toBeLessThanOrEqual(40);
      };
      for (const [level, kind, kN] of [['soft-ground', 'soft', 32], ['cable-stays', 'rock', 0]] as const) {
        await openLevelAs(page, build.url(), view, level, { seen: level });
        await press(page, view, 'tool-select');
        const { anchors } = await page.evaluate(() => window.__bridgeTest!.getLevel());
        expect(anchors).toHaveLength(4);
        for (const a of anchors) {
          // The triangle on its footing.
          const { at, size: k } = (await drawnStructure(page)).anchors.find((d) => d.id === a.id)!;
          await check(`${level} ${a.id}`, { x: at.x - k, y: at.y - 0.2 * k, width: 2 * k, height: 1.9 * k }, a, supportText(kind, view.touch, kN));
        }
        await pressScene(page, view, { x: 3, y: 2.5 });
        await expect(card, 'a press on nothing').toBeHidden();
        await pressScene(page, view, anchors[0]);
        await expect(card).toBeVisible();
        await press(page, view, 'tool-build');
        await expect(card, 'the Build tool').toBeHidden();
      }

      await openLevelAs(page, build.url(), view, RIVER, { seen: RIVER });
      const area = (await pierTapAreas(page)).find((a) => a.id === 'P1')!.rects[0];
      const inIt = await page.evaluate((p) => window.__bridgeTest!.screenToWorld(p), { x: area.x + area.w / 2, y: area.y + area.h / 2 });
      await pressScene(page, view, inIt);
      expect(await boughtPiers(page), 'fixture check').toEqual(['P1']);
      await press(page, view, 'tool-select');
      const p = (await drawnPiers(page)).find((q) => q.id === 'P1')!.box;
      await check('a pier', { x: p.x, y: p.y, width: p.w, height: p.h }, inIt, supportText('pier', view.touch));
      const free = await freeRect(page);
      expect(inside(await box(page, 'support-card'), free, 1), 'clear of the side panel').toBe(true);
    });
  });
}

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));
  const low = async (page: Page) => {
    await openLevelAs(page, build.url(), LAPTOP, 'soft-ground', { seen: 'soft-ground' });
    await press(page, LAPTOP, 'material-wood');
    await pressScene(page, LAPTOP, { x: 0, y: -2 });
    await pressScene(page, LAPTOP, { x: 1, y: -1 });
  };

  test('AC-M23-09: the first piece below the road: a burst at its end, and the message for 4 seconds', async ({ page }) => {
    await low(page);
    await expect(byTestId(page, 'discovery')).toHaveText(WORDS.discovery);
    expect(await byTestId(page, 'discovery').evaluate((e) => !!e.closest('[role="status"], [aria-live="polite"]')), 'read out').toBe(true);
    expect(await cutOffIn(page, 'discovery')).toEqual([]);
    expect(inside(await box(page, 'discovery'), { x: 0, y: 0, ...LAPTOP.size })).toBe(true);
    const burst = await box(page, 'discovery-burst');
    const ends = await page.evaluate(() => [{ x: 0, y: -2 }, { x: 1, y: -1 }].map((p) => window.__bridgeTest!.worldToScreen(p)));
    const off = Math.min(...ends.map((p) => Math.hypot(p.x - burst.x - burst.width / 2, p.y - burst.y - burst.height / 2)));
    expect(off, 'centred on an end').toBeLessThanOrEqual(3);
    await wait(page, 2_000);
    await expect(byTestId(page, 'discovery')).toBeVisible();
    await wait(page, 2_500);
    await expect(byTestId(page, 'discovery')).toBeHidden();
    await expect(byTestId(page, 'discovery-burst')).toBeHidden();
  });

  test('AC-M23-09: with Reduce Motion on there’s the message and no burst', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await low(page);
    await expect(byTestId(page, 'discovery')).toHaveText(WORDS.discovery);
    await expect(byTestId(page, 'discovery-burst')).toBeHidden();
  });
});
