// Scoring a run against its level (REQUIREMENTS §13; AC-M6-09 to 11). DOM-free.
import { BUILT_IN_OBJECTIVES, objective, type ObjectiveContext } from './registry';

export { registerObjective, type Objective, type ObjectiveContext, type ObjectiveOutcome } from './registry';

export interface LevelEvaluation {
  /** Every required objective passed. */
  passed: boolean;
  /** 0 unless passed; then 1, 2 at or under stars.two, 3 at or under stars.three. */
  stars: 0 | 1 | 2 | 3;
  overBudgetBy: number | null;
  objectives: { type: string; passed: boolean; detail?: string }[];
}

export function evaluateLevel(ctx: ObjectiveContext): LevelEvaluation {
  const specs: { type: string; params: Record<string, unknown> }[] = [
    ...BUILT_IN_OBJECTIVES.map((o) => ({ type: o.type, params: {} })),
    ...(ctx.level.objectives ?? []).map(({ type, ...params }) => ({ type, params })),
  ];
  const objectives: LevelEvaluation['objectives'] = [];
  let passed = true;
  for (const spec of specs) {
    const o = objective(spec.type);
    if (!o) throw new Error(`Unknown objective '${spec.type}'`);
    const r = o.evaluate(ctx, spec.params);
    objectives.push({ type: spec.type, passed: r.passed, ...(r.detail ? { detail: r.detail } : {}) });
    if (o.required && !r.passed) passed = false;
  }
  const s = ctx.level.stars;
  const stars = !passed ? 0 : !s ? 1 : ctx.cost <= s.three ? 3 : ctx.cost <= s.two ? 2 : 1;
  return { passed, stars, overBudgetBy: ctx.cost > ctx.level.budget ? ctx.cost - ctx.level.budget : null, objectives };
}
