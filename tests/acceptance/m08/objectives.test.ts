// M8 acceptance: the hook for a "no hints" objective (AC-M8-18), with the game passing the hint count and the
// design's origin to objectives when it scores a run (AC-M8-03).
//
// Contract (docs/acceptance/M08-hints-solution.md, Conventions):
//   src/scoring/registry.ts: ObjectiveContext gains `hintsUsed?: number` (missing = 0). Whether a pass was assisted
//   is read from ctx.design.origin. SimResult doesn't change. M8 ships no built-in NoHints objective (decision 7):
//   BUILT_IN_OBJECTIVES stays VehicleCrossed, UnderBudget, CostTier.
//   src/game.ts: when the game scores a run it passes the level's revealed-hint count as ctx.hintsUsed, and the
//   tested design (with its origin) as ctx.design. Game.revealHint() reveals the current level's next hint; on a
//   custom level (Game.openCustom, as the test hook loads levels) the count is kept in memory, never saved.
// Fixtures: levels/m8-objective.json (m6-valid naming the test-only objective "TestNoHelp"), levels/m8-help.json
// (First crossing's gap with three hints and its reference).
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseDesign, type Design } from '../../../src/core/design';
import { Editor, type EditResult } from '../../../src/core/editor';
import { loadLevel, validateLevel } from '../../../src/core/level-schema';
import { Game, type ResultInfo } from '../../../src/game';
import { referenceOf } from '../../../src/learning/solution';
import type { SimResult } from '../../../src/physics/dynamic/simulation';
import { evaluateLevel, registerObjective, type ObjectiveContext } from '../../../src/scoring/objectives';
import { BUILT_IN_OBJECTIVES, isObjectiveType } from '../../../src/scoring/registry';
import { REPO_ROOT } from '../../support/repo';

type ContextM8 = ObjectiveContext & { hintsUsed?: number };
type GameM8 = Game & { revealHint(): void };
type ResultM8 = ResultInfo & { assisted: boolean; hintsUsed: number };
type EditorM8 = Editor & { loadSolution(design: Design): EditResult };
const originOf = (d: Design): unknown => (d as Design & { origin?: unknown }).origin;

const read = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures', rel), 'utf8');
const rawLevel = (name: string) => JSON.parse(read(`levels/${name}`)) as Record<string, unknown>;
const DESIGN: Design = parseDesign(read('designs/balance-warren.json'), { anchorIds: ['A1', 'A2'] });
const ASSISTED = { ...DESIGN, origin: 'solution' } as Design;

function result(outcome: 'win' | 'lose'): SimResult {
  return { outcome, reason: outcome === 'win' ? 'reached_goal' : 'vehicle_fell', duration: 6, peakUtilisation: {}, maxDeflection: 0, broken: [], failure: null };
}

/** What the recording objective saw on each evaluation. */
const seen: { hintsUsed: number | undefined; origin: unknown }[] = [];

/** "Passed with no hints and no loaded solution": a challenge objective, registered only in this test. */
function registerNoHelp() {
  registerObjective({
    type: 'TestNoHelp',
    required: false,
    evaluate: (ctx) => {
      const hints = (ctx as ContextM8).hintsUsed ?? 0;
      const loaded = originOf(ctx.design) === 'solution';
      return { passed: hints === 0 && !loaded, detail: `${hints} hints${loaded ? ', loaded solution' : ''}` };
    },
  });
}

function runToEnd(game: Game): ResultM8 {
  game.startTest();
  for (let i = 0; i < 6000 && !game.test!.ended; i++) game.test!.advance(0.25);
  game.finishTest();
  return game.result as ResultM8;
}

