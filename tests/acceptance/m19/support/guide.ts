// M19b2 browser helpers (AC-M19-18 to 21; revised 2026-12-23 after the play-test): opening First crossing with the guide, its panel and buttons, and pressing by mouse or
// finger. No app logic is copied.
//
// Contract (docs/acceptance/M19-usability.md, "M19b"):
//   "guide-welcome" the welcome card, first, while nothing is built: "guide-start" ("Show me how") and "guide-decline" ("I'll work it
//                   out"). Not shown again on a visit once either is pressed or a piece is placed.
//   "guide-panel"   the card at the top centre of the scene, or beside the result panel: a heading, "Step n of 6", the step's text,
//                   the "To stop laying wood" line and "guide-skip" ("Skip"). The level note is hidden meanwhile. "guide-again" ("Show
//                   me the guide") sits under First crossing's level note.
//   data-guide="true" on the control to press next, which pulses.
//   localStorage "bridge-game.guide" = "done" once finished (First crossing passed) or skipped.
import { expect, type Page } from '@playwright/test';
import { fastForwardUntil } from '../../../support/clock';
import { byTestId } from '../../../support/game';
import { GUIDE_KEY, keepGuide } from '../../../support/guide-flag';
import { startLevelById } from '../../../support/level-by-id';
import { openApp } from '../../../support/loop';
import { Fingers } from '../../../support/touch';

export { GUIDE_KEY };
export const panel = (page: Page) => byTestId(page, 'guide-panel');
export const welcome = (page: Page) => byTestId(page, 'guide-welcome');
export const guideKey = (page: Page) => page.evaluate((k) => localStorage.getItem(k), GUIDE_KEY);

/** A new visitor's First crossing, with the welcome card up. */
export async function openWelcome(page: Page, url: string, size = { width: 1280, height: 720 }) {
  keepGuide(page);
  await page.setViewportSize(size);
  await openApp(page, url);
  await startLevelById(page, 'first-crossing');
  await expect(welcome(page), 'the welcome card').toBeVisible();
}

/** The same after "Show me how": the guide's first step. */
export async function openFirstCrossing(page: Page, url: string, size = { width: 1280, height: 720 }) {
  await openWelcome(page, url, size);
  await byTestId(page, 'guide-start').click();
}

/** The card shows this text and "Step n of 6", or no step number when `step` is null (beside a result). */
export async function expectGuide(page: Page, step: number | null, text: string) {
  await expect(panel(page)).toBeVisible();
  await expect(panel(page)).toContainText(text);
  if (step !== null) await expect(panel(page)).toContainText(`Step ${step} of 6`);
  else await expect(panel(page)).not.toContainText(' of 6');
}

const CONTROLS = ['lay-road', 'test-start', 'analysis-toggle', 'material-wood', 'material-road', 'tool-build', 'tool-select', 'cancel-placement', 'result-back', 'result-fix', 'fix-back', 'result-next'];
/** These controls are outlined, and no other of the guide's controls is. */
export async function expectOutlined(page: Page, ids: string[]) {
  for (const id of ids) await expect(byTestId(page, id), `${id} outlined`).toHaveAttribute('data-guide', 'true');
  for (const id of CONTROLS.filter((c) => !ids.includes(c))) await expect(byTestId(page, id), `${id} not outlined`).not.toHaveAttribute('data-guide', 'true');
}

export type World = { x: number; y: number };
export const screenOf = (page: Page, p: World) =>
  page.evaluate((q) => {
    const s = window.__bridgeTest!.worldToScreen(q);
    const r = document.querySelector('[data-testid="scene-canvas"]')!.getBoundingClientRect();
    return { x: s.x + r.left, y: s.y + r.top };
  }, p);

export interface Hand {
  press(testId: string): Promise<void>;
  at(p: World): Promise<void>;
  /** Look at the piece whose middle is here: hover by mouse, tap by touch. */
  look(p: World): Promise<void>;
}

export const mouseHand = (page: Page): Hand => ({
  press: (id) => byTestId(page, id).click(),
  at: async (p) => {
    const s = await screenOf(page, p);
    await page.mouse.click(s.x, s.y);
  },
  look: async (p) => {
    const s = await screenOf(page, p);
    await page.mouse.move(s.x, s.y);
  },
});

export async function touchHand(page: Page): Promise<Hand> {
  const fingers = await Fingers.on(page);
  const at = async (p: World) => fingers.tap(await screenOf(page, p));
  return { press: (id) => byTestId(page, id).tap(), at, look: at };
}

/** Press Test with this hand and wait for the result panel; returns whether it passed. */
export async function test_(page: Page, hand: Hand): Promise<boolean> {
  await hand.press('test-start');
  const result = byTestId(page, 'result-panel');
  await fastForwardUntil(page, () => result.isVisible());
  await expect(result).toBeVisible({ timeout: 30_000 });
  return page.evaluate(() => window.__bridgeTest!.getResult()!.passed);
}
