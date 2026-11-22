// M8 acceptance: the hook for a "no hints" objective (AC-M8-18), with the game passing the hint count and the pass's
// assisted flag to objectives when it scores a run (AC-M8-03, AC-M8-23).
//
// Contract (docs/acceptance/M08-hints-solution.md, Conventions):
//   src/scoring/registry.ts: ObjectiveContext gains `hintsUsed?: number` (missing = 0) and `assisted?: boolean`
//   (missing = false). SimResult doesn't change. M8 ships no built-in NoHints objective (decision 7):
//   BUILT_IN_OBJECTIVES stays VehicleCrossed, UnderBudget, CostTier.
//   src/game.ts: when the game scores a run it passes the level's revealed-hint count as ctx.hintsUsed and the pass's
//   assisted flag (visitAssisted || design.origin === 'solution') as ctx.assisted. Game.revealHint(),
//   Game.answerConfirm(ok) and Game.confirm as in visit.test.ts; on a custom level (Game.openCustom, as the test hook
//   loads levels) the count is kept in memory, never saved.
// Fixtures: levels/m8-objective.json (m6-valid naming the test-only objective "TestNoHelp"), levels/m8-help.json
// (First crossing's gap with hints and its reference).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseDesign, type Design } from '../../../src/core/design';
import type { EditResult, Editor } from '../../../src/core/editor';
import { loadLevel, validateLevel } from '../../../src/core/level-schema';
import { Game, type ResultInfo } from '../../../src/game';
import { referenceOf } from '../../../src/learning/solution';
import type { SimResult } from '../../../src/physics/dynamic/simulation';
import { evaluateLevel, registerObjective, type ObjectiveContext } from '../../../src/scoring/objectives';
import { BUILT_IN_OBJECTIVES, isObjectiveType } from '../../../src/scoring/registry';
import { REPO_ROOT } from '../../support/repo';

type ContextM8 = ObjectiveContext & { hintsUsed?: number; assisted?: boolean };
type GameM8 = Game & { readonly confirm: null | 'partial' | 'full'; revealHint(): void; answerConfirm(ok: boolean): void };
type ResultM8 = ResultInfo & { assisted: boolean; hintsUsed: number };
type EditorM8 = Editor & { loadSolution(design: Design): EditResult };

const read = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures', rel), 'utf8');
const rawLevel = (name: string) => JSON.parse(read(`levels/${name}`)) as Record<string, unknown>;
const DESIGN: Design = parseDesign(read('designs/balance-warren.json'), { anchorIds: ['A1', 'A2'] });

function result(outcome: 'win' | 'lose'): SimResult {
  return { outcome, reason: outcome === 'win' ? 'reached_goal' : 'vehicle_fell', duration: 6, peakUtilisation: {}, maxDeflection: 0, broken: [], failure: null };
}

/** "Passed with no hints": a challenge objective, registered only in this test. It also reports the assisted flag. */
function registerNoHelp() {
  registerObjective({
    type: 'TestNoHelp',
    required: false,
    evaluate: (ctx) => {
      const c = ctx as ContextM8;
      const hints = c.hintsUsed ?? 0;
      return { passed: hints === 0, detail: `${hints} hints${c.assisted ?? false ? ', assisted' : ''}` };
    },
  });
}

/** What the recording objective saw on each evaluation. */
const seen: { hintsUsed: number | undefined; assisted: boolean | undefined }[] = [];

function runToEnd(game: Game): ResultM8 {
  game.startTest();
  for (let i = 0; i < 6000 && !game.test!.ended; i++) game.test!.advance(0.25);
  game.finishTest();
  return game.result as ResultM8;
}

