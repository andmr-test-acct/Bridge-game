// M23 slice 1: "Unlocked", beside the result (AC-M23-05). Contract: support/page.ts. When a pass unlocks something is s1-cards.test.ts.
import { expect, test, type Page } from '@playwright/test';
import { fastForwardUntil } from '../../support/clock';
import { byTestId, useTestBuild } from '../../support/game';
import { drawnStructure } from '../../support/hook-m14';
import { drawnPiers } from '../../support/hook-m16';
import { drawnVehicles } from '../../support/hook-m14b';
import { keepBuilding } from '../../support/whats-new';
import { useDesign } from '../../support/loop';
import { kept, RIVER, savedRecord, withPosts } from '../m17/support/engineer';
import { engineerLine } from '../m17/support/panel';
import { focused, toResult } from '../m20/support/test-run';
import { contextOf, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, press, type Box, type View } from '../m20/support/toolbar';
import { box, covers, cutOffIn, firstShown, freeRect, inside, moving, openLevelAs, untilShown, wait, watchFirstShown, words } from './support/page';
import { FIXES } from './support/words';

// Revised 2026-12-25 (the user's play-test: AC-M23-24 and 25): new words, and after the badge's card. The bridges here are dearer than the engineer's, so that the unlock
// comes by itself, except where the badge's card is closed first. The two together are fixes-cards.spec.ts.
const build = useTestBuild();
/** Three stars and no badge: a post or two more. */
const dearer = (id: string) => withPosts(kept(id), id === RIVER ? [['J2', 0, -2], ['J2', 1.25, -1]] : [['J2', 0, -1]]);
const GAP = 'wider-gap';
/** Slice 2 gives Wider gap a demo and a card of its own; they aren't what's tested here. */
const SEEN = `demo,${GAP},${RIVER}`;
const NEXT = { [GAP]: 'steel', [RIVER]: 'cable' } as const;

/** Everything the card mustn't cover: the pieces, the vehicles, the piers bought and the result panel. */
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

for (const view of [LAPTOP, LAPTOP_SMALL, IPAD_VIEW] as readonly View[]) {
  test.describe(view.name, () => {
    test.use(contextOf(view));

    test(`AC-M23-05: ${view.name}: the first pass of Wider gap says steel is unlocked, and of River crossing cable: at the top centre, clear of the bridge, the vehicle, the piers and the panel`, async ({ page }) => {
      test.setTimeout(90_000);
      for (const id of [GAP, RIVER] as const) {
        // With the engineer's line and two hints used, the panel is at its tallest here.
        await openLevelAs(page, build.url(), view, id, { levels: { [id]: savedRecord(0, null, null, 2) }, seen: SEEN });
        await useDesign(page, dearer(id));
        await toResult(page, view);
        await expect(engineerLine(page), 'fixture check').toBeVisible();
        await expect(byTestId(page, 'result-hints'), 'fixture check').toHaveText('Hints used: 2 of 4');
        await untilShown(page, 'unlock-card');
        expect(await words(page, 'unlock-card'), id).toBe(`${FIXES.earned[NEXT[id]].title} ${FIXES.earned[NEXT[id]].text}`);
        await expect(byTestId(page, 'unlock-card').locator('svg').first(), 'its picture').toBeVisible();
        expect(await cutOffIn(page, 'unlock-card'), id).toEqual([]);
        const card = await box(page, 'unlock-card');
        const free = await freeRect(page);
        expect(inside(card, free), `${id}: in the scene`).toBe(true);
        expect(card.y - free.y, `${id}: at the top`).toBeLessThanOrEqual(16);
        expect(Math.abs(card.x + card.width / 2 - (free.x + free.width / 2)), `${id}: in the middle`).toBeLessThan(0.1 * free.width);
        const parts = await inTheWay(page);
        expect(parts.map(([name]) => name.split(' ')[0]), 'fixture check').toEqual(expect.arrayContaining(['piece', 'vehicle', ...(id === RIVER ? ['pier'] : []), 'the']));
        expect(parts.filter(([, b]) => covers(card, b)).map(([name]) => name), `${id}: covered`).toEqual([]);
        // One thing leads: nothing else comes with it, and the panel keeps the focus.
        for (const other of ['intro-card', 'discovery', 'support-card', 'message', 'bridge-card']) await expect(byTestId(page, other), other).toBeHidden();
        expect(await focused(page), id).toBe('result-next');
      }
    });
  });
}

test.describe('laptop', () => {
  test.use(contextOf(LAPTOP));
  const passGap = async (page: Page, id: string = GAP) => {
    await watchFirstShown(page, ['result-panel', 'unlock-card']);
    await openLevelAs(page, build.url(), LAPTOP, id, { seen: SEEN });
    await useDesign(page, dearer(id));
    await toResult(page, LAPTOP);
  };
  const delay = async (page: Page) => {
    await untilShown(page, 'unlock-card');
    // Revised 2026-12-24 (timing only; the coordinator approved it for the user): the page notes the time on its next frame, so wait for the note.
    await expect.poll(async () => Object.keys(await firstShown(page))).toContain('unlock-card');
    const at = await firstShown(page);
    return at['unlock-card'] - at['result-panel'];
  };

  test('AC-M23-05: it follows the panel by half a second; the replay hides it and it comes back; it goes when you leave the result, and isn’t there after a second pass', async ({ page }) => {
    await passGap(page);
    const ms = await delay(page);
    expect(ms, `${ms} ms after the panel`).toBeGreaterThanOrEqual(400);
    expect(ms, `${ms} ms after the panel`).toBeLessThanOrEqual(650);
    await press(page, LAPTOP, 'result-replay');
    await expect(byTestId(page, 'unlock-card'), 'the replay').toBeHidden();
    await press(page, LAPTOP, 'replay-close');
    await untilShown(page, 'unlock-card');
    await press(page, LAPTOP, 'result-back');
    await expect(byTestId(page, 'unlock-card'), 'Build').toBeHidden();
    await toResult(page, LAPTOP);
    await wait(page, 1_500);
    await expect(byTestId(page, 'result-panel'), 'fixture check').toBeVisible();
    await expect(byTestId(page, 'unlock-card'), 'passed before').toBeHidden();
  });

  test('AC-M23-05: Next level works at once, before the card has come: it opens Stronger stuff, whose own card is up and says the same thing no more', async ({ page }) => {
    await openLevelAs(page, build.url(), LAPTOP, GAP, { seen: SEEN });
    await useDesign(page, dearer(GAP));
    await press(page, LAPTOP, 'test-start');
    await fastForwardUntil(page, () => byTestId(page, 'result-panel').isVisible(), 60_000, 100); // short steps, to stop before the card
    await keepBuilding(page); // M35 revision
    await expect(byTestId(page, 'unlock-card'), 'fixture check: not yet').toBeHidden();
    expect(await focused(page)).toBe('result-next');
    await page.keyboard.press('Enter');
    await expect.poll(() => page.evaluate(() => window.__bridgeTest!.getLevel().id)).toBe('stronger-stuff');
    await wait(page, 1_500);
    await expect(byTestId(page, 'unlock-card')).toBeHidden();
    await expect(byTestId(page, 'intro-card')).toBeVisible();
  });

  test('AC-M23-05: with Reduce Motion on it comes with the panel, and nothing in it moves', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await passGap(page);
    const ms = await delay(page);
    expect(ms, `${ms} ms after the panel`).toBeLessThanOrEqual(60);
    expect(await moving(page, ['unlock-card', 'intro-card', 'intro-ring'])).toEqual([]);
  });
});
