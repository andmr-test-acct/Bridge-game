// M21 acceptance: one notice, in plain words, that covers no button (AC-M21-07; and AC-M21-06's two keys, in the browser).
//
// Contract (docs/acceptance/M21-save-resilience.md): data-testid="storage-notice", role="status"; the words of AC-M21-07's
// table; only the highest that applies; in Build just under the toolbar (.top-bar), in the middle, and taps go through it.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, design, placeMember, useTestBuild } from '../../support/game';
import { fastForwardUntil } from '../../support/clock';
import { breakWrites, fullFromTheStart, leaveLevel, mendWrites, notice, openById, pageErrors, saved, seed, start, WORDS } from './support/browser';
import { GOOD, record, save, UNKNOWN_JOINT } from './support/saves';

const build = useTestBuild();
const NEWER = JSON.stringify({ version: 2, levels: {} });
const ONE_DAMAGED_RECORD = save({ 'first-crossing': record(2), marsh: null });
const BROKEN = '{"version": 1, "levels": [oops';
const PASSED = save({ 'first-crossing': record(2) });

const road = async (page: Page, from: number) => placeMember(page, { x: from, y: 0 }, { x: from + 2, y: 0 });
const tile = (page: Page, id: string) => page.locator(`[data-testid="level-tile"][data-level-id="${id}"]`);

test('AC-M21-07: a save from a newer version: its words, until you reload, and it stays as it was', async ({ page }) => {
  await seed(page, NEWER);
  await start(page, build.url());
  await expect(notice(page)).toHaveText(WORDS.newer);
  await openById(page, 'first-crossing');
  await road(page, 0);
  await expect(notice(page)).toHaveText(WORDS.newer);
  expect(await saved(page)).toBe(NEWER);
  await page.reload();
  await expect(notice(page)).toHaveText(WORDS.newer);
});

test("AC-M21-07: when localStorage can't be read, the words are AC-M6-17's", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('The operation is insecure.', 'SecurityError');
      },
    });
  });
  await page.goto(build.url());
  await expect(notice(page)).toHaveText(WORDS.blocked);
  await byTestId(page, 'menu-play').click();
  await expect(notice(page)).toHaveText(WORDS.blocked);
});

test('AC-M21-07: a write that fails while you play shows the notice; once writes work it goes, and both pieces are kept', async ({ page }) => {
  const errors = pageErrors(page);
  await start(page, build.url());
  await openById(page, 'first-crossing');
  await breakWrites(page);
  await road(page, 0);
  await expect(notice(page)).toHaveText(WORDS.failed);
  await mendWrites(page);
  await road(page, 2);
  await expect(notice(page)).toBeHidden();
  await page.reload();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
  await openById(page, 'first-crossing');
  expect((await design(page)).members).toHaveLength(2);
  expect(errors).toEqual([]);
});

test('AC-M21-07: storage full at the start, with a good save: your stars and unlocks show, with the notice', async ({ page }) => {
  await seed(page, PASSED);
  await fullFromTheStart(page);
  await start(page, build.url());
  await expect(notice(page)).toHaveText(WORDS.failed);
  await byTestId(page, 'menu-play').click();
  await expect(tile(page, 'first-crossing')).toHaveAttribute('data-stars', '2');
  await expect(tile(page, 'wider-gap')).toHaveAttribute('data-locked', 'false');
  await expect(notice(page)).toHaveText(WORDS.failed);
});

for (const c of [
  { name: 'damaged level records', text: ONE_DAMAGED_RECORD, words: WORDS.records },
  { name: 'a wholly unreadable save', text: BROKEN, words: WORDS.whole },
]) {
  test(`AC-M21-07: ${c.name}: its words show on the opening and level selection, until you open a level`, async ({ page }) => {
    await seed(page, c.text);
    await start(page, build.url());
    await expect(notice(page)).toHaveText(c.words);
    await byTestId(page, 'menu-play').click();
    await expect(notice(page)).toHaveText(c.words);
    await openById(page, 'first-crossing');
    await expect(notice(page)).toBeHidden();
    await leaveLevel(page);
    await expect(notice(page)).toBeHidden();
  });
}

test('AC-M21-07: a damaged saved bridge is mentioned only when you open its level', async ({ page }) => {
  await seed(page, save({ 'first-crossing': record(0, UNKNOWN_JOINT) }));
  await start(page, build.url());
  await expect(notice(page)).toBeHidden();
  await byTestId(page, 'menu-play').click();
  await expect(notice(page)).toBeHidden();
  await openById(page, 'first-crossing');
  await expect(notice(page)).toHaveText(WORDS.bridge);
});

test("AC-M21-07: a damaged best design isn't mentioned", async ({ page }) => {
  await seed(page, save({ 'first-crossing': record(2, GOOD, {}) }));
  await start(page, build.url());
  await expect(notice(page)).toBeHidden();
  await openById(page, 'first-crossing');
  await expect(byTestId(page, 'test-start')).toBeVisible();
  await expect(notice(page)).toBeHidden();
});

// Only one at a time: the highest in the table that applies.
test('AC-M21-07: a newer save and full storage: only the newer-version words', async ({ page }) => {
  await seed(page, NEWER);
  await fullFromTheStart(page);
  await start(page, build.url());
  await expect(notice(page)).toHaveText(WORDS.newer);
  await expect(notice(page)).toHaveCount(1);
});

