// The plan table of tests/support/m11.ts as M16 revises it (docs/acceptance/M16-pier-placement.md, "Changes to earlier criteria": AC-M11-01,
// AC-M11-13 and AC-M11-14): River crossing names pier-without, one-pier and deep-pier; Heavy river pier-without, one-pier, two-piers,
// deep-pier and no-pier-no-steel, and its typical wrong first attempt gets the bottom-chord-tension card (a no-pier wood box truss).
// Used by the M16a-revised copies of earlier tests (swapped in from tests/m16-updates/, now removed) in place of PLAN.
import { PLAN, type PlannedLevel } from './m11';

const RESTRICTED: Record<string, string[]> = {
  'river-crossing': ['pier-without', 'one-pier', 'deep-pier'],
  'heavy-river': ['pier-without', 'one-pier', 'two-piers', 'deep-pier', 'no-pier-no-steel'],
};

export const PLAN_M16: readonly PlannedLevel[] = PLAN.map((p) => {
  if (!(p.id in RESTRICTED)) return p;
  return { ...p, restricted: RESTRICTED[p.id] as PlannedLevel['restricted'], wrongRule: p.id === 'heavy-river' ? 'bottom-chord-tension' : p.wrongRule };
});
