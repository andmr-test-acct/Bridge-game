// "Help me fix it" on the page, for its browser tests: failing a bridge, the strip's steps, what it covers, and what's outlined. No app logic is copied.
//
// CONTRACT (docs/acceptance/M23-help-me-fix-it.md, "Conventions", plus the ADDED ones):
//   "result-fix" in the result's buttons, "replay-fix" in the replay's bar (ADDED: inside "replay-fix-slot", which keeps its place when it's hidden)
//   "fix-panel"      the strip: a named region (its name is "Help me fix it"), with "fix-try", "fix-where", "fix-why", "fix-rewatch" (aria-pressed on the
//                    current one), "fix-title", "fix-text", "fix-more" (the step's own button), "fix-physics" (under Why), "fix-back" and "fix-close"
//   "fix-note"       the card in Build, with its title, its text and "fix-note-ok"
//   The title and text are in one polite live region (or a status), written once a step. The result panel is hidden while the strip is open.
// Test hook, ADDED:
//   getFix()         null while it's closed; else { step, rule, variant, rewatch }. rewatch, on that step only: { frame, to, playing, speed }: the frame
//                    of the run on show, and the frame it stops at (the moment it broke, or the vehicle left the road, or the run's last)
//   getFixMarks()    what the last frame drew for Where: { kind, id, from, to, reach, colour, edge }[], in screen pixels. from and to are the piece's
//                    ends (the same point twice for a ring), reach is how far from them the outline runs, edge the colour of its edge
//   getDrawOrder()   gains 'fix-marks', on frames that draw one
//   getExplanation() goes.
import { expect, type Page } from '@playwright/test';
import type { LevelSpec } from '../../../../src/core/level';
import { loadLevel } from '../../../../src/core/level-schema';
import { byTestId } from '../../../support/game';
import { drawnStructure } from '../../../support/hook-m14';
import { drawnVehicles } from '../../../support/hook-m14b';
import { useDesign } from '../../../support/loop';
import type { Vec2 } from '../../../support/hook';
import { wrongAttempt, wrongDesign } from '../../../support/wrong-attempts';
import { levelRaw } from '../../m17/support/engineer';
import { toResult } from '../../m20/support/test-run';
import { press, type Box, type View } from '../../m20/support/toolbar';
import { FIX, type Step } from './fix';
import { kNLabels, openLevelAs } from './page';

export interface FixState {
  step: Step;
  rule: string | null;
  variant: string | null;
  rewatch: { frame: number; to: number; playing: boolean; speed: number } | null;
}
export interface FixMark {
  kind: 'member' | 'anchor' | 'joints' | 'gap' | 'point';
  id: string | null;
  from: Vec2;
  to: Vec2;
  reach: number;
  colour: string;
  edge: string;
}
interface FixHook {
  getFix(): FixState | null;
  getFixMarks(): FixMark[];
}
export const fixState = (page: Page): Promise<FixState | null> => page.evaluate(() => (window.__bridgeTest as unknown as FixHook).getFix());
export const fixMarks = (page: Page): Promise<FixMark[]> => page.evaluate(() => (window.__bridgeTest as unknown as FixHook).getFixMarks());

/** A shipped level, and its wrong attempt (AC-M11-13). */
export const levelOf = (id: string) => loadLevel(levelRaw(id)) as LevelSpec;
export const wrong = (id: string) => wrongDesign(levelOf(id), wrongAttempt(id));

/** Every card seen, so that nothing else is up. */
export const seenAll = (id: string) => ({ seen: `demo,discovery,${id}` });
/** Open a level and test this bridge `falls` times, staying beside the last result. */
export async function failOn(page: Page, url: string, view: View, id: string, design: unknown, falls = 1): Promise<void> {
  await openLevelAs(page, url, view, id, seenAll(id));
  await useDesign(page, design);
  for (let i = 0; i < falls; i++) {
    if (i) await again(page, view);
    await toResult(page, view);
  }
}
/** By touch, a second tap at once near the first is dropped (AC-M20-31). In real time. */
export const pause = async (page: Page, view: View) => void (view.touch && (await page.waitForTimeout(450)));
/** From the result, back to Build. */
export async function again(page: Page, view: View): Promise<void> {
  await press(page, view, 'result-back');
  await pause(page, view);
}
export async function openFix(page: Page, view: View): Promise<void> {
  await expect(byTestId(page, 'result-fix')).toBeVisible(); // so that a missing button fails at once
  await pause(page, view);
  await press(page, view, 'result-fix');
  await expect(byTestId(page, 'fix-panel')).toBeVisible();
}
export async function goTo(page: Page, view: View, step: Step): Promise<void> {
  await pause(page, view);
  await press(page, view, `fix-${step}`);
  await expect(byTestId(page, `fix-${step}`)).toHaveAttribute('aria-pressed', 'true');
}
/** The title and text on show. */
export const said = async (page: Page) => [await byTestId(page, 'fix-title').textContent(), await byTestId(page, 'fix-text').textContent()];

/** The words of a table row, with the result's sentence and the list put in. */
export const rowWords = (row: keyof typeof FIX.rows, fall: 1 | 2, { line = '', list = '' } = {}) => {
  const [a, b, c, d] = FIX.rows[row];
  return fall === 1 ? [a.replace('{line}', line), b] : [c, d.replace('{list}', list)];
};

const around = (points: readonly Vec2[], r: number): Box => {
  const [x, y] = [Math.min(...points.map((p) => p.x)) - r, Math.min(...points.map((p) => p.y)) - r];
  return { x, y, width: Math.max(...points.map((p) => p.x)) + r - x, height: Math.max(...points.map((p) => p.y)) + r - y };
};
/** What the strip mustn't cover: every vehicle, and what broke, with its joints; a support with its footing and its "32 kN". */
export async function mustShow(page: Page, broke: { memberId: string | null; anchorId: string | null } | null): Promise<[string, Box][]> {
  const s = await drawnStructure(page);
  const out: [string, Box][] = (await drawnVehicles(page)).map((v) => [`vehicle ${v.index}`, around(v.box, 0)]);
  const m = s.members.find((x) => x.id === broke?.memberId);
  if (m) out.push([`piece ${m.id}`, around([m.from, m.to], m.width / 2 + 4)]);
  const a = s.anchors.find((x) => x.id === broke?.anchorId);
  if (a) {
    out.push([`support ${a.id}`, around([a.at, { x: a.at.x, y: a.at.y + a.size }], 4)]);
    const labels = (await kNLabels(page)).filter((l) => Math.abs(l.x + l.width / 2 - a.at.x) < 20 && l.y > a.at.y).sort((p, q) => p.y - q.y);
    expect(labels.length, 'fixture check: its "32 kN"').toBeGreaterThan(0);
    out.push(['its "32 kN"', labels[0]]);
  }
  return out;
}
