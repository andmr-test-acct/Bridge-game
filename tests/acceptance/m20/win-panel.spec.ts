// M20b acceptance: the win panel: your best cost (AC-M20-32), the next level's name (AC-M20-33), and that it fits and clears the piers
// (AC-M20-34). The words' logic and which levels are named are in best-cost.test.ts. Contract: support/test-run.ts.
//
// Costs, all probed: Soft ground's reference costs $2,245 (★★★ at $2,350, ★★ at $2,800, budget $3,250), and with three of its wood pieces in
// steel it costs more and still passes; with all of them in steel it's over budget.
import { expect, test, type Page } from '@playwright/test';
import { byTestId, cost, loadFixture, useTestBuild } from '../../support/game';
import { resultM8 } from '../../support/hook-m08';
import { MAIN_IDS, useProfileOn, worldPack } from '../../support/hook-m20';
import { startLevelById } from '../../support/level-by-id';
import { openApp, result, useDesign } from '../../support/loop';
import { usePackFixtureOn } from '../../support/m18-packs';
import { openFix } from '../../support/explain';
import { toScreenAll } from '../../support/help';
import { openReplay } from '../../support/replay';
import { expectTouchable } from '../../support/touch';
import { helped, money, openWith, reference, toResult, withBests } from './support/test-run';
import { bottom, contextOf, IPAD_VIEW, LAPTOP, LAPTOP_SMALL, press, right, type Box, type View } from './support/toolbar';

const build = useTestBuild();
const VIEWS = [LAPTOP, LAPTOP_SMALL, IPAD_VIEW] as const;
interface DrawnPierBox {
  id: string;
  state: string;
  box: { x: number; y: number; w: number; h: number };
}
const best = (page: Page) => byTestId(page, 'result-best');
const next = (page: Page) => byTestId(page, 'result-next');
const LEVEL = 'soft-ground';
const REFERENCE_COST = 2245;

/** The reference with its first `n` wood pieces in steel. */
function dearer(id: string, n: number) {
  const d = reference(id);
  for (const m of d.members.filter((x) => x.material === 'wood').slice(0, n)) m.material = 'steel';
  return d;
}
/** Only the road and every other piece of the rest: it folds. */
function folding(id: string) {
  const d = reference(id);
  d.members = d.members.filter((m, i) => m.material === 'road' || i % 2 === 1);
  return d;
}
const withHints = (id: string, starred: readonly string[], own = 0) => {
  const p = withBests({}, starred);
  p.levels[id] = { stars: own, ownStars: own, assistedStars: 0, hints: 4, best: null, last: null };
  return p;
};
/** Put a design in, test it, and read the line about your best. */
async function lineFor(page: Page, view: View, design: unknown): Promise<string> {
  if (await byTestId(page, 'result-panel').isVisible()) await press(page, view, 'result-back');
  await useDesign(page, design);
  await toResult(page, view);
  return (await best(page).isVisible()) ? ((await best(page).textContent()) ?? '') : '';
}

