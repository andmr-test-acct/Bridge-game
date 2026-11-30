// Checks on the ten bundled levels that the criteria leave to the author (M11 build, from play-testing feedback).
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../../../src/levels';
import { costOf } from '../../../src/validation/robustness';

describe('the bundled levels', () => {
  it('each level’s reference (hint 4’s solution) earns ★★★ and stays within the budget', () => {
    for (const l of LEVELS) {
      const cost = costOf(l, l.reference as never);
      expect(l.stars, l.id).toBeDefined();
      expect(cost, `${l.id}: the reference costs $${Math.round(cost)}, the ★★★ line is $${l.stars!.three}`).toBeLessThanOrEqual(l.stars!.three);
      expect(cost).toBeLessThanOrEqual(l.budget);
    }
  });

  it('every “N kN” its description, hints and “Why this works” give is the capacity of one of its soil anchors', () => {
    for (const l of LEVELS) {
      const capacities = new Set(l.anchors.filter((a) => a.type === 'soil' && a.capacity !== undefined).map((a) => a.capacity));
      const text = [l.description ?? '', ...(l.hints?.text ?? []), l.why ?? ''].join('\n');
      for (const m of text.matchAll(/(\d+(?:\.\d+)?) kN/g)) {
        expect(capacities.has(Number(m[1])), `${l.id}: the text says ${m[0]}, its soil anchors hold ${[...capacities].join(', ') || 'nothing'} kN`).toBe(true);
      }
    }
  });
});
