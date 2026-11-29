// A quick "can this design stand at all?" for the validation tools. The solver names the free joints of a mechanism
// with a dense null-space search, which takes over a second on a big structure; the banded Cholesky factorisation
// fails fast instead, and is all the pipeline needs to know. DOM-free.
import type { Design } from '../core/design';
import { anchorsWithPiers, type LevelSpec } from '../core/level';
import { MATERIALS } from '../core/materials';
import { modelFromDesign } from '../physics/static/analyse';
import { TrussSystem, solveTruss } from '../physics/static/solver';

export function isStable(level: LevelSpec, design: Design): boolean {
  // Maxwell's count: a plane truss with fewer members plus support reactions than twice its joints is a mechanism.
  const reactions = anchorsWithPiers(level, design.piers).reduce((n, a) => n + (a.support === 'roller' ? 1 : 2), 0);
  if (design.members.length + reactions < 2 * design.joints.length) return false;
  const model = modelFromDesign(level, design);
  if (!new TrussSystem(model, MATERIALS, new Set(model.members.map((m) => m.id))).factor()) return false;
  // Cables can go slack, which only the full solve accounts for.
  return design.members.some((m) => m.material === 'cable') ? solveTruss(model).stable : true;
}