test.describe('laptop, your best cost', () => {
  test.use(contextOf(LAPTOP));

  test('AC-M20-32: a new best, the same again, a dearer pass and a pass with help each say so; the saved best is what it was before', async ({ page }) => {
    await openWith(page, build.url(), LEVEL, reference(LEVEL), withBests({ [LEVEL]: { stars: 2, cost: 2640 } }));
    expect(await cost(page), 'fixture check: the reference’s cost').toBeCloseTo(REFERENCE_COST, 0);
    expect(await lineFor(page, LAPTOP, reference(LEVEL))).toBe('New best! It was $2,640');
    await expect(best(page)).toHaveCSS('color', 'rgb(90, 45, 130)');
    expect(Number(await best(page).evaluate((e) => getComputedStyle(e).fontWeight))).toBeGreaterThanOrEqual(700);
    const cheap = (await byTestId(page, 'result-cost').boundingBox()) as Box;
    expect((await best(page).boundingBox())!.y, 'straight after the cost').toBeGreaterThanOrEqual(cheap.y);

    await openReplay(page);
    await press(page, LAPTOP, 'replay-close');
    await expect(best(page), 'the same after the replay').toHaveText('New best! It was $2,640');

    expect(await lineFor(page, LAPTOP, reference(LEVEL))).toBe('The same as your best');
    expect(await lineFor(page, LAPTOP, dearer(LEVEL, 3))).toBe('Your best: $2,245');
    expect((await result(page))!, 'fixture check: a pass that costs more').toMatchObject({ passed: true });
    expect((await result(page))!.cost).toBeGreaterThan(REFERENCE_COST);
    await expect(best(page), 'only a new best is grape').not.toHaveCSS('color', 'rgb(90, 45, 130)');
    expect(await lineFor(page, LAPTOP, helped(LEVEL))).toBe('Your best on your own: $2,245');
    expect((await resultM8(page))!.assisted, 'fixture check: with help').toBe(true);
  });

  test('AC-M20-32: a first pass; after a reload, the next pass is compared with it', async ({ page }) => {
    await openWith(page, build.url(), LEVEL, dearer(LEVEL, 3), withBests({}, MAIN_IDS.slice(0, 3)));
    await toResult(page, LAPTOP);
    await expect(best(page)).toHaveText('Your best so far');
    const first = (await result(page))!.cost;
    await page.reload();
    await byTestId(page, 'menu-play').click();
    await startLevelById(page, LEVEL);
    expect(await lineFor(page, LAPTOP, reference(LEVEL))).toBe(`New best! It was ${money(first)}`);
  });

  test('AC-M20-32: no line after a loss, over budget, a first pass with help, beside Help me fix it or in the sandbox', async ({ page }) => {
    test.setTimeout(90_000);
    await openWith(page, build.url(), LEVEL, reference(LEVEL), withBests({}, MAIN_IDS.slice(0, 3)));
    expect(await lineFor(page, LAPTOP, helped(LEVEL)), 'with help, and none of your own').toBe('');
    await expect(next(page), 'fixture check: it passed').toBeVisible();
    expect(await lineFor(page, LAPTOP, reference(LEVEL)), 'fixture check: your own pass has one').toBe('Your best so far');
    expect(await lineFor(page, LAPTOP, dearer(LEVEL, 99)), 'over budget').toBe('');
    expect((await result(page))!, 'fixture check').toMatchObject({ outcome: 'win', passed: false });
    expect(await lineFor(page, LAPTOP, folding(LEVEL)), 'a loss').toBe('');
    expect((await result(page))!.outcome, 'fixture check').toBe('lose');
    await openFix(page); // M23 revision: was Explain, with the panel's compact form
    await expect(best(page)).toBeHidden();
    await byTestId(page, 'fix-close').click();

    await page.evaluate((l) => window.__bridgeTest!.loadLevel(l), loadFixture('levels/m6-valid.json'));
    expect(await lineFor(page, LAPTOP, loadFixture('designs/m4-king-post.json')), 'a custom level').toBe('');
    await expect(next(page), 'and no next level').toBeHidden();
  });

  test('AC-M20-32: when the browser refuses to save, it compares with your best since the page opened', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('The operation is insecure.', 'SecurityError');
        },
      });
    });
    await openApp(page, build.url());
    await startLevelById(page, 'first-crossing');
    expect(await lineFor(page, LAPTOP, dearerFirst())).toBe('Your best so far');
    const first = (await result(page))!;
    expect(first.passed, 'fixture check').toBe(true);
    expect(await lineFor(page, LAPTOP, reference('first-crossing'))).toBe(`New best! It was ${money(first.cost)}`);
  });
});

/** First crossing's reference with one joint more to pay for: a second piece of wood over its first one would be refused, so a post on the road. */
function dearerFirst() {
  const d = reference('first-crossing') as unknown as { joints: { id: string; x: number; y: number }[]; members: { id: string; a: string; b: string; material: string }[] };
  d.joints.push({ id: 'J90', x: 2, y: -1 });
  d.members.push({ id: 'M90', a: d.joints.find((j) => j.x === 2 && j.y === 0)!.id, b: 'J90', material: 'wood' });
  return d;
}

