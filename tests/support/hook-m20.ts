// M20c part of the test-hook contract, and the helpers M20c's tests share (docs/acceptance/M20-visual-redesign.md, "Conventions
// (M20c)"). Types, typed accessors, saved profiles and the nine-level world pack. Imports nothing that M20c adds.
//
//   src/testing/test-hook.ts
//     getStartState(): what startState (src/ui/start-state.ts) returns for the game's progress now
//     getLevelPictures(): the level pictures drawn since the page loaded, in order: `drawn` level IDs, `ms` each one's drawing time,
//       `maxPerFrame` the most drawn in one animation frame (0 before any)
import fs from 'node:fs';
import path from 'node:path';
import type { Page } from '@playwright/test';
import { PROGRESS_KEY, type Json } from './m18-packs';
import { REPO_ROOT } from './repo';
import { worldLevelIds } from './world-ids'; // M18c revision

export interface StartStateInfo {
  kind: 'new' | 'continue' | 'complete';
  next: { index: number; id: string; number: number; name: string; pack: string } | null;
  stars: { earned: number; withHelp: number; total: number };
  master: boolean;
}
export interface LevelPicturesInfo {
  drawn: string[];
  ms: number[];
  maxPerFrame: number;
}
export interface StartHook {
  getStartState(): StartStateInfo;
  getLevelPictures(): LevelPicturesInfo;
}
const hook = <K extends keyof StartHook>(page: Page, name: K): Promise<ReturnType<StartHook[K]>> =>
  page.evaluate((n) => (window.__bridgeTest as unknown as Record<string, () => unknown>)[n](), name) as Promise<ReturnType<StartHook[K]>>;
export const startStateOf = (page: Page): Promise<StartStateInfo> => hook(page, 'getStartState');
export const levelPictures = (page: Page): Promise<LevelPicturesInfo> => hook(page, 'getLevelPictures');

/** The screen sizes the criteria call "the six sizes". */
export const SIX_SIZES = [
  { width: 1366, height: 768 },
  { width: 1280, height: 720 },
  { width: 1180, height: 820 },
  { width: 1024, height: 768 },
  { width: 1366, height: 650 },
  { width: 1024, height: 690 },
] as const;

export const MAIN_IDS = ['first-crossing', 'wider-gap', 'stronger-stuff', 'soft-ground', 'river-crossing', 'cable-stays', 'marsh', 'heavy-river', 'the-canyon', 'last-crossing'] as const;
/** The shipped world levels, in play order. M18c revision: read from the pack's own list (there were three when M20c was built). */
export const WORLD_IDS: readonly string[] = worldLevelIds();

/** A level's saved stars: your own, and the most with or without help. */
export type Stars = readonly [own: number, best: number];
export interface SavedProfile {
  version: number;
  levels: Record<string, Json>;
}
const record = ([own, best]: Stars, last: unknown = null): Json => ({ stars: Math.max(own, best), ownStars: own, assistedStars: best > own ? best : 0, hints: 0, best: null, last });

/** One road piece on First crossing: a saved bridge with no star. */
export const ONE_PIECE = { schemaVersion: 1, joints: [{ id: 'J1', x: 2, y: 0 }], members: [{ id: 'M1', a: 'A1', b: 'J1', material: 'road' }] };
export const EMPTY_DESIGN = { schemaVersion: 1, joints: [], members: [] };

/** A saved profile from each level's stars, plus saved bridges by level ID (the sandbox's is under 'sandbox'). */
export function profile(stars: Readonly<Record<string, Stars>>, last: Readonly<Record<string, unknown>> = {}): SavedProfile {
  const levels: Record<string, Json> = {};
  for (const id of new Set([...Object.keys(stars), ...Object.keys(last)])) levels[id] = record(stars[id] ?? [0, 0], last[id] ?? null);
  return { version: 1, levels };
}
export const starsFor = (ids: readonly string[], s: Stars): Record<string, Stars> => Object.fromEntries(ids.map((id) => [id, s]));

const all = [...MAIN_IDS, ...WORLD_IDS];
/** M18c revision: every star there is (39 when M20c was built), and the stars of `all31` and `all31Helped2` (31 then: four levels at 1, so 8 fewer). */
export const ALL_STARS = 3 * all.length;
export const SOME_STARS = ALL_STARS - 8;
/** AC-M20-01's rows, by name (`all31` and `all39` keep their names from when there were 13 levels; M18c revision). */
export const PROFILES = {
  fresh: profile({}),
  sandboxOnly: profile({}, { sandbox: ONE_PIECE }),
  onePiece: profile({}, { 'first-crossing': ONE_PIECE }),
  cleared: profile({}, { 'first-crossing': EMPTY_DESIGN }),
  main4: profile(starsFor(MAIN_IDS.slice(0, 4), [1, 1])),
  main7: profile(starsFor(MAIN_IDS.slice(0, 7), [1, 1])),
  main8: profile(starsFor(MAIN_IDS.slice(0, 8), [1, 1])),
  main9: profile(starsFor(MAIN_IDS.slice(0, 9), [1, 1])),
  main10: profile(starsFor(MAIN_IDS, [1, 1])),
  /** Ten passed, two of them only ever with help. */
  main10Helped: profile({ ...starsFor(MAIN_IDS, [1, 1]), 'stronger-stuff': [0, 3], marsh: [0, 1] }),
  /** All 16 passed, 40 stars, none with help: twelve at 3, four at 1. */
  all31: profile({ ...starsFor(all, [3, 3]), ...starsFor(['cable-stays', 'marsh', 'heavy-river', 'the-canyon'], [1, 1]) }),
  /** The same 40, two of them with help (Marsh: 1 of your own, 3 with help; Heavy river and The canyon at 1, Cable stays at 1, Stone arch at 1). */
  all31Helped2: profile({ ...starsFor(all, [3, 3]), ...starsFor(['cable-stays', 'heavy-river', 'the-canyon', 'stone-arch'], [1, 1]), marsh: [1, 3] }),
  all39Helped2: profile({ ...starsFor(all, [3, 3]), marsh: [1, 3] }),
  all39Helped1: profile({ ...starsFor(all, [3, 3]), marsh: [2, 3] }),
  all39: profile(starsFor(all, [3, 3])),
} as const satisfies Record<string, SavedProfile>;

/** Before the app starts: put a profile in localStorage, once (a reload keeps what the game has saved since). */
export async function useProfileOn(page: Page, p: SavedProfile): Promise<void> {
  await page.addInitScript(
    ({ key, text }) => {
      if (localStorage.getItem(key) === null) localStorage.setItem(key, text);
    },
    { key: PROGRESS_KEY, text: JSON.stringify(p) },
  );
}

/** `n` world levels: copies of M18a1's first fixture level, IDs world-fixture-1 to n; the second is named "Covered wooden truss", the longest name planned. */
export function worldPack(n: number): Json[] {
  const raw = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/m18/world-fixture-1.json'), 'utf8')) as Json;
  return Array.from({ length: n }, (_, i) => ({ ...structuredClone(raw), id: `world-fixture-${i + 1}`, name: i === 1 ? 'Covered wooden truss' : `Fixture bridge ${i + 1}` }));
}
export const worldPackIds = (n: number): string[] => Array.from({ length: n }, (_, i) => `world-fixture-${i + 1}`);
