import type { Design } from '../../../src/core/design';
import type { EventPlan, EventStrength } from '../../../src/core/event-plan';
import { loadLevel } from '../../../src/core/level-schema';
import { BUNDLED_LEVEL_JSON } from '../../../src/levels';
import { WORLD_LEVEL_JSON } from '../../../src/levels/world';
import { SITE, starter, STRENGTHS } from '../s03/support';

export const original = () => ({ level: SITE, design: starter() });
export const levels = [...BUNDLED_LEVEL_JSON, ...WORLD_LEVEL_JSON].map(raw => loadLevel(raw));
export function reference(id: string) {
  const level = levels.find(l => l.id === id)!;
  return { level, design: level.reference as Design };
}
export const heavy = () => reference('heavy-river');
export const first = () => reference('first-crossing');
export const wider = () => reference('wider-gap');
// S3 plus the probe's paw, S4's bank test and car. Severe at 3 m snaps M34
// at frame 104. All 71 other members hold through the crossing (frame 571).
export const damaged = () => reference('stone-viaduct');
export const road = { start: { x: 0 }, end: { x: 12 } };
export const seeds = [7, 8, 7.5, 9, 7.5, 6, 2.5, 3.5, 3.5, 6];
// Frozen output from the independent design trial, seeds 1, 2, 3.
export const spots: Record<string, number[]> = {
  "first-crossing": [4.5,5,5],
  "wider-gap": [7,8,7.5],
  "stronger-stuff": [8,9,9],
  "soft-ground": [4.5,5,5],
  "river-crossing": [9,10,10],
  "cable-stays": [9,10,10],
  "marsh": [9,10,10],
  "heavy-river": [11.5,13,13],
  "the-canyon": [14,15.5,15],
  "last-crossing": [16,18,17.5],
  "stone-arch": [7,8,7.5],
  "stone-viaduct": [14,15.5,15],
  "railway-truss": [14,15.5,15],
  "covered-truss": [9,10,10],
  "tied-arch": [11.5,13,13],
  "steel-arch": [14,15.5,15],
  "cable-stayed": [18.5,20.5,20.5], // M18d1 revision
  "cantilever": [14,15.5,15], // M18d2 revision
  "suspension": [14,15.5,15], // M18d2 revision
};
export const visit = (strength: EventStrength, aim = 7, seed = 1) =>
  ({ version: 1, kind: 'monster', strength, aim, startFrame: 0, seed } as unknown as EventPlan);
export const cases = () => [
  ...STRENGTHS.map(s => ({ ...original(), name: 'starter/' + s, plan: visit(s) })),
  { ...heavy(), name: 'heavy-river/extreme', plan: visit('extreme', 11.5) },
];