for (const view of [LAPTOP, IPAD_VIEW]) {
  test.describe(`${view.name}, the next level`, () => {
    test.use(contextOf(view));

    test(`AC-M20-33: ${view.name}: "Next level: River crossing" is first, the main button and focused, and goes there; no button after a loss`, async ({ page }) => {
      await openWith(page, build.url(), LEVEL, folding(LEVEL));
      await toResult(page, view);
      await expect(next(page), 'after a loss').toBeHidden();
      await press(page, view, 'result-back');
      await useDesign(page, reference(LEVEL));
      await toResult(page, view);
      await expect(next(page)).toHaveText('Next level: River crossing');
      await expect(next(page)).toHaveClass(/\bprimary\b/);
      await expect(next(page)).toBeFocused();
      const parts = await next(page).evaluate((b) => [...b.childNodes].map((n) => (n.nodeType === 3 || n.textContent ? 'words' : (n as Element).getAttribute('data-icon'))));
      expect(parts, 'the arrow after the words').toEqual(['words', 'arrow-right']);
      const first = await page.locator('[data-testid="result-panel"] button:visible').first().getAttribute('data-testid');
      expect(first).toBe('result-next');
      await expect(byTestId(page, 'result-back')).toHaveText('Back to build');
      await press(page, view, 'result-next');
      await expect(byTestId(page, 'level-title')).toHaveText('Level 5 · River crossing');
    });

    test(`AC-M20-33: ${view.name}: the longest name shows in full, on ${view.touch ? 'at most two lines in a 44 px button' : 'one line'}`, async ({ page }) => {
      const pack = worldPack(3);
      await useProfileOn(page, withHints(pack[0].id as string, MAIN_IDS));
      await usePackFixtureOn(page, pack);
      await openApp(page, build.url());
      await startLevelById(page, pack[0].id as string);
      await useDesign(page, pack[0].reference);
      await toResult(page, view);
      await expect(next(page)).toHaveText('Next level: Covered truss');
      const at = await next(page).evaluate((b) => {
        const range = document.createRange();
        range.selectNodeContents([...b.childNodes].find((n) => n.textContent!.trim())!);
        const r = b.getBoundingClientRect();
        const words = range.getBoundingClientRect();
        const lines = new Set([...range.getClientRects()].map((c) => Math.round(c.top))).size;
        return { lines, height: r.height, inside: words.left >= r.left && words.right <= r.right && words.top >= r.top && words.bottom <= r.bottom, over: b.scrollWidth - b.clientWidth };
      });
      expect(at.inside, 'the words are inside the button').toBe(true);
      expect(at.over).toBeLessThanOrEqual(0);
      expect(at.lines).toBeLessThanOrEqual(view.touch ? 2 : 1);
      if (view.touch) expect(Math.abs(at.height - 44), `${at.height} px high`).toBeLessThanOrEqual(0.5);
      const panel = byTestId(page, 'result-panel');
      expect(await panel.evaluate((e) => [e.scrollWidth - e.clientWidth, e.scrollHeight - e.clientHeight]), 'the panel doesn’t scroll').toEqual([0, 0]);
      if (view.touch) await expectTouchable(page, panel.locator('button:visible'));
    });
  });
}

/** What the panel can hold, from least to most: the level, what's saved, and the design tested. */
const STATES = {
  'a pass, with a best': [LEVEL, () => withBests({ [LEVEL]: { stars: 2, cost: 2640 } }), reference],
  'a pass that opens the collection, with 4 hints': ['heavy-river', () => withHints('heavy-river', MAIN_IDS.slice(0, 7)), reference],
  'the same, with help': ['heavy-river', () => withHints('heavy-river', MAIN_IDS.slice(0, 7)), helped],
  'a world level, with help and 4 hints': ['stone-arch', () => withHints('stone-arch', MAIN_IDS), helped],
  'over budget': [LEVEL, () => withBests(), (id: string) => dearer(id, 99)],
  'a loss, with 4 hints': [LEVEL, () => withHints(LEVEL, MAIN_IDS, 1), folding],
} as const;