describe('AC-M8-18: the hook for a "no hints" objective', () => {
  it('AC-M8-18: M8 ships no built-in NoHints objective (decision 7)', () => {
    // Assumes decision 7: hook only.
    expect(BUILT_IN_OBJECTIVES.map((o) => o.type)).toEqual(['VehicleCrossed', 'UnderBudget', 'CostTier']);
    expect(isObjectiveType('NoHints')).toBe(false);
  });

  it('AC-M8-18: a level fixture naming a test-only objective passes the schema once it is registered', () => {
    const l = rawLevel('m8-objective.json');
    expect(validateLevel(l), 'fixture check: unknown before it is registered').toEqual(["objectives[0].type: unknown objective 'TestNoHelp'"]);
    registerNoHelp();
    expect(validateLevel(l)).toEqual([]);
  });

  it('AC-M8-18: "passed with no hints and no loaded solution" reads ctx.hintsUsed and ctx.design.origin, with no engine changes', () => {
    registerNoHelp();
    const level = loadLevel(rawLevel('m8-objective.json'));
    const evaluate = (hintsUsed: number | undefined, design: Design) => {
      const ctx = { level, design, result: result('win'), cost: 2500, ...(hintsUsed === undefined ? {} : { hintsUsed }) };
      return evaluateLevel(ctx);
    };
    const pick = (e: ReturnType<typeof evaluateLevel>) => e.objectives.find((o) => o.type === 'TestNoHelp');
    expect(pick(evaluate(0, DESIGN))).toEqual({ type: 'TestNoHelp', passed: true, detail: '0 hints' });
    expect(pick(evaluate(undefined, DESIGN)), 'hintsUsed missing counts as 0').toMatchObject({ passed: true });
    expect(pick(evaluate(1, DESIGN))).toEqual({ type: 'TestNoHelp', passed: false, detail: '1 hints' });
    expect(pick(evaluate(0, ASSISTED))).toEqual({ type: 'TestNoHelp', passed: false, detail: '0 hints, loaded solution' });
  });

  it('AC-M8-18: hints and origin never change the required objectives or the stars from CostTier', () => {
    registerNoHelp();
    const level = loadLevel(rawLevel('m8-objective.json')); // budget 6000, ★★ at 4000, ★★★ at 3000
    for (const cost of [2500, 3500, 5000, 6500]) {
      for (const outcome of ['win', 'lose'] as const) {
        const plain = evaluateLevel({ level, design: DESIGN, result: result(outcome), cost });
        const others = (e: typeof plain) => ({ ...e, objectives: e.objectives.filter((o) => o.type !== 'TestNoHelp') });
        for (const [hintsUsed, design] of [
          [3, DESIGN],
          [0, ASSISTED],
          [2, ASSISTED],
        ] as const) {
          const ctx = { level, design, result: result(outcome), cost, hintsUsed };
          const helped = evaluateLevel(ctx);
          expect(others(helped), `${outcome} at $${cost}, ${hintsUsed} hints, ${String(originOf(design) ?? 'own')}`).toEqual(others(plain));
        }
      }
    }
    expect(evaluateLevel({ level, design: ASSISTED, result: result('win'), cost: 2500 })).toMatchObject({ passed: true, stars: 3 });
  });

  it('AC-M8-18 / AC-M8-03: when the game scores a run it passes the level’s hint count as hintsUsed, and the design’s origin', () => {
    registerObjective({
      type: 'TestRecordsHelp',
      required: false,
      evaluate: (ctx) => {
        seen.push({ hintsUsed: (ctx as ContextM8).hintsUsed, origin: originOf(ctx.design) });
        return { passed: true };
      },
    });
    const level = loadLevel({ ...rawLevel('m8-help.json'), objectives: [{ type: 'TestRecordsHelp' }] });
    const game = new Game() as GameM8;
    game.openCustom(level);
    game.editor.loadDesign(JSON.stringify(level.reference));

    seen.length = 0;
    expect(runToEnd(game)).toMatchObject({ passed: true, hintsUsed: 0, assisted: false });
    expect(seen).toEqual([{ hintsUsed: 0, origin: undefined }]);

    game.leaveResult('back');
    game.revealHint();
    game.revealHint();
    (game.editor as EditorM8).loadSolution(referenceOf(level)!);
    seen.length = 0;
    expect(runToEnd(game)).toMatchObject({ passed: true, hintsUsed: 2, assisted: true });
    expect(seen).toEqual([{ hintsUsed: 2, origin: 'solution' }]);
  });
});