describe('AC-M8-18: the hook for a "no hints" objective', () => {
  it('AC-M8-18: M8 ships no built-in NoHints objective (decision 7)', () => {
    expect(BUILT_IN_OBJECTIVES.map((o) => o.type)).toEqual(['VehicleCrossed', 'UnderBudget', 'CostTier']);
    expect(isObjectiveType('NoHints')).toBe(false);
  });

  it('AC-M8-18: a level fixture naming a test-only objective passes the schema once it is registered', () => {
    const l = rawLevel('m8-objective.json');
    if (!isObjectiveType('TestNoHelp')) expect(validateLevel(l), 'fixture check: unknown before it is registered').toEqual(["objectives[0].type: unknown objective 'TestNoHelp'"]);
    registerNoHelp();
    expect(validateLevel(l)).toEqual([]);
  });

  it('AC-M8-18: "passed with no hints" reads ctx.hintsUsed and ctx.assisted, with no engine changes', () => {
    registerNoHelp();
    const level = loadLevel(rawLevel('m8-objective.json'));
    const evaluate = (extra: { hintsUsed?: number; assisted?: boolean }) => {
      const ctx = { level, design: DESIGN, result: result('win'), cost: 2500, ...extra };
      return evaluateLevel(ctx).objectives.find((o) => o.type === 'TestNoHelp');
    };
    expect(evaluate({ hintsUsed: 0 })).toEqual({ type: 'TestNoHelp', passed: true, detail: '0 hints' });
    expect(evaluate({}), 'missing means 0 hints and not assisted').toEqual({ type: 'TestNoHelp', passed: true, detail: '0 hints' });
    expect(evaluate({ hintsUsed: 1 })).toEqual({ type: 'TestNoHelp', passed: false, detail: '1 hints' });
    expect(evaluate({ hintsUsed: 4, assisted: true })).toEqual({ type: 'TestNoHelp', passed: false, detail: '4 hints, assisted' });
  });

  it('AC-M8-18: the hint count and the assisted flag never change the required objectives or the stars from CostTier', () => {
    registerNoHelp();
    const level = loadLevel(rawLevel('m8-objective.json')); // budget 6000, ★★ at 4000, ★★★ at 3000
    for (const cost of [2500, 3500, 5000, 6500]) {
      for (const outcome of ['win', 'lose'] as const) {
        const plain = evaluateLevel({ level, design: DESIGN, result: result(outcome), cost });
        const others = (e: typeof plain) => ({ ...e, objectives: e.objectives.filter((o) => o.type !== 'TestNoHelp') });
        for (const [hintsUsed, assisted] of [
          [4, false],
          [0, true],
          [3, true],
        ] as const) {
          const ctx = { level, design: DESIGN, result: result(outcome), cost, hintsUsed, assisted };
          expect(others(evaluateLevel(ctx)), `${outcome} at $${cost}, ${hintsUsed} hints, assisted ${assisted}`).toEqual(others(plain));
        }
      }
    }
  });

  it('AC-M8-18 / AC-M8-03: when the game scores a run it passes the level’s hint count as hintsUsed, and the pass’s assisted flag', () => {
    registerObjective({
      type: 'TestRecordsHelp',
      required: false,
      evaluate: (ctx) => {
        const c = ctx as ContextM8;
        seen.push({ hintsUsed: c.hintsUsed, assisted: c.assisted });
        return { passed: true };
      },
    });
    const level = loadLevel({ ...rawLevel('m8-help.json'), objectives: [{ type: 'TestRecordsHelp' }] });
    const game = new Game() as GameM8;
    const reveal = () => {
      game.revealHint();
      if (game.confirm) game.answerConfirm(true);
    };
    game.openCustom(level);
    game.editor.loadDesign(JSON.stringify(level.reference));

    seen.length = 0;
    expect(runToEnd(game)).toMatchObject({ passed: true, hintsUsed: 0, assisted: false });
    expect(seen).toEqual([{ hintsUsed: 0, assisted: false }]);

    game.leaveResult('back');
    reveal();
    reveal();
    seen.length = 0;
    expect(runToEnd(game)).toMatchObject({ passed: true, hintsUsed: 2, assisted: false });
    expect(seen, 'hints 1 and 2 count, but don’t make the pass assisted').toEqual([{ hintsUsed: 2, assisted: false }]);

    game.leaveResult('back');
    reveal(); // hint 3, confirmed: the visit is assisted
    seen.length = 0;
    expect(runToEnd(game)).toMatchObject({ passed: true, hintsUsed: 3, assisted: true });
    expect(seen).toEqual([{ hintsUsed: 3, assisted: true }]);

    // A new visit (the hook's loadLevel) with the loaded solution: assisted through its origin.
    game.openCustom(level);
    (game.editor as EditorM8).loadSolution(referenceOf(level)!);
    seen.length = 0;
    expect(runToEnd(game)).toMatchObject({ passed: true, assisted: true });
    expect(seen.map((x) => x.assisted)).toEqual([true]);
  });
});
