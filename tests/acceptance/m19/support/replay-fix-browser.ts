import { openFreeBuild } from '../../../support/free-build';
// Browser helpers for the replay fix (AC-M19-25 and 27): open one of the two heavy runs, and time an action on a real clock.
import { expect, type Page } from '@playwright/test';
import { byTestId } from '../../../support/game';
import type { ReplayHook } from '../../../support/hook-m07';
import { bundledLevelJson } from '../../../support/level-by-id';
import { openApp, runTest, useDesign } from '../../../support/loop';
import { openAt } from '../../../support/m13-browser';
import { largeSandbox } from './large-sandbox';

export type Heavy = 'last-crossing' | 'large-sandbox';
export interface Size {
  width: number;
  height: number;
}

interface TimedWindow extends Window {
  /** The browser's own performance.now(), kept from before the fake clock went in. */
  __now(): number;
  __blocks: number[];
}

/** Keep the real clock for timing. Call before installClock() and before the page opens. */
export async function keepRealClock(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const own = performance;
    const now = own.now;
    (window as unknown as TimedWindow).__now = () => now.call(own);
  });
}

/** Open Last crossing with its reference, or the sandbox with the baseline's large design under the heavy truck. */
export async function openHeavy(page: Page, url: string, size: Size, which: Heavy): Promise<void> {
  if (which === 'last-crossing') {
    await openAt(page, url, size, which);
    await useDesign(page, bundledLevelJson(which).reference);
    return;
  }
  await page.setViewportSize(size);
  await openApp(page, url);
  await openFreeBuild(page);
  await byTestId(page, 'vehicle-picker').selectOption('heavy-truck');
  const design = largeSandbox();
  expect([design.joints.length, design.members.length], 'fixture check: the baseline’s size').toEqual([110, 270]);
  await useDesign(page, design);
}

/** Test it to its result (both win). */
export async function toResult(page: Page): Promise<void> {
  expect((await runTest(page)).outcome, 'fixture check: it crosses').toBe('win');
}

export interface Timed {
  what: string;
  /** The frame it should end on, and the one it did. */
  want: number;
  shown: number;
  /** How long the page was blocked, in real milliseconds; drawing is not included. */
  ms: number;
}

/**
 * Five rounds of stepping and jumping about a paused replay, each action timed. One call into the page, because every round trip waits
 * for a slowed page to paint. It stops at the first action longer than `giveUpMs`: rounds of a frozen replay would run out the test's time.
 */
export const stepAndJump = (page: Page, last: number, giveUpMs: number): Promise<Timed[]> =>
  page.evaluate(
    ([end, giveUp]) => {
      const find = (id: string) => document.querySelector<HTMLInputElement>(`[data-testid="${id}"]`)!;
      const now = (window as unknown as TimedWindow).__now;
      const frame = () => (window.__bridgeTest as unknown as ReplayHook).getReplay()!.frame;
      const scrubber = find('replay-scrubber');
      const seek = (k: number) => () => {
        scrubber.value = String(k);
        scrubber.dispatchEvent(new Event('input', { bubbles: true }));
      };
      const click = (id: string) => () => find(id).click();
      const actions: [string, number, () => void][] = [
        ['step back from the end', end - 1, click('replay-step-back')],
        ['step forward straight after', end, click('replay-step-forward')],
        ['jump back to the middle', end >> 1, seek(end >> 1)],
        ['jump back to the start', 0, seek(0)],
        ['jump to the end', end, seek(end)],
      ];
      const out: Timed[] = [];
      seek(end)();
      for (let round = 0; round < 5; round++) {
        for (const [what, want, act] of actions) {
          const t = now();
          act();
          const ms = now() - t;
          out.push({ what, want, shown: frame(), ms });
          if (ms > giveUp) return out;
        }
      }
      return out;
    },
    [last, giveUpMs] as const,
  );

/** From now on, note how long each `input` event of the scrubber blocks the page. */
export const watchScrubber = (page: Page): Promise<void> =>
  page.evaluate(() => {
    const w = window as unknown as TimedWindow;
    w.__blocks = [];
    let t = 0;
    const scrubber = (e: Event) => (e.target as HTMLElement).dataset.testid === 'replay-scrubber';
    window.addEventListener('input', (e) => scrubber(e) && (t = w.__now()), true); // before the game's own listener
    window.addEventListener('input', (e) => scrubber(e) && w.__blocks.push(w.__now() - t)); // and after it
  });
export const scrubberBlocks = (page: Page): Promise<number[]> => page.evaluate(() => (window as unknown as TimedWindow).__blocks);
