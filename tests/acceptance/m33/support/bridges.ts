// M33's bridges: one for a car, a truck, a train and two trucks, with a piece or a support the hardest. Each is checked in the tests
// that use it (the outcomes were probed with AnalysisView on 2026-12-31; see words.test.ts's fixture checks).
import type { LevelSpec } from '../../../../src/core/level';
import { loadLevel } from '../../../../src/core/level-schema';
import { wrongAttempt, wrongDesign } from '../../../support/wrong-attempts';
import { levelRaw } from '../../m17/support/engineer';
import { triangles } from '../../m23/support/fix';

export const levelOf = (id: string) => loadLevel(levelRaw(id)) as LevelSpec;
const reference = (id: string) => (levelRaw(id) as unknown as { reference: unknown }).reference;

export interface Bridge {
  level: string;
  /** As the sentence says it. */
  the: string;
  support: boolean;
  design: () => unknown;
}
export const BRIDGES: Record<string, Bridge> = {
  'a car, a piece hardest': { level: 'stronger-stuff', the: 'car', support: false, design: () => triangles(levelOf('stronger-stuff'), 1, 'wood') },
  'a truck, a piece hardest': { level: 'river-crossing', the: 'truck', support: false, design: () => reference('river-crossing') },
  'a truck, a support hardest': { level: 'soft-ground', the: 'truck', support: true, design: () => triangles(levelOf('soft-ground'), 0.5, 'steel') },
  'a train': { level: 'railway-truss', the: 'train', support: false, design: () => reference('railway-truss') },
  'two trucks, a piece hardest': { level: 'last-crossing', the: 'trucks', support: false, design: () => reference('last-crossing') },
  'two trucks, a support hardest': { level: 'last-crossing', the: 'trucks', support: true, design: () => wrongDesign(levelOf('last-crossing'), wrongAttempt('last-crossing')) },
};
/** Soft ground, both outer supports over their limit: the longest labels. */
export const LONG_LABELS: Record<string, () => unknown> = {
  'soft-ground': () => triangles(levelOf('soft-ground'), 6, 'steel', [], true),
  marsh: () => triangles(levelOf('marsh'), 2, 'steel', [], true),
};