test('AC-M21-07: full storage and a damaged record: only the failed-write words', async ({ page }) => {
  await seed(page, ONE_DAMAGED_RECORD);
  await fullFromTheStart(page);
  await start(page, build.url());
  await expect(notice(page)).toHaveText(WORDS.failed);
  await expect(notice(page)).toHaveCount(1);
});

test('AC-M21-07: full storage and a damaged saved bridge: the open level still says the write failed', async ({ page }) => {
  await seed(page, save({ 'first-crossing': record(0, UNKNOWN_JOINT) }));
  await fullFromTheStart(page);
  await start(page, build.url());
  await openById(page, 'first-crossing');
  await expect(notice(page)).toHaveText(WORDS.failed);
  await expect(notice(page)).toHaveCount(1);
});

test('AC-M21-07: with a good save and working storage it never shows', async ({ page }) => {
  await seed(page, save({ 'first-crossing': record(2, GOOD) }));
  await start(page, build.url());
  await expect(notice(page)).toBeHidden();
  await openById(page, 'first-crossing');
  await road(page, 2);
  await expect(notice(page)).toBeHidden();
  await leaveLevel(page);
  await expect(notice(page)).toBeHidden();
});

test("AC-M21-06: writes that fail only for the guide's and the grid message's keys show no notice", async ({ page }) => {
  await start(page, build.url());
  await breakWrites(page, ['bridge-game.guide', 'bridge-game.grid']);
  await openById(page, 'first-crossing');
  await road(page, 0);
  await expect(notice(page)).toBeHidden();
});

test('AC-M21-07: screen readers get it with role="status", and it is not written again at each failed save', async ({ page }) => {
  await start(page, build.url());
  await openById(page, 'first-crossing');
  await breakWrites(page);
  await road(page, 0);
  await expect(notice(page)).toHaveText(WORDS.failed);
  await expect(notice(page)).toHaveAttribute('role', 'status');
  await page.evaluate(() => {
    const w = window as unknown as { m21Changes: number };
    w.m21Changes = 0;
    new MutationObserver((list) => (w.m21Changes += list.length)).observe(document.querySelector('[data-testid="storage-notice"]')!, {
      childList: true,
      characterData: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['hidden', 'role'],
    });
  });
  await road(page, 2);
  await road(page, 4);
  expect((await design(page)).members).toHaveLength(3);
  expect(await page.evaluate(() => (window as unknown as { m21Changes: number }).m21Changes)).toBe(0);
});

/** The notice is shown, no visible button meets it, and a tap on its middle reaches what is under it. */
async function expectCoversNothing(page: Page, where: string) {
  await expect(notice(page), `${where}: the notice`).toHaveText(WORDS.failed);
  const got = await page.evaluate(() => {
    const note = document.querySelector('[data-testid="storage-notice"]')!;
    const n = note.getBoundingClientRect();
    const covered = [...document.querySelectorAll<HTMLElement>('button, select, input, a[href], [role="button"]')]
      .filter((e) => e.checkVisibility({ visibilityProperty: true }))
      .filter((e) => {
        const r = e.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.left < n.right && r.right > n.left && r.top < n.bottom && r.bottom > n.top;
      })
      .map((e) => e.dataset.testid ?? e.textContent);
    const hit = document.elementFromPoint(n.left + n.width / 2, n.top + n.height / 2);
    return { covered, takesTaps: !!hit && note.contains(hit) };
  });
  expect(got, where).toEqual({ covered: [], takesTaps: false });
}

/** Every screen AC-M21-07 names, with the failed-write notice up (storage full from the start). */
async function everyScreen(page: Page, size: { width: number; height: number }) {
  await seed(page, PASSED);
  await fullFromTheStart(page);
  await start(page, build.url(), size);
  await expectCoversNothing(page, 'the opening');
  await byTestId(page, 'menu-play').click();
  await expectCoversNothing(page, 'the level selection');
  await openById(page, 'first-crossing');
  await expectCoversNothing(page, 'Build');
  const where = await page.evaluate(() => {
    const n = document.querySelector('[data-testid="storage-notice"]')!.getBoundingClientRect();
    const bar = document.querySelector('.top-bar')!.getBoundingClientRect();
    return { gap: n.top - bar.bottom, offCentre: (n.left + n.right) / 2 - window.innerWidth / 2 };
  });
  expect(where.gap, 'Build: just under the toolbar').toBeGreaterThanOrEqual(0);
  expect(where.gap).toBeLessThanOrEqual(16);
  expect(Math.abs(where.offCentre), 'in the middle').toBeLessThanOrEqual(8);
  // One road piece: the bridge fails at once, so this is the file's one short run.
  await road(page, 0);
  await byTestId(page, 'test-start').click();
  await expect(byTestId(page, 'sim-bar')).toBeVisible();
  await expectCoversNothing(page, 'a running test');
  const panel = byTestId(page, 'result-panel');
  await fastForwardUntil(page, () => panel.isVisible());
  await expect(panel).toBeVisible({ timeout: 30_000 });
  await expectCoversNothing(page, 'the result panel');
  await byTestId(page, 'result-replay').click();
  await expect(byTestId(page, 'replay-bar')).toBeVisible();
  await expectCoversNothing(page, 'the replay');
}

test('AC-M21-07: the notice covers no button on any screen at 1366 × 768 (mouse)', async ({ page }) => {
  await everyScreen(page, { width: 1366, height: 768 });
});

test.describe('touch', () => {
  test.use({ hasTouch: true });
  test('AC-M21-07: the notice covers no button on any screen at 1024 × 768 (touch)', async ({ page }) => {
    await everyScreen(page, { width: 1024, height: 768 });
  });
});
