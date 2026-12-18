// M18a2: the browser half's bundle entry: hashes the world cases (tests/acceptance/m18/support/m18-determinism-cases.ts) on the world pack's levels.
// Imports only src code and m18-determinism.ts (no node: modules), as determinism.ts does.
import type { Design } from '../../../../src/core/design';
import { PACKS } from '../../../../src/levels/packs';
import { hashRunOn, type RunHashes } from '../../../support/m18-determinism';

export function hashAll(cases: readonly { name: string; levelId: string; design: Design }[]): Record<string, RunHashes> {
  const world = PACKS.find((p) => p.id === 'world')!;
  return Object.fromEntries(
    cases.map((c) => {
      const level = world.levels.find((l) => l.id === c.levelId);
      if (!level) throw new Error(`no world level ${c.levelId}`);
      return [c.name, hashRunOn(level, c.design)];
    }),
  );
}