for (const view of VIEWS) {
  test.describe(`${view.name}, room`, () => {
    test.use(contextOf(view));

    for (const [state, [id, saved, designOf]] of Object.entries(STATES))
      test(`AC-M20-34: ${view.name}: ${state}: everything shows without scrolling, in at most ${view.tall ? 180 : 200} px and 680 px across`, async ({ page }) => {
        await openWith(page, build.url(), id, designOf(id), saved());
        await toResult(page, view);
        if (state.includes('opens')) await expect(byTestId(page, 'result-pack-opened')).toHaveText('New: Bridges of the world is open');
        if (state.includes('help')) await expect(byTestId(page, 'result-assisted')).toBeVisible();
        if (state.includes('4 hints')) await expect(byTestId(page, 'result-hints')).toHaveText('Hints used: 4 of 4');
        const panel = byTestId(page, 'result-panel');
        const box = (await panel.boundingBox()) as Box;
        expect(await panel.evaluate((e) => [e.scrollWidth - e.clientWidth, e.scrollHeight - e.clientHeight]), 'nothing to scroll').toEqual([0, 0]);
        // Revised 2027-01-01 (M37; the user agreed): by touch, with the two new buttons, the panel may be as wide as the screen (AC-M37-04).
        const widest = view.touch && (await byTestId(page, 'result-to-create').isVisible()) ? view.size.width : 680;
        expect(box.width).toBeLessThanOrEqual(widest + 0.5);
        // The band is the panel and 6 px above and below it.
        expect(box.height + 12).toBeLessThanOrEqual(view.tall ? 180 : 200);
        expect(bottom(box)).toBeLessThanOrEqual(view.size.height);
        // Each word and button is inside the panel.
        const outside = await panel.evaluate((p) => {
          const b = p.getBoundingClientRect();
          return [...p.querySelectorAll<HTMLElement>('button, [data-testid]')].filter((e) => e.offsetParent !== null).filter((e) => {
            const r = e.getBoundingClientRect();
            return r.left < b.left || r.right > b.right || r.top < b.top || r.bottom > b.bottom;
          }).map((e) => e.dataset.testid);
        });
        expect(outside).toEqual([]);
        if (await byTestId(page, 'result-thresholds').isVisible()) {
          const lines = await byTestId(page, 'result-thresholds').evaluate((e) => (e as HTMLElement).innerText.split('\n').map((s) => s.trim()).filter(Boolean));
          // M23 revision (Clear and honest): one star target, the next one (AC-M23-58). Which one, and when, is m23/clear-result.
          expect(lines, 'one star target').toHaveLength(1);
          expect(lines[0]).toMatch(/^★★★? at \$[\d,]+ or less(: \$[\d,]+ to save)?$/);
          const drawn = await byTestId(page, 'result-thresholds').evaluate((e) => {
            const range = document.createRange();
            range.selectNodeContents(e);
            return new Set([...range.getClientRects()].filter((r) => r.width > 1).map((r) => Math.round(r.top))).size;
          });
          expect(drawn, 'and it doesn’t wrap').toBe(lines.length);
        }
      });

    // The Stone viaduct's crossing is long, so it's tested at the two sizes with the least room.
    for (const id of ['river-crossing', 'heavy-river', ...(view === LAPTOP ? [] : ['stone-viaduct'])])
      test(`AC-M20-34: ${view.name}: after a pass of ${id}, no pier you’ve bought and no support is covered`, async ({ page }) => {
        await openWith(page, build.url(), id, reference(id), withBests({ [id]: { stars: 1, cost: 20_000 } }));
        await toResult(page, view);
        await expect(best(page), 'fixture check: the line is there').toBeVisible();
        const panel = (await byTestId(page, 'result-panel').boundingBox()) as Box;
        const piers = (await page.evaluate(() => (window.__bridgeTest as unknown as { getDrawnStructure(): { piers: DrawnPierBox[] } }).getDrawnStructure().piers)).filter((p) => p.state === 'bought');
        expect(piers.length, 'fixture check: a pier was bought').toBeGreaterThan(0);
        for (const { id: pier, box: b } of piers) {
          const covered = Math.min(right(panel) - b.x, b.y + b.h - panel.y);
          expect(covered, `${pier}: ${covered} px of it is under the panel`).toBeLessThanOrEqual(1);
        }
        const anchors = (await page.evaluate(() => window.__bridgeTest!.getLevel())).anchors.map(({ x, y }) => ({ x, y }));
        for (const s of await toScreenAll(page, anchors)) expect(s.x < right(panel) && s.y > panel.y, `a support at ${Math.round(s.x)}, ${Math.round(s.y)}`).toBe(false);
      });
  });
}
