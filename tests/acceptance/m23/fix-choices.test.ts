// "Help me fix it": two choices the criteria left open, settled by the coordinator on 2026-12-25 (tests/m23-updates/README.md, choices 3 and 4).
// Logic only; the contract is fix-words.test.ts's.
import { describe, expect, it } from 'vitest';
import type { LevelSpec } from '../../../src/core/level';
import type { MaterialId } from '../../../src/core/materials';
import { fixFor } from '../../../src/learning/fix';
import { ALL_LEVELS } from '../../../src/levels/packs';
import { cardInput } from '../../support/cards-m13';
import { FIX, triangles } from './support/fix';

const level = ALL_LEVELS.find((l) => l.id === 'stronger-stuff')! as LevelSpec;
const say = (input: ReturnType<typeof cardInput>) => fixFor({ ...input, line: '', again: false, hints: true });

describe('AC-M23-46: the last resort’s Why', () => {
  it('AC-M23-46: is titled "The traffic has to get across"', () => {
    expect(say(cardInput('generic-other')).steps.why.title).toBe('The traffic has to get across');
  });
});

describe('AC-M23-42: over budget', () => {
  /** It held and cost too much: what Try this says, with these materials on the level and this one under the steel pieces. */
  const tried = (materials: MaterialId[], some: 'wood' | 'steel') => {
    const design = triangles(level, 1, 'wood');
    design.members.filter((m) => m.material === 'wood').slice(0, 1).forEach((m) => (m.material = some));
    const base = cardInput('generic-other');
    return say({ ...base, level: { ...level, materials }, design: design as never, result: { ...base.result, outcome: 'win' } }).steps.try.text;
  };

  it('AC-M23-42: "cheaper materials" whenever any piece could be of something cheaper that the level has, one steel piece among wood too', () => {
    expect(tried(['road', 'wood', 'steel'], 'steel')).toBe(FIX.budget.cheaper);
  });

  it('AC-M23-42: "Try a different shape, or fewer pieces." only when none could: all wood, with nothing cheaper on the level', () => {
    // M23 revision (AC-M23-42; the user agreed 2026-12-26): the words, in fix-words.json.
    expect(tried(['road', 'wood', 'steel'], 'wood')).toBe(FIX.budget.fewer);
    expect(tried(['road', 'steel'], 'steel'), 'wood isn’t on the level, so the steel piece has nothing cheaper to be').toBe(FIX.budget.fewer);
  });
});
