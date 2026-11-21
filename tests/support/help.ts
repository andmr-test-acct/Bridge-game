// Helpers for M8 browser tests (hints and Show Solution): the starter levels' hints and references, the solution's
// cost worked out independently of the UI, seeding saved progress, localStorage snapshots, and driving the hint and
// solution controls. Imports only modules that exist before M8, so it type-checks while M8 is planned.
import fs from 'node:fs';
import path from 'node:path';
import { expect, type Page } from '@playwright/test';
import { designCost, type Design } from '../../src/core/design';
import { anchorsWithPiers, pierCost, type LevelSpec } from '../../src/core/level';
import { byTestId, loadFixture } from './game';
import type { Vec2 } from './hook';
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

/** A starter level's raw JSON (src/levels/l0n.json), read at test time so it includes M8's hints. */
export function starter(n: 1 | 2 | 3): LevelSpec & { hints?: string[]; reference: DesignJson } {
  return JSON.parse(fs.readFileSync(path.join(REPO_ROOT, `src/levels/l0${n}.json`), 'utf8'));
}

/** The hints of a starter level, as written in its JSON ([] until M8 adds them). */
export const starterHints = (n: 1 | 2 | 3): string[] => starter(n).hints ?? [];

/** The M8 custom level (First crossing's gap and reference, with three hints of its own). */
export const helpLevel = () => loadFixture<LevelSpec & { hints: string[]; reference: DesignJson }>('levels/m8-help.json');

/** The cost of a level's reference design, including the piers it buys, worked out with the M3/M6 cost rules. */
export function referenceCost(level: LevelSpec & { reference: DesignJson }): number {
  const ref = level.reference as unknown as Design;
  return designCost(ref, anchorsWithPiers(level, ref.piers)) + pierCost(level, ref.piers);
}

/** World position of every joint of a design and every anchor and pier slot top of its level. */
export function referencePositions(level: LevelSpec & { reference: DesignJson }): Map<string, Vec2> {
  const pos = new Map<string, Vec2>();
  for (const a of level.anchors) pos.set(a.id, { x: a.x, y: a.y });
  for (const p of level.pierSlots ?? []) pos.set(p.id, { x: p.x, y: p.y });
  for (const j of level.reference.joints) pos.set(j.id, { x: j.x, y: j.y });
  return pos;
}

export const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

// ---- Exact texts from the criteria ----

export const CONFIRM_TITLE = 'Show the solution?';
export const CONFIRM_BODY =
  "You'll see this level's solution as a see-through guide that you can trace over. Tracing it yourself still counts as your own bridge. If you load it into the editor and pass with it, the level is marked Assisted until you pass again with your own design.";
export const LOADED_MESSAGE = 'Solution loaded. Undo brings your design back. Passing with it marks the level as Assisted.';
export const assistedLine = (stars: number) =>
  `Assisted: you passed with the loaded solution. Pass with your own design at ${'★'.repeat(stars)} or better to clear the badge.`;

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

/**
 * Open the app with saved progress already in place (the M6 storage format, version 1), then reload so the game
 * reads it. `unlockAll` gives levels 1 and 2 one star each, so all three starter levels are open.
 */
export async function seedProgress(page: Page, url: string, levels: Record<string, unknown>): Promise<void> {
  await openApp(page, url);
  await page.evaluate((data) => localStorage.setItem('bridge-game.progress', JSON.stringify({ version: 1, levels: data })), levels);
  await page.reload();
  await expect(byTestId(page, 'main-menu')).toBeVisible();
}

export const unlockAll = (page: Page, url: string) =>
  seedProgress(page, url, {
    'first-crossing': { stars: 1, best: null, last: null },
    'soft-ground': { stars: 1, best: null, last: null },
  });

// ---- Hints and the solution ----

/** Press Hint n times. */
export async function revealHints(page: Page, n: number): Promise<void> {
  for (let i = 0; i < n; i++) await byTestId(page, 'hint-button').click();
}

/** Press Show solution, confirm if asked, and wait for the solution panel. */
export async function showSolution(page: Page, how: 'click' | 'tap' = 'click'): Promise<void> {
  const press = (id: string) => (how === 'tap' ? byTestId(page, id).tap() : byTestId(page, id).click());
  await press('solution-button');
  if (await byTestId(page, 'solution-confirm').isVisible()) await press('solution-confirm-ok');
  await expect(byTestId(page, 'solution-panel')).toBeVisible();
}

/** Show the solution (confirming if asked) and press Load into editor. */
export async function loadSolution(page: Page, how: 'click' | 'tap' = 'click'): Promise<void> {
  if (!(await byTestId(page, 'solution-panel').isVisible())) await showSolution(page, how);
  if (how === 'tap') await byTestId(page, 'solution-load').tap();
  else await byTestId(page, 'solution-load').click();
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
