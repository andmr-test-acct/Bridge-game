// Helpers for M8 browser tests (four tiers of hints, the guide, Load into editor): the starter levels' hints and
// references, the solution's cost worked out independently of the UI, exact texts from the criteria, seeding saved
// progress, localStorage snapshots, and driving the Hint button, the confirmation and the guide buttons.
// Imports only modules that exist before M8, so it type-checks while M8 is planned.
import fs from 'node:fs';
import path from 'node:path';
import { expect, type Locator, type Page } from '@playwright/test';
import { designCost, type Design } from '../../src/core/design';
import { anchorsWithPiers, pierCost, type LevelSpec } from '../../src/core/level';
import { byTestId, loadFixture } from './game';
import type { Vec2 } from './hook';
import { hints } from './hook-m08';
import { openApp } from './loop';
import { REPO_ROOT } from './repo';

/** The bundled starter levels' IDs, in order. */
export const STARTER_IDS = ['first-crossing', 'soft-ground', 'river-crossing'] as const;

export interface DesignJson {
  schemaVersion: 1;
  joints: { id: string; x: number; y: number }[];
  members: { id: string; a: string; b: string; material: string }[];
  piers?: string[];
  origin?: string;
}

export interface HintsJson {
  text: [string, string];
  /** The override for hint 3; without it, hint 3 is the first third of the span. */
  partial?: string[];
}

export type LevelJson = LevelSpec & { hints?: HintsJson; reference: DesignJson };

/** A starter level's raw JSON (src/levels/l0n.json), read at test time so it includes M8's hints. */
export function starter(n: 1 | 2 | 3): LevelJson {
  return JSON.parse(fs.readFileSync(path.join(REPO_ROOT, `src/levels/l0${n}.json`), 'utf8'));
}

/** The M8 custom level: First crossing's gap and reference, with hints of its own (hint 3: the first third). */
export const helpLevel = () => loadFixture<LevelJson & { hints: HintsJson }>('levels/m8-help.json');

/** The cost of a level's reference design, including the piers it buys, worked out with the M3/M6 cost rules. */
export function referenceCost(level: LevelJson): number {
  const ref = level.reference as unknown as Design;
  return designCost(ref, anchorsWithPiers(level, ref.piers)) + pierCost(level, ref.piers);
}

/** World position of every joint of the reference and every anchor and pier slot top of its level. */
export function referencePositions(level: LevelJson): Map<string, Vec2> {
  const pos = new Map<string, Vec2>();
  for (const a of level.anchors) pos.set(a.id, { x: a.x, y: a.y });
  for (const p of level.pierSlots ?? []) pos.set(p.id, { x: p.x, y: p.y });
  for (const j of level.reference.joints) pos.set(j.id, { x: j.x, y: j.y });
  return pos;
}

/**
 * The reference members in the first third of the span, worked out here independently (AC-M8-10): those whose
 * midpoint x lies from road.start.x to road.start.x + (road.end.x − road.start.x) / 3, within 1e-9 m, in reference order.
 */
export function firstThirdIds(level: LevelJson): string[] {
  const pos = referencePositions(level);
  const a = level.road!.start.x;
  const end = a + (level.road!.end.x - a) / 3;
  return level.reference.members
    .filter((m) => {
      const x = (pos.get(m.a)!.x + pos.get(m.b)!.x) / 2;
      return x >= a - 1e-9 && x <= end + 1e-9;
    })
    .map((m) => m.id);
}

/** The members hint 3 shows: the level's override, or the first third of the span. */
export const partialIdsOf = (level: LevelJson): string[] => level.hints?.partial ?? firstThirdIds(level);

/** What the guide of a kind shows: its members, the reference joints they use, and the pier slots they attach to. */
export function guideOf(level: LevelJson, kind: 'partial' | 'full') {
  const ids = kind === 'full' ? level.reference.members.map((m) => m.id) : partialIdsOf(level);
  const members = level.reference.members.filter((m) => ids.includes(m.id));
  const ends = new Set(members.flatMap((m) => [m.a, m.b]));
  return {
    members,
    joints: level.reference.joints.filter((j) => ends.has(j.id)),
    piers: (level.pierSlots ?? []).map((p) => p.id).filter((id) => ends.has(id)),
  };
}

export const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

// ---- Exact texts from the criteria ----

export const HINT_TITLES = ['Getting started', 'The core idea', 'Part of the solution', 'The full solution'] as const;
export const confirmTitle = (kind: 'partial' | 'full') => (kind === 'partial' ? 'Show part of the solution?' : 'Show the full solution?');
export const confirmBody = (kind: 'partial' | 'full') =>
  `You'll see ${kind === 'partial' ? "part of this level's solution" : "this level's full solution"} as a see-through guide. From now until you leave this level, every pass counts as assisted, even if you build the bridge yourself.`;
