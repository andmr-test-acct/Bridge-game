// Feasibility, step 1 of validation (AC-M10-01 to 05): can the level be solved at all, before any design is tried?
// Reach, supports and the cost lower bound run without any pier and with every pier bought; a level fails one only if
// both variants fail. The strength heuristic is a warning (decision 4). DOM-free.
import type { Vec2 } from '../core/geometry';
import { insideTower, anchorsWithPiers, type LevelSpec } from '../core/level';
import { MATERIALS } from '../core/materials';
import { VEHICLES, isVehicleId, type VehicleId } from '../core/vehicles';
import { analyseDesign } from '../physics/static/analyse';
import { buildMesh } from './mesh';
import { isStable } from './stability';
import { hypot } from '../core/trig';

export type FeasibilityCode = 'reach' | 'supports' | 'cost-lower-bound' | 'strength-heuristic';
export type PierVariant = 'no-pier' | 'with-pier';

export interface FeasibilityCheck {
  code: FeasibilityCode;
  /** Null on a level without pier slots. */
  variant: PierVariant | null;
  passed: boolean;
  severity: 'error' | 'warning';
  message: string;
  /** The strength heuristic's worst-case utilisation (1 = 100%), when it could be worked out. */
  worstCase?: number;
  /** The cost lower bound, in dollars. */
  lowerBound?: number;
}

export interface FeasibilityReport {
  passed: boolean;
  checks: FeasibilityCheck[];
}

const EPS = 1e-9;
const money = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
/** 8, 2.5, 12 (no trailing zeros). */
const num = (n: number) => String(Number(n.toFixed(2)));

const roadOf = (level: LevelSpec): { start: Vec2; end: Vec2 } => {
  if (level.road) return level.road;
  const xs = level.anchors.map((a) => a.x);
  const lo = level.anchors.find((a) => a.x === Math.min(...xs))!;
  const hi = level.anchors.find((a) => a.x === Math.max(...xs))!;
  return { start: lo, end: hi };
};

// ---- Reach (AC-M10-01) ----

function reach(level: LevelSpec, piers: readonly string[], variant: PierVariant | null): FeasibilityCheck {
  const road = roadOf(level);
  const maxLen = MATERIALS.road.maxLength;
  const g = level.gridSpacing;
  const ba = level.buildArea;
  const nodes: Vec2[] = [road.start, road.end, ...anchorsWithPiers(level, piers)];
  for (let x = Math.ceil(ba.minX / g - EPS) * g; x <= ba.maxX + EPS; x += g) {
    for (let y = Math.ceil(ba.minY / g - EPS) * g; y <= ba.maxY + EPS; y += g) if (!insideTower(level, { x, y })) nodes.push({ x, y });
  }
  // Breadth-first search from the road's start, linking nodes at most a road piece apart.
  const seen = new Array<boolean>(nodes.length).fill(false);
  seen[0] = true;
  const queue = [0];
  while (queue.length) {
    const i = queue.pop()!;
    for (let j = 0; j < nodes.length; j++) {
      if (seen[j] || hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y) > maxLen + EPS) continue;
      seen[j] = true;
      queue.push(j);
    }
  }
  if (seen[1]) return { code: 'reach', variant, passed: true, severity: 'error', message: `reach: a chain of road pieces (${num(maxLen)} m each at most) joins x = ${num(road.start.x)} m to x = ${num(road.end.x)} m` };
  return {
    code: 'reach',
    variant,
    passed: false,
    severity: 'error',
    message: `reach: no chain of road pieces (${num(maxLen)} m each at most) can get from x = ${num(road.start.x)} m to x = ${num(road.end.x)} m; the build area stops at x = ${num(ba.maxX)} m`,
  };
}

// ---- Supports (AC-M10-02) ----

/** Rank of the matrix whose columns are the reaction components (fx, fy, moment about the origin). */
function rank3(columns: number[][]): number {
  const rows = [0, 1, 2].map((r) => columns.map((c) => c[r]));
  let rank = 0;
  for (let col = 0; col < columns.length && rank < 3; col++) {
    let pivot = rank;
    for (let r = rank + 1; r < 3; r++) if (Math.abs(rows[r][col]) > Math.abs(rows[pivot][col])) pivot = r;
    if (Math.abs(rows[pivot][col]) < 1e-9) continue;
    [rows[rank], rows[pivot]] = [rows[pivot], rows[rank]];
    for (let r = rank + 1; r < 3; r++) {
      const f = rows[r][col] / rows[rank][col];
      for (let c = col; c < columns.length; c++) rows[r][c] -= f * rows[rank][c];
    }
    rank++;
  }
  return rank;
}

