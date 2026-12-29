// M18d2: what the two level tests share. Node only.
import { expect } from 'vitest';
import type { Design } from '../../../../src/core/design';
import type { LevelSpec } from '../../../../src/core/level';
import { loadLevel } from '../../../../src/core/level-schema';
import { WORLD_LEVEL_JSON } from '../../../../src/levels/world';
import { calibrate } from '../../../../src/validation/calibrate';
import { checkReference, costOf } from '../../../../src/validation/robustness';
import { designIn } from './m18-stone';
import { FIRST_SIX } from './m18c';

/** The pack in play order once M18d2 is in. */
export const NINE = [...FIRST_SIX, 'cable-stayed', 'cantilever', 'suspension'] as const;

export function shipped(id: string): LevelSpec {
  const raw = (WORLD_LEVEL_JSON as { id: string }[]).find(r => r.id === id);
  expect(raw, `${id} is registered in the world pack`).toBeDefined();
  return loadLevel(raw);
}

/**
 * No price or star is pinned: the user approves them after the search is re-run. They must follow from the stored best, the stored
 * best must be a robust design at that cost, and it can't be dearer than a robust design already known.
 */
export function expectCalibrated(s: LevelSpec, difficulty: number, knownCost: number): void {
  const best = s.calibration!.bestCost;
  const d: Design = designIn(s, s.calibration!.design);
  expect(costOf(s, d)).toBe(best);
  expect(checkReference(s, d)).toMatchObject({ passes: true, robust: true });
  expect(best).toBeLessThanOrEqual(knownCost);
  expect(calibrate(best, difficulty)).toEqual({ budget: s.budget, stars: s.stars });
  expect(s.engineerCost).toBe(best);
  const own = designIn(s, s.reference!);
  expect(costOf(s, own)).toBeLessThanOrEqual(s.budget);
  expect(checkReference(s, own)).toMatchObject({ passes: true, robust: true });
}
