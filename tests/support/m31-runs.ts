// M31: every level's reference bridge and wrong attempt, and a digest of what a test of it gives (AC-M31-03). Node only.
import { createHash } from 'node:crypto';
import { parseDesign, type Design } from '../../src/core/design';
import type { LevelSpec } from '../../src/core/level';
import type { SimResult } from '../../src/physics/dynamic/simulation';
import { wrongAttempt, wrongDesign } from './wrong-attempts';

export type RunKind = 'reference' | 'wrong';

export function designFor(level: LevelSpec, kind: RunKind): Design {
  if (kind === 'wrong') return wrongDesign(level, wrongAttempt(level.id));
  const anchorIds = [...level.anchors, ...(level.pierSlots ?? [])].map((a) => a.id);
  return parseDesign(JSON.stringify(level.reference), { anchorIds });
}

const sha = (value: unknown): string => createHash('sha256').update(JSON.stringify(value ?? null)).digest('hex').slice(0, 16);

/** What the run depends on, so that a changed level or design shows as that, not as changed physics. */
export const inputDigest = (level: LevelSpec, design: Design): string =>
  sha([design, level.anchors, level.pierSlots, level.road, level.vehicles, level.goal, level.stallSeconds, level.timeLimit, level.terrain.banks]);

/**
 * The whole result, field for field. The long fields are digests: the fixture then shows no design (the last levels' stay
 * unseen), and a failure still says which field changed.
 */
export function resultDigest(r: SimResult) {
  const { outcome, reason, duration, maxDeflection, peakUtilisation, broken, failure, ...rest } = r;
  return {
    fields: Object.keys(r).sort(),
    outcome,
    reason,
    duration,
    maxDeflection,
    peakUtilisation: sha(peakUtilisation),
    broken: sha(broken),
    failure: sha(failure),
    rest: sha(rest),
  };
}