function supports(level: LevelSpec, piers: readonly string[], variant: PierVariant | null): FeasibilityCheck {
  const columns: number[][] = [];
  for (const a of anchorsWithPiers(level, piers)) {
    if (a.support !== 'roller') columns.push([1, 0, -a.y]);
    columns.push([0, 1, a.x]);
  }
  const rank = rank3(columns);
  if (rank === 3) return { code: 'supports', variant, passed: true, severity: 'error', message: 'supports: the anchors resist any rigid-body movement' };
  return {
    code: 'supports',
    variant,
    passed: false,
    severity: 'error',
    message: `supports: the anchors can't hold a structure still (their reactions have rank ${rank}, and 3 are needed): add a pin, or give the rollers a pin to work with`,
  };
}

// ---- Cost lower bound (AC-M10-03) ----

function costLowerBound(level: LevelSpec, piers: readonly string[], variant: PierVariant | null): FeasibilityCheck {
  const road = roadOf(level);
  const length = hypot(road.end.x - road.start.x, road.end.y - road.start.y);
  const perMetre = MATERIALS.road.costPerMetre;
  const roadCost = length * perMetre;
  const pierTotal = (level.pierSlots ?? []).filter((p) => piers.includes(p.id)).reduce((s, p) => s + p.cost, 0);
  const bound = roadCost + pierTotal;
  const passed = bound <= level.budget + EPS;
  const base = { code: 'cost-lower-bound' as const, variant, severity: 'error' as const, lowerBound: bound };
  if (passed) return { ...base, passed, message: `cost-lower-bound: the road alone costs at least ${money(bound)}, within the budget of ${money(level.budget)}` };
  const what = pierTotal ? `the road and its pier${piers.length === 1 ? '' : 's'} cost` : 'the road alone costs';
  const detail = pierTotal ? ` (${num(length)} m at ${money(perMetre)}/m, plus ${money(pierTotal)} for the pier${piers.length === 1 ? '' : 's'})` : ` (${num(length)} m at ${money(perMetre)}/m)`;
  return { ...base, passed, message: `cost-lower-bound: ${what} at least ${money(bound)}${detail}, more than the budget of ${money(level.budget)}.` };
}

// ---- Strength heuristic (AC-M10-04) ----

/** The level's heaviest vehicle (by mass), as the only one the mesh is checked against. */
export function heaviestVehicleId(level: LevelSpec): VehicleId {
  const ids = (level.vehicles ?? []).filter(isVehicleId);
  return (ids.length ? ids : (['car'] as VehicleId[])).reduce((best, id) => (VEHICLES[id].mass > VEHICLES[best].mass ? id : best));
}

function strength(level: LevelSpec): FeasibilityCheck {
  const heaviest = heaviestVehicleId(level);
  const mesh = buildMesh(level);
  // The mesh's own weight is left out: it says nothing about the strongest design that could be built (soil anchors).
  const base = { code: 'strength-heuristic' as const, variant: null, severity: 'warning' as const };
  // A mesh that folds is settled without the analysis (which would name its free joints, slowly).
  const a = isStable(level, mesh) ? analyseDesign({ ...level, vehicles: [heaviest] }, mesh, { loadCase: 'envelope', selfWeight: false }) : null;
  if (!a || !a.stable) {
    return { ...base, passed: false, message: `strength-heuristic: the strongest bridge the build area can hold is unstable under the ${VEHICLES[heaviest].name.toLowerCase()}` };
  }
  const worst = Math.max(a.critical?.utilisation ?? 0, ...Object.values(a.members).map((m) => m.utilisation));
  const pct = `${Math.round(worst * 100)}%`;
  if (worst > 1) {
    const where = a.critical && a.critical.utilisation >= worst - 1e-9 ? (a.critical.kind === 'anchor' ? `soil anchor ${a.critical.id}` : `member ${a.critical.id}`) : 'a member';
    return { ...base, passed: false, worstCase: worst, message: `strength-heuristic: even the strongest bridge the build area can hold would be at ${pct} of capacity under the ${VEHICLES[heaviest].name.toLowerCase()} (${where}); check the vehicles and the anchors' capacity` };
  }
  return { ...base, passed: true, worstCase: worst, message: `strength-heuristic: the strongest bridge the build area can hold is at ${pct} of capacity under the ${VEHICLES[heaviest].name.toLowerCase()}` };
}

// ---- All of them ----

export function checkFeasibility(level: LevelSpec): FeasibilityReport {
  const slots = (level.pierSlots ?? []).map((p) => p.id);
  const variants: { piers: string[]; variant: PierVariant | null }[] = slots.length
    ? [
        { piers: [], variant: 'no-pier' },
        { piers: slots, variant: 'with-pier' },
      ]
    : [{ piers: [], variant: null }];
  const checks: FeasibilityCheck[] = [];
  for (const run of [reach, supports, costLowerBound]) for (const v of variants) checks.push(run(level, v.piers, v.variant));
  checks.push(strength(level));
  // A level fails a check only if every variant of it fails (AC-M10-05).
  const codes: FeasibilityCode[] = ['reach', 'supports', 'cost-lower-bound'];
  const passed = codes.every((code) => checks.filter((c) => c.code === code).some((c) => c.passed));
  return { passed, checks };
}
