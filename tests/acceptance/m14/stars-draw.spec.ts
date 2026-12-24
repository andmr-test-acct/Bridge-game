// M14e2 acceptance, stars are drawn, not typed (AC-M14-36; revises AC-M8-08's star text and AC-M13-15's key line).
// docs/acceptance/M14-visual-polish.md, "M14e2".
//
// Contract (src/ui/chrome.ts starSvg(state, px), used by src/ui/screens.ts; tests/support/hook-m14e.ts):
//   `result-star` (result panel) and `level-star` (level-select tile) each hold exactly one `svg` and no text: 20 x 20 px on the result panel,
//   16 x 16 px on tiles. The svg has `[data-part="outline"]` (ink #1e1b2e, 1.5 px stroke) and, unless the star is empty,
//   `[data-part="fill"]` (#f5a623); for `assisted` the fill is the left half only: its box (getBoundingClientRect) is at most half the star's width + 0.5 px,
//   so it is a half-star shape, not a <clipPath> (a clipPath child has a 0 x 0 box at the page corner, which AC-M13-15's "nothing outside the star" check rejects); also checked on the pixels.
//   `data-state`, `role="img"`, the accessible names ("star earned", "star earned with help", "star not earned") and each row's label
//   ("3 of 3 stars", ...) are as before. The key line is "Earned with help: pass on your own to fill it in." after a 16 px `star-half` icon;
//   a locked tile holds the `lock` icon and its label stays "0 of 3 stars". "Not played yet" and the hidden star row after a loss are unchanged.
//   The star row of every tile and of the result panel has no character of U+2190-U+2BFF (AC-M14-33's scan, widened by this criterion: M14e1's
//   scan left the star rows out until now).
// Fixtures: First crossing's reference (★★★ at $1,821, probed: `npm run probe -- first-crossing`), the same with two wood braces (about $1,963:
// ★★, as m08/assisted.spec.ts), `loadSolution` (an assisted pass), and saved progress with a semi-solid star (tests/support/m14e-states.ts).
// Laptop, DPR 1; the pass is run with the fake clock (runTest). Stars may pop in (AC-M14-37), so each reading waits for the star's own
// animations to finish first.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { byTestId, useTestBuild } from '../../support/game';
import { expectedStars, loadSolution, seedProgress, starsLabel, starter, type DesignJson } from '../../support/help';
import { runTest, useDesign } from '../../support/loop';
import { startLevelById } from '../../support/level-by-id';
import { INK_RGB, SEMI_SOLID_PROGRESS } from '../../support/m14e-states';

const build = useTestBuild();
const GLYPHS = /[←-⯿‹›\u{1F300}-\u{1FAFF}]/u;
const GOLD_RGB = 'rgb(245, 166, 35)';

interface StarFacts {
  state: string | null;
  name: string | null;
  role: string | null;
  text: string;
  svgs: number;
  svg: { width: number; height: number } | null;
  outline: { stroke: string; width: number } | null;
  fill: { fill: string; boxWidth: number } | null;
  insideBox: boolean;
}

/** Wait for the star's own animations (its pop, AC-M14-37) to finish, so it's drawn at full size. */
const settle = (star: Locator) => star.evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished.catch(() => undefined))).then(() => undefined));

async function factsOf(star: Locator): Promise<StarFacts> {
  await settle(star);
  return star.evaluate((el): StarFacts => {
    const svgs = el.querySelectorAll('svg');
    const svg = svgs[0] as SVGSVGElement | undefined;
    const o = el.querySelector('[data-part="outline"]');
    const f = el.querySelector('[data-part="fill"]');
    const sr = svg?.getBoundingClientRect();
    const inside = !svg || Array.from(svg.querySelectorAll('*')).every((c) => {
      const r = c.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return true; // not drawn (a <clipPath>'s own shape)
      return r.left >= sr!.left - 0.5 && r.top >= sr!.top - 0.5 && r.right <= sr!.right + 0.5 && r.bottom <= sr!.bottom + 0.5;
    });
    return {
      state: el.getAttribute('data-state'),
      name: el.getAttribute('aria-label'),
      role: el.getAttribute('role'),
      text: (el.textContent ?? '').trim(),
      svgs: svgs.length,
      svg: sr ? { width: sr.width, height: sr.height } : null,
      outline: o ? { stroke: getComputedStyle(o).stroke, width: parseFloat(getComputedStyle(o).strokeWidth) } : null,
      fill: f ? { fill: getComputedStyle(f).fill, boxWidth: f.getBoundingClientRect().width } : null,
      insideBox: inside,
    };
  });
}

