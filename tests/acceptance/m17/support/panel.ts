// M17a's browser helpers: a save, a bridge and a run, then what the win panel shows and what's wrong with its layout. The views and `press`
// are M20a's, and running a test is M20b's. No app logic is copied.
//
// Contract (docs/acceptance/M17a-engineers-badge.md, "Conventions", and one addition):
//   "result-engineer" is the line about the engineer's cost in the win panel, straight after "result-best"; hidden or absent without a line.
//   ADDED: "result-badge" is the badge's picture in the win panel; hidden or absent without a badge line.
import { expect, type Page } from '@playwright/test';
import { byTestId } from '../../../support/game';
import { useProfileOn, type SavedProfile } from '../../../support/hook-m20';
import { startLevelById } from '../../../support/level-by-id';
import { openApp, result, useDesign } from '../../../support/loop';
import type { ResultInfo } from '../../../support/hook';
import { toResult } from '../../m20/support/test-run';
import { press, type View } from '../../m20/support/toolbar';
import { COST_IDS, savedRecord, type DesignJson, type Raw } from './engineer';

export const engineerLine = (page: Page) => byTestId(page, 'result-engineer');
export const panelBadge = (page: Page) => byTestId(page, 'result-badge');
export const GRAPE = 'rgb(90, 45, 130)';

/** One star on the first `n` levels (all of them unless told), and these records. */
export function saveWith(records: Readonly<Record<string, Raw>> = {}, n = COST_IDS.length): SavedProfile {
  return { version: 1, levels: { ...Object.fromEntries(COST_IDS.slice(0, n).map((id) => [id, savedRecord(1, null)])), ...records } };
}
export async function openAt(page: Page, url: string, id: string, save: SavedProfile = saveWith()): Promise<void> {
  await useProfileOn(page, save);
  await openApp(page, url);
  await startLevelById(page, id);
}
/** Put a bridge in and test it to its result, from Build or from the last result. */
export async function runWith(page: Page, view: View, design: DesignJson | unknown): Promise<ResultInfo> {
  if (await byTestId(page, 'result-panel').isVisible()) await press(page, view, 'result-back');
  await useDesign(page, design);
  await toResult(page, view);
  return (await result(page))!;
}
export async function expectNoLine(page: Page, why: string): Promise<void> {
  await expect(byTestId(page, 'result-panel'), `${why}: the panel is there`).toBeVisible();
  await expect(engineerLine(page), why).toBeHidden();
  await expect(panelBadge(page), `${why}: no picture`).toBeHidden();
}
/** The star targets on show, one string a line. */
export const targets = (page: Page): Promise<string[]> =>
  // M23 revision (Clear and honest): the line may be hidden or absent, which is no target.
  byTestId(page, 'result-thresholds').evaluateAll((all) => all.filter((e) => e.getClientRects().length).map((e) => (e as HTMLElement).innerText).join('\n').split('\n').map((s) => s.trim()).filter(Boolean));

/** The one-line parts of the left column. */
const LINES = ['result-cost', 'result-best', 'result-engineer', 'result-hints', 'result-thresholds', 'result-pack-opened'];

/**
 * What's wrong in the win panel: it scrolls, something is outside it, a line takes two lines (but for the gap from the engineer's cost), or the badge's picture covers a word or a
 * button, or isn't to the right of the cost and of a "Passed!" beside it. `write` puts other words in first, by test ID, and they're measured before the
 * game can draw again. Letters are measured with 1 px to spare: CI's font hinting rounds differently.
 */
export const panelFaults = (page: Page, write: Readonly<Record<string, string>> = {}): Promise<string[]> =>
  byTestId(page, 'result-panel').evaluate(
    (panel, { write, lines }) => {
      const out: string[] = [];
      const one = (id: string) => panel.querySelector<HTMLElement>(`[data-testid="${id}"]`);
      for (const [id, text] of Object.entries(write)) {
        const e = one(id);
        if (!e || e.offsetParent === null) out.push(`fixture check: no ${id} to write in`);
        else e.textContent = text;
      }
      // A title can take a line more or less than the one it replaces, and the game sizes the panel on its next frame: let it grow now.
      const { maxHeight } = panel.style;
      if (write['result-level']) panel.style.maxHeight = 'none';
      if (panel.scrollWidth > panel.clientWidth) out.push(`scrolls sideways by ${panel.scrollWidth - panel.clientWidth} px`);
      if (panel.scrollHeight > panel.clientHeight) out.push(`scrolls by ${panel.scrollHeight - panel.clientHeight} px`);
      const p = panel.getBoundingClientRect();
      const picture = panel.querySelector('[data-testid="result-badge"]')?.getBoundingClientRect();
      const words = (e: Element) => {
        const all: { text: string; r: DOMRect }[] = [];
        const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
        for (let n = walk.nextNode(); n; n = walk.nextNode()) {
          if (!n.textContent!.trim() || n.parentElement!.closest('svg') || n.parentElement!.offsetParent === null) continue;
          const range = document.createRange();
          range.selectNodeContents(n);
          for (const r of range.getClientRects()) if (r.width > 1) all.push({ text: n.textContent!.trim(), r });
        }
        return all;
      };
      for (const { text, r } of words(panel)) {
        if (r.left < p.left - 1 || r.right > p.right + 1 || r.top < p.top - 1 || r.bottom > p.bottom + 1) out.push(`"${text}" is outside the panel`);
        if (picture && Math.min(r.right, picture.right) - Math.max(r.left, picture.left) > 1 && Math.min(r.bottom, picture.bottom) - Math.max(r.top, picture.top) > 1) out.push(`the badge covers "${text}"`);
      }
      for (const b of panel.querySelectorAll<HTMLElement>('button, [data-testid="result-star"]')) {
        const r = b.getBoundingClientRect();
        if (b.offsetParent === null) continue;
        const name = b.dataset.testid;
        if (r.left < p.left || r.right > p.right || r.top < p.top || r.bottom > p.bottom) out.push(`${name} is outside the panel`);
        if (picture && r.left < picture.right && picture.left < r.right && r.top < picture.bottom && picture.top < r.bottom) out.push(`the badge covers ${name}`);
      }
      for (const id of lines) {
        const e = one(id);
        if (!e || e.offsetParent === null) continue;
        const expected = e.innerText.split('\n').filter((s) => s.trim()).length;
        const drawn = new Set(words(e).map(({ r }) => Math.round(r.top))).size;
        // Revised 2026-12-25 (the user's play-test: AC-M23-23): the gap may take two lines.
        if (id === 'result-engineer' && drawn === 2 && e.innerText.includes('Match it')) continue;
        if (drawn !== expected) out.push(`${id} takes ${drawn} lines, not ${expected}`);
      }
      if (picture) {
        if (picture.left < p.left || picture.right > p.right || picture.top < p.top || picture.bottom > p.bottom) out.push('the badge is outside the panel');
        // "Passed!" is above the badge, not beside it, when a short name leaves room for it on the title's first line.
        const beside = (r: DOMRect) => Math.min(r.bottom, picture.bottom) - Math.max(r.top, picture.top) > 1;
        for (const { r } of words(one('result-status')!)) if (beside(r) && picture.left < r.right - 1) out.push('the badge isn\'t to the right of "Passed!"');
        for (const { r } of words(one('result-cost')!)) if (picture.left < r.right - 1) out.push('the badge isn\'t to the right of the cost');
      }
      panel.style.maxHeight = maxHeight;
      return out;
    },
    { write, lines: LINES },
  );
