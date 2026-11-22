// M6 acceptance: objectives and stars (AC-M6-09 to AC-M6-11), and which design counts as best (AC-M6-16).
//
// Contract: src/scoring/objectives.ts
//   interface ObjectiveContext { level: LevelSpec; design: Design; result: SimResult; cost: number }
//   interface Objective { type: string; required: boolean; evaluate(ctx, params: Record<string, unknown>): { passed: boolean; detail?: string } }
//   registerObjective(o: Objective): void          adds an objective type (level JSON names it in `objectives`)
//   evaluateLevel(ctx): { passed: boolean; stars: 0 | 1 | 2 | 3; overBudgetBy: number | null;
//                         objectives: { type: string; passed: boolean; detail?: string }[] }
//     Every level is scored by VehicleCrossed and UnderBudget (required) and CostTier (stars), plus any objectives the
//     level lists. passed = every required objective passed; stars = 0 unless passed, else 1, 2 at or under
//     stars.two, 3 at or under stars.three.
// src/storage/progress.ts: isBetter(candidate: { stars, cost }, current: { stars, cost } | null): boolean
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseDesign, type Design } from '../../../src/core/design';
import { loadLevel, validateLevel } from '../../../src/core/level-schema';
import type { SimResult } from '../../../src/physics/dynamic/simulation';
import { evaluateLevel, registerObjective } from '../../../src/scoring/objectives';
import { isBetter } from '../../../src/storage/progress';
import { REPO_ROOT } from '../../support/repo';

const raw = () => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/levels/m6-valid.json'), 'utf8'));
const LEVEL = loadLevel(raw()); // budget 6000, ★★ at 4000, ★★★ at 3000
const DESIGN: Design = parseDesign(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/designs/balance-warren.json'), 'utf8'), { anchorIds: ['A1', 'A2'] });

function result(outcome: 'win' | 'lose', reason: SimResult['reason'] = outcome === 'win' ? 'reached_goal' : 'vehicle_fell'): SimResult {
  return { outcome, reason, duration: 6, peakUtilisation: {}, maxDeflection: 0, broken: [], failure: null };
}

describe('AC-M6-09: both VehicleCrossed and UnderBudget are required', () => {
  it('AC-M6-09: a win under budget passes; a loss, or going over budget, gets 0 stars', () => {
    expect(evaluateLevel({ level: LEVEL, design: DESIGN, result: result('win'), cost: 5000 })).toMatchObject({ passed: true, stars: 1, overBudgetBy: null });
    const lost = evaluateLevel({ level: LEVEL, design: DESIGN, result: result('lose'), cost: 2000 });
    expect(lost).toMatchObject({ passed: false, stars: 0 });
    expect(lost.objectives.find((o) => o.type === 'VehicleCrossed')?.passed).toBe(false);
    const over = evaluateLevel({ level: LEVEL, design: DESIGN, result: result('win'), cost: 6250 });
    expect(over).toMatchObject({ passed: false, stars: 0, overBudgetBy: 250 });
    expect(over.objectives.find((o) => o.type === 'UnderBudget')?.passed).toBe(false);
  });

  it('AC-M6-09: a cost exactly at the budget is under budget', () => {
    expect(evaluateLevel({ level: LEVEL, design: DESIGN, result: result('win'), cost: 6000 }).passed).toBe(true);
  });
});

describe('AC-M6-10: cost tiers', () => {
  it('AC-M6-10: ★ for passing, ★★ at or under the ★★ threshold, ★★★ at or under the ★★★ threshold', () => {
    const stars = (cost: number) => evaluateLevel({ level: LEVEL, design: DESIGN, result: result('win'), cost }).stars;
    expect([6000, 4001, 4000, 3001, 3000, 100].map(stars)).toEqual([1, 1, 2, 2, 3, 3]);
  });
});

describe('AC-M6-11: objectives can be added without engine changes', () => {
  it('AC-M6-11: a test-only objective is registered, named by a level and evaluated', () => {
    registerObjective({
      type: 'TestNoSteel',
      required: true,
      evaluate: (ctx) => {
        const steel = ctx.design.members.filter((m) => m.material === 'steel').length;
        return { passed: steel === 0, detail: `${steel} steel members` };
      },
    });
    const l = raw();
    l.objectives = [{ type: 'TestNoSteel' }];
    expect(validateLevel(l)).toEqual([]);
    const level = loadLevel(l);
    const wood = evaluateLevel({ level, design: DESIGN, result: result('win'), cost: 2500 });
    expect(wood).toMatchObject({ passed: true, stars: 3 });
    expect(wood.objectives.map((o) => o.type)).toContain('TestNoSteel');
    const steel = { ...DESIGN, members: DESIGN.members.map((m) => ({ ...m, material: 'steel' as const })) };
    const r = evaluateLevel({ level, design: steel, result: result('win'), cost: 2500 });
    expect(r).toMatchObject({ passed: false, stars: 0 });
    expect(r.objectives.find((o) => o.type === 'TestNoSteel')).toMatchObject({ passed: false, detail: '23 steel members' });
  });
});

describe('AC-M6-16: the best design', () => {
  it('AC-M6-16: more stars wins; with equal stars, the lower cost wins; ties keep the current best', () => {
    expect(isBetter({ stars: 1, cost: 5000 }, null)).toBe(true);
    expect(isBetter({ stars: 2, cost: 5000 }, { stars: 1, cost: 1000 })).toBe(true);
    expect(isBetter({ stars: 1, cost: 1000 }, { stars: 2, cost: 5000 })).toBe(false);
    expect(isBetter({ stars: 2, cost: 3500 }, { stars: 2, cost: 3900 })).toBe(true);
    expect(isBetter({ stars: 2, cost: 3900 }, { stars: 2, cost: 3900 })).toBe(false);
    expect(isBetter({ stars: 0, cost: 10 }, null), 'a failed attempt is never a best design').toBe(false);
  });
});