/** What the drawn star looks like: gold and dark pixels in its left and right halves, from a screenshot of its svg. */
async function pixelsOf(page: Page, star: Locator) {
  await settle(star);
  const png = await star.locator('svg').screenshot();
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    const out = { w: c.width, goldLeft: 0, goldRight: 0, dark: 0 };
    for (let y = 0; y < c.height; y++) {
      for (let x = 0; x < c.width; x++) {
        const i = (y * c.width + x) * 4;
        const [r, g, b] = [d[i], d[i + 1], d[i + 2]];
        if (Math.abs(r - 245) + Math.abs(g - 166) + Math.abs(b - 35) < 100) {
          if (x < c.width / 2 - 1) out.goldLeft++;
          else if (x > c.width / 2 + 1) out.goldRight++;
        }
        if (r + g + b < 150) out.dark++;
      }
    }
    return out;
  }, png.toString('base64'));
}

/** One row of stars against the states it should show, at `px`: no text, one svg, the right look, the same names and states as before. */
async function expectRow(page: Page, stars: Locator, states: string[], px: number, what: string) {
  await expect(stars, `${what}: three stars`).toHaveCount(3);
  for (let k = 0; k < 3; k++) {
    const star = stars.nth(k);
    const f = await factsOf(star);
    const w = `${what}: star ${k + 1} (${states[k]})`;
    expect(f.state, w).toBe(states[k]);
    expect(f.role, `${w}: role`).toBe('img');
    expect(f.name, `${w}: accessible name`).toBe(states[k] === 'assisted' ? 'star earned with help' : states[k] === 'solid' ? 'star earned' : 'star not earned');
    expect(f.text, `${w}: no text`).toBe('');
    expect(f.svgs, `${w}: exactly one svg`).toBe(1);
    expect(Math.abs(f.svg!.width - px), `${w}: ${px} px wide (${f.svg!.width})`).toBeLessThanOrEqual(0.5);
    expect(Math.abs(f.svg!.height - px), `${w}: ${px} px tall`).toBeLessThanOrEqual(0.5);
    expect(f.outline, `${w}: an outline part`).not.toBeNull();
    expect(f.outline!.stroke, `${w}: the outline is ink`).toBe(INK_RGB);
    expect(Math.abs(f.outline!.width - 1.5), `${w}: the outline is 1.5 px`).toBeLessThanOrEqual(0.05);
    expect(f.insideBox, `${w}: nothing is drawn outside the star's own box (AC-M13-15)`).toBe(true);
    if (states[k] === 'empty') expect(f.fill, `${w}: no fill part`).toBeNull();
    else {
      expect(f.fill, `${w}: a fill part`).not.toBeNull();
      expect(f.fill!.fill, `${w}: the fill is #f5a623`).toBe(GOLD_RGB);
      if (states[k] === 'assisted') expect(f.fill!.boxWidth, `${w}: the fill's box is at most half the star's width (+0.5 px)`).toBeLessThanOrEqual(px / 2 + 0.5);
    }

    const p = await pixelsOf(page, star);
    expect(p.dark, `${w}: the ink outline is drawn`).toBeGreaterThanOrEqual(8);
    const some = px >= 20 ? 4 : 2; // a 16 px star has little room inside its 1.5 px outline
    if (states[k] === 'solid') {
      expect(p.goldLeft, `${w}: gold in the left half`).toBeGreaterThanOrEqual(some);
      expect(p.goldRight, `${w}: gold in the right half`).toBeGreaterThanOrEqual(some);
    } else if (states[k] === 'assisted') {
      expect(p.goldLeft, `${w}: gold in the left half`).toBeGreaterThanOrEqual(some);
      expect(p.goldRight, `${w}: no gold in the right half`).toBe(0);
    } else {
      expect(p.goldLeft + p.goldRight, `${w}: outline only, no gold`).toBe(0);
    }
  }
}

/** First crossing's reference with two wood braces under the deck: about $1,963, so ★★ (as m08/assisted.spec.ts). */
function twoStarDesign(): DesignJson {
  const ref = structuredClone(starter(1).reference);
  ref.joints.push({ id: 'K1', x: 1, y: -1 });
  ref.members.push({ id: 'B1', a: 'A3', b: 'K1', material: 'wood' }, { id: 'B2', a: 'K1', b: 'J1', material: 'wood' });
  return ref;
}

test('AC-M14-36: the result panel’s stars are 20 px SVGs with no text: after your own ★★ pass, two solid gold stars and an empty outline', async ({ page }) => {
  test.setTimeout(60_000);
  await seedProgress(page, build.url(), {});
  await startLevelById(page, 'first-crossing');
  await useDesign(page, twoStarDesign());
  const r = await runTest(page);
  expect(r, 'fixture check: your own ★★').toMatchObject({ passed: true, stars: 2 });
  const row = byTestId(page, 'result-stars');
  await expect(row).toBeVisible();
  await expectRow(page, row.locator('[data-testid="result-star"]'), ['solid', 'solid', 'empty'], 20, 'result panel, ★★');
  expect(await row.evaluate((e) => e.textContent?.trim()), 'the row has no text either').toBe('');
});

