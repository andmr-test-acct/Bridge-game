// M18a1 part of the test-hook contract (docs/acceptance/M18-real-bridges.md, "Conventions (M18a1)", "Test hooks").
// Kept apart from hook.ts until the build merges it in. Types and typed accessors only; no production imports.
//
//   getProgress()   returns game.levelList(): every pack's levels in display order (main's ten first), each entry with
//                   today's fields plus `pack` (the pack's id) and `number` (its place within its pack, from 1).
//   getPacks()      one entry per registered pack, in registry order: id, title, `open`, `have` and `need` (null for an
//                   always-open pack) and the IDs of its levels (empty for a pack with no levels).
//   getResult()     gains `packOpened`: the title of the pack this result opened ('Bridges of the world'), else null.
//   window.__bridgePackOverrides?: Record<string, unknown[]>  (test builds only; set by an init script) replaces a pack's
//                   raw levels by pack id, as M16a's __bridgeLevelOverrides does for single levels.
import type { Page } from '@playwright/test';
import type { ProgressInfo, ResultInfo } from './hook';

export interface PackInfo {
  id: string;
  title: string;
  open: boolean;
  have: number | null;
  need: number | null;
  levels: string[];
}

export type PackProgressInfo = ProgressInfo & { pack: string; number: number };
export type PackResultInfo = ResultInfo & { packOpened: string | null };

interface PackHook {
  getPacks(): PackInfo[];
  getProgress(): PackProgressInfo[];
  getResult(): PackResultInfo | null;
}

export const getPacks = (page: Page): Promise<PackInfo[]> => page.evaluate(() => (window.__bridgeTest as unknown as PackHook).getPacks());
export const getPackProgress = (page: Page): Promise<PackProgressInfo[]> => page.evaluate(() => (window.__bridgeTest as unknown as PackHook).getProgress());
export const getPackResult = (page: Page): Promise<PackResultInfo | null> => page.evaluate(() => (window.__bridgeTest as unknown as PackHook).getResult());