export const partialLine = (n: number, m: number) => `${n} of the solution's ${m} members, as a see-through guide.`;
export const LOADED_MESSAGE = 'Solution loaded. Undo brings your design back. Passes with it count as assisted until it has no members left.';
export const ASSIST_NOTE_VISIT = "You've seen the solution on this visit, so passes count as assisted. Leave the level and come back to build on your own.";
export const ASSIST_NOTE_ORIGIN = 'Your design came from the solution, so passes count as assisted until it has no members left.';
/** The result panel's Assisted line; `outlined` when at least one of its stars is semi-solid. */
export const assistedLine = (why: 'visit' | 'origin', outlined: boolean) =>
  `${why === 'visit' ? 'Assisted: you saw the solution on this visit.' : 'Assisted: your design came from the solution.'}${outlined ? ' Stars earned with help stay outlined until you earn them with your own design.' : ''}`;

/** The three star states, worked out here independently: solid up to `own`, assisted up to `withHelp`, then empty. */
export const expectedStars = (own: number, withHelp: number) => [1, 2, 3].map((k) => (k <= own ? 'solid' : k <= withHelp ? 'assisted' : 'empty'));

/** The stars' accessible label on a level-select tile (AC-M8-16). */
export const starsLabel = (own: number, withHelp: number) => `${own} of 3 stars${withHelp > own ? `, ${withHelp - own} more earned with help` : ''}`;

// ---- Storage ----

/** Every localStorage entry, to check that something left storage exactly as it was. */
export const storage = (page: Page) =>
  page.evaluate(() => {
    const out: Record<string, string | null> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!;
      out[k] = localStorage.getItem(k);
    }
    return out;
  });

/** Open the app with saved progress already in place (the M6 storage format, version 1), then reload. */
export async function seedProgress(page: Page, url: string, levels: Record<string, unknown>): Promise<void> {
  await openApp(page, url);
  await page.evaluate((data) => localStorage.setItem('bridge-game.progress', JSON.stringify({ version: 1, levels: data })), levels);
  await page.reload();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
}

/** Levels 1 and 2 with one star each, so all three starter levels are open. */
export const unlockAll = (page: Page, url: string) =>
  seedProgress(page, url, {
    'first-crossing': { stars: 1, best: null, last: null },
    'soft-ground': { stars: 1, best: null, last: null },
  });

// ---- Hints, the confirmation and the guide ----

type How = 'click' | 'tap';
const press = (l: Locator, how: How) => (how === 'tap' ? l.tap() : l.click());

/** The revealed hint with this index (1 to 4) in the hint panel. */
export const hintItem = (page: Page, index: number) => byTestId(page, 'hint-panel').locator(`[data-testid="hint-item"][data-index="${index}"]`);

/** Accept the confirmation if it is open. */
async function acceptIfAsked(page: Page, how: How) {
  if (await byTestId(page, 'hint-confirm').isVisible()) {
    await press(byTestId(page, 'hint-confirm-ok'), how);
    await expect(byTestId(page, 'hint-confirm')).toBeHidden();
  }
}

/** Press Hint until n hints are revealed, accepting the confirmation whenever it asks. */
export async function revealTo(page: Page, n: number, how: How = 'click'): Promise<void> {
  for (let i = 0; i < 6 && (await hints(page)).revealed < n; i++) {
    await press(byTestId(page, 'hint-button'), how);
    await acceptIfAsked(page, how);
  }
  expect((await hints(page)).revealed, `${n} hints revealed`).toBe(n);
}

/** Turn a guide on with its Show guide button (accepting the confirmation if asked); nothing if it's already on. */
export async function showGuide(page: Page, kind: 'partial' | 'full', how: How = 'click'): Promise<void> {
  if ((await hints(page)).guide === kind) return;
  await press(byTestId(page, `hint-guide-${kind}`), how);
  await acceptIfAsked(page, how);
  expect((await hints(page)).guide).toBe(kind);
}

/** Reveal all four hints, make sure the full guide is on, and press Load into editor. */
export async function loadSolution(page: Page, how: How = 'click'): Promise<void> {
  await revealTo(page, 4, how);
  await showGuide(page, 'full', how);
  await press(byTestId(page, 'solution-load'), how);
}

/** Wait for two animation frames, so the scene has been drawn with the latest state. */
export const nextFrame = (page: Page) =>
  page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));

/** World points → screen pixels with the current camera, in one round trip. */
export const toScreenAll = (page: Page, points: Vec2[]) => page.evaluate((ps) => ps.map((p) => window.__bridgeTest!.worldToScreen(p)), points);

/** The scene canvas's colour at a screen point (CSS px), as [r, g, b]. */
export const pixelAt = (page: Page, p: Vec2) =>
  page.evaluate(({ x, y }) => {
    const c = document.querySelector<HTMLCanvasElement>('[data-testid="scene-canvas"]')!;
    const k = c.width / c.clientWidth;
    const d = c.getContext('2d')!.getImageData(Math.round(x * k), Math.round(y * k), 1, 1).data;
    return [d[0], d[1], d[2]] as [number, number, number];
  }, p);

export const hexToRgb = (hex: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
