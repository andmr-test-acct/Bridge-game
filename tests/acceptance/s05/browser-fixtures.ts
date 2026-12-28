// Playwright's Node loader needs JSON read explicitly. Keep the inputs identical
// to the Vitest cases by using the same starter file and saved level references.
import { readFileSync } from 'node:fs';
import type { Design } from '../../../src/core/design';
import type { EventPlan, EventStrength } from '../../../src/core/event-plan';
import { DEFAULT_LEVEL } from '../../../src/core/level';
import { loadLevel } from '../../../src/core/level-schema';
import { loadFixture } from '../../support/game';
export const original = () => ({ level: DEFAULT_LEVEL, design: loadFixture<{ design: Design }>('sandbox/starter-bridge.json').design });
export function saved(id: 'heavy-river' | 'wider-gap') {
  const level = loadLevel(JSON.parse(readFileSync('src/levels/' + id + '.json', 'utf8')));
  return { level, design: level.reference as Design };
}
export const cases = () => {
  const plan = (strength: EventStrength, aim: number) =>
    ({ version: 1, kind: 'monster', strength, aim, startFrame: 0, seed: 1 } as unknown as EventPlan);
  return [
    ...(['strong', 'severe', 'extreme'] as const).map(s => ({ ...original(), name: 'starter/' + s, plan: plan(s, 7) })),
    { ...saved('heavy-river'), name: 'heavy-river/extreme', plan: plan('extreme', 11.5) },
  ];
};
