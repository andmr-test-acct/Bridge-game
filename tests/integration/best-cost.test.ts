// The win panel's two new values through the game (M20b, AC-M20-32 and 33): each pass against the saved best, on one level.
import { describe, expect, it } from 'vitest';
import type { Design } from '../../src/core/design';
import { Game } from '../../src/game';
import { ALL_LEVELS } from '../../src/levels/packs';
import { Progress } from '../../src/storage/progress';

const ID = ALL_LEVELS[0].id;
const reference = (ALL_LEVELS[0] as unknown as { reference: Design }).reference;

/** The reference, with `extra` of its wood pieces in steel (dearer, still holding), or marked as the solution's. */
function variant(extra = 0, helped = false): Design {
  const d = structuredClone(reference);
  for (const m of d.members.filter((x) => x.material === 'wood').slice(0, extra)) m.material = 'steel';
  if (helped) d.origin = 'solution';
  return d;
}

describe('AC-M20-32: the best cost line through the game', () => {
  it('a first pass, a cheaper one, a dearer one and one with help, with the saved best after each', () => {
    const data = new Map<string, string>();
    const storage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k) };
    const progress = new Progress(storage, ALL_LEVELS.map((l) => l.id));
    const game = new Game(undefined, progress);
    game.openLevel(0);

    const pass = (design: Design) => {
      game.editor.restore(design);
      game.startTest();
      for (let i = 0; i < 1000 && !game.test!.ended; i++) game.test!.advance(0.25);
      game.finishTest();
      expect(game.result!.passed, 'fixture check: it passes').toBe(true);
      const seen = { line: game.bestLine, cost: game.result!.cost, saved: progress.best(ID)!.cost, next: game.nextLevelName };
      game.leaveResult('back');
      return seen;
    };

    const first = pass(variant(2));
    expect(first).toMatchObject({ line: 'Your best so far', next: ALL_LEVELS[1].name });
    expect(first.saved).toBe(first.cost);
    const cheaper = pass(variant());
    expect(cheaper.line).toBe(`New best! It was $${Math.round(first.cost).toLocaleString('en-US')}`);
    expect(cheaper.saved).toBeLessThan(first.saved);
    const dearer = pass(variant(2));
    expect(dearer.line).toBe(`Your best: $${Math.round(cheaper.cost).toLocaleString('en-US')}`);
    expect(dearer.saved).toBe(cheaper.saved);
    const helped = pass(variant(0, true));
    expect(helped.line).toBe(`Your best on your own: $${Math.round(cheaper.cost).toLocaleString('en-US')}`);
    expect(helped.saved).toBe(cheaper.saved);
    expect(game.nextLevelName, 'gone with the result').toBeNull();
  });
});