test('AC-M14-36: after a pass with help (one star already yours), the result panel shows one solid and two semi-solid stars: gold in the left half only', async ({ page }) => {
  test.setTimeout(60_000);
  await seedProgress(page, build.url(), { 'first-crossing': { stars: 1, ownStars: 1, assistedStars: 1, hints: 0, best: null, last: null } });
  await startLevelById(page, 'first-crossing');
  await loadSolution(page);
  const r = await runTest(page);
  expect(r, 'fixture check: ★★★ with the solution').toMatchObject({ passed: true, stars: 3 });
  const row = byTestId(page, 'result-stars');
  await expect(row).toHaveAttribute('data-assisted', 'true');
  await expectRow(page, row.locator('[data-testid="result-star"]'), expectedStars(1, 3), 20, 'result panel, assisted');
});

test('AC-M14-36: level select: tile stars are 16 px SVGs in each state with the same labels; a locked tile shows the lock icon and no stars; the key line has a star-half icon; Not played yet stays; no glyph in any star row', async ({ page }) => {
  test.setTimeout(60_000);
  await seedProgress(page, build.url(), {
    ...SEMI_SOLID_PROGRESS, // First crossing: one solid and two semi-solid stars
    'wider-gap': { stars: 1, ownStars: 1, assistedStars: 1, hints: 0, best: null, last: null }, // one solid and two empty
  });
  await byTestId(page, 'menu-play').click();
  await expect(byTestId(page, 'level-select')).toBeVisible();
  const tile = (id: string) => page.locator(`[data-testid="level-tile"][data-level-id="${id}"]`);

  await expectRow(page, tile('first-crossing').locator('[data-testid="level-star"]'), expectedStars(1, 3), 16, 'tile with a semi-solid star');
  await expect(tile('first-crossing').locator('[aria-label*="of 3 stars"]').first()).toHaveAttribute('aria-label', starsLabel(1, 3));
  await expectRow(page, tile('wider-gap').locator('[data-testid="level-star"]'), expectedStars(1, 1), 16, 'tile with one star');
  await expect(tile('wider-gap').locator('[aria-label*="of 3 stars"]').first()).toHaveAttribute('aria-label', starsLabel(1, 1));

  // Unchanged: a tile never played says so and has no star row.
  const unplayed = tile('stronger-stuff');
  await expect(unplayed, 'fixture check: Stronger stuff is open and unplayed').toHaveAttribute('data-locked', 'false');
  await expect(unplayed).toContainText('Not played yet');
  await expect(unplayed.locator('[data-testid="level-star"]')).toHaveCount(0);

  // A locked tile: the lock icon, and no stars. M20c2 revision: its name says it's locked (AC-M20-11); it was "0 of 3 stars".
  const locked = page.locator('[data-testid="level-tile"][data-locked="true"]').first();
  await expect(locked, 'fixture check: a locked tile').toBeVisible();
  await expect(locked.locator('svg[data-icon="lock"]')).toHaveCount(1);
  await expect(locked).toHaveAccessibleName(/, locked\.$/);
  await expect(locked.locator('[data-testid="level-star"]')).toHaveCount(0);

  // The key line: its words, a 16 px semi-solid star icon in place of "◐".
  const key = byTestId(page, 'level-select-key');
  await expect(key).toBeVisible();
  await expect(key).toHaveText('Earned with help: pass on your own to fill it in.');
  const icon = key.locator('svg[data-icon="star-half"]');
  await expect(icon, 'the key line has its star icon').toHaveCount(1);
  const box = (await icon.boundingBox())!;
  expect([Math.round(box.width), Math.round(box.height)], 'the key line’s star is 16 px').toEqual([16, 16]);
  // Added 2026-12-24 (the user's iPad check): it was an outline with a line down it, not the cards' half-filled star.
  const drawing = (e: Element) => [...e.querySelectorAll('path')].map((q) => ['d', 'fill', 'stroke', 'stroke-width'].map((k) => q.getAttribute(k)));
  const onCard = page.locator('[data-testid="level-star"][data-state="assisted"] svg').first();
  expect(await icon.evaluate(drawing), 'drawn as the cards’ half-filled star').toEqual(await onCard.evaluate(drawing));

  // AC-M14-33's glyph scan, widened to every tile's star row (and the key line): no ★ ☆ ◐ 🔒.
  const rows = await page.locator('[data-testid="level-tile"], [data-testid="level-select-key"]').evaluateAll((els) => els.map((e) => e.textContent ?? '')); // M20c2 revision: whole cards
  expect(rows.length, 'fixture check: the scan met the tiles').toBeGreaterThan(5);
  for (const t of rows) expect(GLYPHS.test(t), `a star row or the key line holds a glyph: "${t}"`).toBe(false);
});
