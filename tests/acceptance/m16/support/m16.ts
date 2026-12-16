// Helpers for M16a's tests (docs/acceptance/M16-pier-placement.md): the fixtures in tests/fixtures/m16/ and the checks
// the tests share. It lives in this folder, not in tests/support/, because the milestone is unlisted until its build
// starts and the type check skips the folder (it imports code that doesn't exist yet). Node only.
//
// Fixtures:
//   levels/<id>-bed.json       the draft rivers in the NEW format (a `riverbed`, slots without bottomY and cost; the old
//                              texts, reference and a flat budget; no calibration). Written from probe/<id>.json.
//   levels/small-two-piers.json  First crossing's fixture with steel and two mirror-image slots (P1 x = 3, P2 x = 5, own costs)
//   probe/<id>.json            the draft rivers in TODAY's format, for `npm run probe -- --level-file`
//   designs/, wrong/, before/, probed-runs.json   as the criteria's "Fixtures" list
import fs from 'node:fs';
import path from 'node:path';
import { parseDesign, type Design } from '../../../../src/core/design';
import type { LevelSpec } from '../../../../src/core/level';
import { loadLevel } from '../../../../src/core/level-schema';
import { REPO_ROOT } from '../../../support/repo';

export const M16_FIXTURES = path.join(REPO_ROOT, 'tests/fixtures/m16');
export type RiverId = 'river-crossing' | 'heavy-river';
export const RIVERS: RiverId[] = ['river-crossing', 'heavy-river'];

export const readFixture = <T = Record<string, unknown>>(rel: string): T => JSON.parse(fs.readFileSync(path.join(M16_FIXTURES, rel), 'utf8')) as T;

/** The draft river in the new format, as raw JSON (a fresh copy each time). */
export const bedRaw = (id: RiverId): Record<string, unknown> => readFixture(`levels/${id}-bed.json`);
/** ... and loaded. */
export const bedLevel = (id: RiverId): LevelSpec => loadLevel(bedRaw(id)) as LevelSpec;
/** Today's level file, verbatim, loaded: one pier slot with its own cost and bottomY, no riverbed. */
export const beforeLevel = (id: RiverId): LevelSpec => loadLevel(readFixture(`before/${id}.json`)) as LevelSpec;
export const smallRaw = (): Record<string, unknown> => readFixture('levels/small-two-piers.json');

export const anchorIdsOf = (level: LevelSpec): string[] => [...level.anchors, ...(level.pierSlots ?? [])].map((a) => a.id);
/** A design file under tests/fixtures/m16/<dir>/<name>.json, parsed against a level's anchors and slots. */
export const designFixture = (level: LevelSpec, rel: string): Design => parseDesign(JSON.stringify(readFixture(rel)), { anchorIds: anchorIdsOf(level) });

/** The probed results (tests/fixtures/m16/probed-runs.json). */
export interface ProbedRiver {
  budget: number;
  stars: { two: number; three: number };
  difficulty: number;
  runs: Record<string, number | null | { piers: string[]; cost: number | null }>;
}
export const probed = (id: RiverId): ProbedRiver => (readFixture('probed-runs.json') as Record<string, ProbedRiver>)[id];

export const within = (actual: number, target: number, fraction: number): boolean => Math.abs(actual - target) <= target * fraction + 1e-9;

/**
 * The mirror image of a design about x = axis (the optimiser's mirror start, M16 Conventions): each joint's x becomes
 * 2 × axis − x, and each anchor or slot id becomes the id of the one at the mirrored x with the same y. Kept here only to
 * check that the optimiser's result is never dearer than a mirrored design that passes.
 */
export function mirrorDesign(level: LevelSpec, design: Design, axis: number): Design {
  const places = [...level.anchors, ...(level.pierSlots ?? [])];
  const idMap = new Map<string, string>();
  for (const p of places) {
    const twin = places.find((q) => Math.abs(q.x - (2 * axis - p.x)) < 1e-9 && Math.abs(q.y - p.y) < 1e-9);
    if (!twin) throw new Error(`no mirror for ${p.id}`);
    idMap.set(p.id, twin.id);
  }
  const map = (id: string) => idMap.get(id) ?? id;
  const out = structuredClone(design);
  out.joints = out.joints.map((j) => ({ ...j, x: 2 * axis - j.x }));
  out.members = out.members.map((m) => ({ ...m, a: map(m.a), b: map(m.b) }));
  if (out.piers) out.piers = out.piers.map(map);
  delete out.origin;
  return out;
}
