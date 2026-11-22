// Objectives (REQUIREMENTS §13): what a run must achieve, and what earns stars.
// New objectives plug in through registerObjective and are named in level JSON,
// with no engine changes (AC-M6-11). DOM-free.
import type { Design } from '../core/design';
import type { LevelSpec } from '../core/level';
import type { SimResult } from '../physics/dynamic/simulation';

export interface ObjectiveContext {
  level: LevelSpec;
  design: Design;
  result: SimResult;
  /** The design's total cost, including bought piers ($). */
  cost: number;
  /** How many hints were revealed on the level when the run was scored (M8; default 0). */
  hintsUsed?: number;
  /** The pass was assisted: the visit saw the solution, or the design came from it (M8; default false). */
  assisted?: boolean;
}

export interface ObjectiveOutcome {
  passed: boolean;
  detail?: string;
}

export interface Objective {
  type: string;
  /** Required objectives must all pass for the level to be passed. */
  required: boolean;
  evaluate(ctx: ObjectiveContext, params: Record<string, unknown>): ObjectiveOutcome;
}

const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

/** Every level is scored by these, before any it lists itself. */
export const BUILT_IN_OBJECTIVES: readonly Objective[] = [
  {
    type: 'VehicleCrossed',
    required: true,
    evaluate: ({ result }) => ({ passed: result.outcome === 'win', detail: result.outcome === 'win' ? 'Every vehicle crossed' : `Not crossed (${result.reason ?? 'no result'})` }),
  },
  {
    type: 'UnderBudget',
    required: true,
    evaluate: ({ level, cost }) =>
      cost <= level.budget ? { passed: true, detail: `${money(cost)} of ${money(level.budget)}` } : { passed: false, detail: `Over budget by ${money(cost - level.budget)}` },
  },
  {
    type: 'CostTier',
    required: false,
    evaluate: ({ level, cost }) => {
      const s = level.stars;
      if (!s) return { passed: true, detail: 'No cost tiers' };
      const tier = cost <= s.three ? 3 : cost <= s.two ? 2 : 1;
      return { passed: tier > 1, detail: `★${'★'.repeat(tier - 1)} tier` };
    },
  },
];

const registry = new Map<string, Objective>(BUILT_IN_OBJECTIVES.map((o) => [o.type, o]));

export function registerObjective(o: Objective): void {
  registry.set(o.type, o);
}

export function objective(type: string): Objective | undefined {
  return registry.get(type);
}

export function isObjectiveType(type: string): boolean {
  return registry.has(type);
}
