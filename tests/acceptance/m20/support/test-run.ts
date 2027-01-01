// M20b browser helpers: starting a test run and holding it still, faults in the Test bar, and levels with a saved best. No app logic is
// copied. The views, boxes and `press` are M20a's (toolbar.ts).
//
// Contract (docs/acceptance/M20b-test-and-results.md, "Conventions (M20b)"):
//   `.top-bar` holds "sim-bar", the Test bar. During a test the bar shows "sim-clock", "level-title", "fit-view", the stress key
//   (`.legend.stress`), "sim-status", then "sim-pause" (named "sim-play" while the run is paused: it's one button), "sim-slowmo" and
//   "sim-reset" ("Back to build"). The title and Fit view may sit in either bar.
//   "result-best" is the line about your best cost in the result panel.
import { expect, type Page } from '@playwright/test';
import { fastForwardUntil } from '../../../support/clock';
import { byTestId, loadFixture } from '../../../support/game';
import type { SimInfo } from '../../../support/hook';
import { MAIN_IDS, profile, starsFor, useProfileOn, WORLD_IDS, type SavedProfile } from '../../../support/hook-m20';
import { bundledLevelJson, startLevelById } from '../../../support/level-by-id';
import { openApp, useDesign } from '../../../support/loop';
import { press, type View } from './toolbar';
import { keepBuilding } from '../../../support/whats-new';

export const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

export const sim = (page: Page): Promise<SimInfo | null> => page.evaluate(() => window.__bridgeTest!.getSim());
export const camera = (page: Page) => page.evaluate(() => window.__bridgeTest!.getCamera());
export const focused = (page: Page): Promise<string> => page.evaluate(() => document.activeElement?.getAttribute('data-testid') ?? document.activeElement?.className ?? '');

const isWorld = (id: string) => (WORLD_IDS as readonly string[]).includes(id);
/** A level's reference design. */
export const reference = (id: string) =>
  structuredClone((isWorld(id) ? loadFixture(`../../src/levels/world/${id}.json`) : bundledLevelJson(id)).reference) as { members: { id: string; material: string }[] } & Record<string, unknown>;
/** The same design, marked as coming from the solution: a pass with it is a pass with help. */
export const helped = (id: string) => ({ ...reference(id), origin: 'solution' });

/** These levels passed once (all of them, unless `ids` says otherwise), with these saved bests by level ID. */
export function withBests(bests: Readonly<Record<string, { stars: 1 | 2 | 3; cost: number }>> = {}, ids: readonly string[] = [...MAIN_IDS, ...WORLD_IDS]): SavedProfile {
  const p = profile(starsFor(ids, [1, 1]));
  for (const [id, b] of Object.entries(bests)) p.levels[id] = { ...p.levels[id], stars: b.stars, ownStars: b.stars, best: { ...b, design: reference(id) } };
  return p;
}

/** Open a level with a design in the editor: its own reference, unless told otherwise. */
export async function openWith(page: Page, url: string, id: string, design: unknown = reference(id), saved: SavedProfile = withBests()): Promise<void> {
  await useProfileOn(page, saved);
  await openApp(page, url);
  await startLevelById(page, id);
  await useDesign(page, design);
}

/** Start the test and hold it, paused by P, a moment after the start. */
export async function startAndHold(page: Page, view: View): Promise<void> {
  await press(page, view, 'test-start');
  await fastForwardUntil(page, async () => ((await sim(page))?.time ?? 0) > 0.3, 5_000, 100);
  await page.keyboard.press('p');
  expect(await sim(page), 'fixture check: held').toMatchObject({ paused: true });
  // Back to build is where Test was: by touch, a tap there within 0.4 s of the first is a double tap (AC-M20-31). In real time.
  if (view.touch) await page.waitForTimeout(450);
}

/** Start the test and wait for its result panel. */
export async function toResult(page: Page, view: View): Promise<void> {
  await press(page, view, 'test-start');
  const panel = byTestId(page, 'result-panel');
  await fastForwardUntil(page, () => panel.isVisible(), 60_000);
  await expect(panel).toBeVisible();
  await keepBuilding(page); // M35 revision
}

/** What's wrong in the top bar: words or controls cut off by their own box, the bar or the screen, and any two that overlap. */
export const barFaults = (page: Page): Promise<string[]> =>
  page.locator('.top-bar').evaluate((bar) => {
    const out: string[] = [];
    const edge = bar.getBoundingClientRect();
    const shown = (e: HTMLElement) => e.offsetParent !== null && getComputedStyle(e).visibility !== 'hidden' && e.textContent!.trim() !== '';
    const parts = [...bar.querySelectorAll<HTMLElement>('button, select, [data-testid="level-title"], [data-testid="sim-clock"], [data-testid="sim-status"], .legend')].filter(shown);
    const isControl = (e: HTMLElement) => e.tagName === 'BUTTON' || e.tagName === 'SELECT';
    // A control's own box; for words, where the letters are.
    const drawn = parts.map((e) => {
      if (isControl(e)) return e.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(e);
      return range.getBoundingClientRect();
    });
    const name = (e: HTMLElement) => e.dataset.testid ?? e.className;
    parts.forEach((e, i) => {
      const r = drawn[i];
      if (isControl(e) && e.scrollWidth > e.clientWidth + 0.5) out.push(`${name(e)}: its words are ${e.scrollWidth - e.clientWidth} px too wide`);
      if (r.left < -0.5 || r.right > innerWidth + 0.5 || r.top < edge.top - 0.5 || r.bottom > edge.bottom + 0.5) out.push(`${name(e)}: outside the bar`);
      for (let k = i + 1; k < parts.length; k++) {
        const q = drawn[k];
        if (r.left < q.right - 0.5 && q.left < r.right - 0.5 && r.top < q.bottom - 0.5 && q.top < r.bottom - 0.5) out.push(`${name(e)} and ${name(parts[k])} overlap`);
      }
    });
    return out;
  });
