// The optimiser (AC-M10-09, 10, 16): looks for a cheaper design than a level's reference, and only ever reports one that
// has passed the full margin (AC-M10-06, 07). A seed and a number of steps fix the result exactly; the time limit is
// only a safety stop. DOM-free; the only randomness is mulberry32(seed).
//
//   start (the reference, or the strongest mesh)
//   → fully stressed pass: remove what carries almost nothing, downgrade each member to the cheapest material that
//     keeps it at or under 90%
//   → annealing: a fixed number of seeded moves (a joint by one grid step, or a member's material)
//   → fully stressed pass on the best, then the full margin on anything cheaper that passes the static check
import { designCost, positionsOf, type Design, type Member } from '/home/user/Bridge-game/src/core/design';
import { anchorsWithPiers, pierCost, type LevelSpec } from '/home/user/Bridge-game/src/core/level';
import { MATERIALS, type MaterialId } from '/home/user/Bridge-game/src/core/materials';
import { analyseDesign } from '/home/user/Bridge-game/src/physics/static/analyse';
import { compressionCapacity, tensionCapacity } from '/home/user/Bridge-game/src/physics/static/capacity';
import { buildMesh, strongestMaterial } from '/home/user/Bridge-game/src/validation/mesh';
import { templateStarts } from '/home/user/Bridge-game/src/validation/templates';
import { mulberry32 } from '/home/user/Bridge-game/src/validation/random';
import { checkReference } from '/home/user/Bridge-game/src/validation/robustness';
import { isStable as stable } from '/home/user/Bridge-game/src/validation/stability';

/** Increased whenever the algorithm changes: a calibration stored by an older version is only a warning (AC-M10-12). */
export const OPTIMISER_VERSION = 1;

export interface OptimiserOptions {
  seed?: number;
  steps?: number;
  /** The reference (default), the strongest mesh, or conventional truss layouts (M11: for runs that take the reference away). */
  start?: 'reference' | 'mesh' | 'template';
  /** Limit the design to these materials (road must be among them). */
  materials?: MaterialId[];
  /** 'choose' (M16): try no pier and every set of 1 or 2 affordable slots, each as `piers`, and keep the cheapest. */
  pier?: 'with' | 'without' | 'free' | 'choose';
  /** M16: the design buys exactly these slots (overrides `pier`), with the mirror-image start. */
  piers?: string[];
  /** With 'choose' (M16's `one-pier` and `two-piers` runs): only sets of exactly this many slots. */
  pierCount?: number;
  /** Treat every soil anchor as a rock anchor. */
  rockAnchors?: boolean;
  /** Seconds; only a safety stop (default 300). */
  timeLimit?: number;
  /**
   * Designs people have found (M15, AC-M15-02), tried as starts besides the usual ones, made to fit the run like the
   * reference. With none (the default), the optimiser behaves exactly as before.
   */
  known?: Design[];
}

export interface OptimiserResult {
  best: { design: Design; cost: number } | null;
  seed: number;
  steps: number;
  stepsRun: number;
  stoppedByTimeLimit: boolean;
  /** With `pier: 'choose'` (M16): every set tried, in order, and its best checked cost (null: none). */
  sets?: { piers: string[]; cost: number | null }[];
}

/** The static target: no member or soil anchor over this utilisation. */
export const STATIC_TARGET = Number(process.env.ST ?? 0.9);
/** Members below this utilisation are candidates for removal. */
const REMOVE_BELOW = 0.05;
const MAX_FSD_PASSES = 6;
/** The annealing walk goes back to the best checked design, or the start, this often (in steps). */
const RESTART_EVERY = 20;
/** The cheapest over-budget designs that pass the full margin kept as places for the walk to start from. */
const MAX_OVER_BUDGET_STARTS = 6;
/** The static targets a mesh is pruned to, in turn, until its pruned design passes the full margin. */
const MESH_TARGETS = [0.9, 0.8, 0.7, 0.6, 0.5, 0.4];
const EPS = 1e-9;

const DIRECTIONS: [number, number][] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];

/** One plain run for exactly this pier set, cached by set within a `choose` (the mirror start re-uses runs). */
type RunCache = Map<string, OptimiserResult>;

export function optimiseLevel(level: LevelSpec, opts: OptimiserOptions = {}): OptimiserResult {
  if (opts.piers) return optimiseSet(level, opts, opts.piers, new Map());
  if (opts.pier === 'choose') return chooseSet(level, opts);
  return optimiseOnce(level, opts);
}

/** The sets `choose` tries (M16): none, then each slot, then each pair, in `pierSlots` order; those whose piers alone cost more than the budget are skipped. */
export function pierSetsToTry(level: LevelSpec): { piers: string[]; affordable: boolean }[] {
  const slots = level.pierSlots ?? [];
  const sets: string[][] = [[], ...slots.map((s) => [s.id])];
  for (let i = 0; i < slots.length; i++) for (let j = i + 1; j < slots.length; j++) sets.push([slots[i].id, slots[j].id]);
  return sets.map((piers) => ({ piers, affordable: pierCost(level, piers) <= level.budget + EPS }));
}

function chooseSet(level: LevelSpec, opts: OptimiserOptions): OptimiserResult {
  const cache: RunCache = new Map();
  const sets: { piers: string[]; cost: number | null }[] = [];
  let chosen: OptimiserResult | null = null;
  let stepsRun = 0;
  let stopped = false;
  for (const { piers, affordable } of pierSetsToTry(level)) {
    if (opts.pierCount !== undefined && piers.length !== opts.pierCount) continue;
    if (!affordable) {
      sets.push({ piers, cost: null });
      continue;
    }
    const r = optimiseSet(level, opts, piers, cache);
    stepsRun = Math.max(stepsRun, Math.min(r.stepsRun, opts.steps ?? 2000));
    stopped ||= r.stoppedByTimeLimit;
    sets.push({ piers, cost: r.best?.cost ?? null });
    if (r.best && (!chosen?.best || r.best.cost < chosen.best.cost - EPS)) chosen = r;
  }
  // stepsRun is the chosen set's (its own first run), so "after N of M steps" reads as for any run; with none chosen, the most any set ran.
  return { best: chosen?.best ?? null, seed: opts.seed ?? 1, steps: opts.steps ?? 2000, stepsRun: chosen ? Math.min(chosen.stepsRun, opts.steps ?? 2000) : stepsRun, stoppedByTimeLimit: stopped, sets };
}

/** The slot set mirrored about the level's mirror axis (M16), or null with no `mirrorAxisX` or a slot with no twin. */
export function mirrorSetOf(level: LevelSpec, piers: readonly string[]): string[] | null {
  if (typeof level.mirrorAxisX !== 'number') return null;
  const axis = level.mirrorAxisX;
  const slots = level.pierSlots ?? [];
  const out: string[] = [];
  for (const id of piers) {
    const s = slots.find((p) => p.id === id);
    const twin = s && slots.find((q) => Math.abs(q.x - (2 * axis - s.x)) < EPS && Math.abs(q.y - s.y) < EPS);
    if (!twin) return null;
    out.push(twin.id);
  }
  return out;
}

/** A design mirrored about x = axis: joints move, and each anchor or slot id becomes its twin's (M16's mirror start). Null when a place has no twin. */
export function mirrorDesignAbout(level: LevelSpec, design: Design, axis: number): Design | null {
  const places = [...level.anchors, ...(level.pierSlots ?? [])];
  const ids = new Map<string, string>();
  for (const p of places) {
    const twin = places.find((q) => Math.abs(q.x - (2 * axis - p.x)) < EPS && Math.abs(q.y - p.y) < EPS);
    if (twin) ids.set(p.id, twin.id);
  }
  const placeIds = new Set(places.map((p) => p.id));
  const map = (id: string): string | null => (placeIds.has(id) ? (ids.get(id) ?? null) : id);
  const out = structuredClone(design);
  out.joints = out.joints.map((j) => ({ ...j, x: 2 * axis - j.x }));
  const members = [];
  for (const m of out.members) {
    const a = map(m.a);
    const b = map(m.b);
    if (a === null || b === null) return null;
    members.push({ ...m, a, b });
  }
  out.members = members;
  if (out.piers) {
    const piers = out.piers.map(map);
    if (piers.some((p) => p === null)) return null;
    out.piers = piers as string[];
  }
  delete out.origin;
  return out;
}

const setKey = (piers: readonly string[]) => [...piers].sort().join(',');
const sameSetOf = (a: readonly string[], b: readonly string[]) => setKey(a) === setKey(b);

/** `piers: set` (M16): a plain run for the set, then, for a set that isn't its own mirror image, a second run with the mirror set's best, mirrored, as a known start. The cheaper wins (a tie: the first). */
function optimiseSet(level: LevelSpec, opts: OptimiserOptions, piers: readonly string[], cache: RunCache): OptimiserResult {
  const plain = (set: readonly string[]): OptimiserResult => {
    const key = setKey(set);
    if (!cache.has(key)) cache.set(key, optimiseOnce(level, { ...opts, pier: undefined, piers: [...set] }));
    return cache.get(key)!;
  };
  const first = plain(piers);
  const mirror = mirrorSetOf(level, piers);
  if (!mirror || sameSetOf(mirror, piers)) return first;
  const twin = plain(mirror).best;
  const start = twin && mirrorDesignAbout(level, twin.design, level.mirrorAxisX!);
  if (!start) return first;
  const second = optimiseOnce(level, { ...opts, pier: undefined, piers: [...piers], known: [...(opts.known ?? []), start] });
  const better = second.best && (!first.best || second.best.cost < first.best.cost - EPS);
  return better ? { ...second, stepsRun: first.stepsRun + second.stepsRun } : first;
}

function optimiseOnce(level: LevelSpec, opts: OptimiserOptions): OptimiserResult {
  const seed = opts.seed ?? 1;
  const steps = opts.steps ?? 2000;
  const timeLimit = opts.timeLimit ?? 300;
  const pierOption = opts.pier ?? 'free';
  /** M16: exactly this set of slots, when given. */
  const pierSet = opts.piers;
  const t0 = performance.now();
  const timedOut = () => (performance.now() - t0) / 1000 >= timeLimit;
  const result = (best: OptimiserResult['best'], stepsRun: number, stoppedByTimeLimit: boolean): OptimiserResult => ({ best, seed, steps, stepsRun, stoppedByTimeLimit });

  const work: LevelSpec = opts.rockAnchors ? { ...level, anchors: level.anchors.map((a) => ({ ...a, type: 'rock' as const, capacity: undefined })) } : level;
  const allowed = work.materials.filter((m) => !opts.materials || opts.materials.includes(m));
  if (!allowed.includes('road')) return result(null, 0, false);
  const nonDeck = allowed.filter((m) => !MATERIALS[m].deck);
  const slots = (work.pierSlots ?? []).map((p) => p.id);
  const grid = work.gridSpacing;
  const ba = work.buildArea;
  const random = mulberry32(seed);

  // ---- The start ----
  const sameSet = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x) => b.includes(x));
  const reference = work.reference ? (structuredClone(work.reference) as Design) : null;
  const piersFit = (d: Design) =>
    pierSet ? sameSet(d.piers ?? [], pierSet) : pierOption === 'free' || (pierOption === 'without' ? !d.piers?.length : sameSet(d.piers ?? [], slots));
  const strongest = strongestMaterial(nonDeck);
  /**
   * The reference, with any member in a material that isn't allowed made of the strongest one that is. A member too long
   * for that material is left out instead (the design is then checked like any other, so one that needed it is rejected).
   */
  const adaptedReference = (): Design | null => adapt(reference);
  /** Any design made to fit the run, as the reference is (M15: known designs too). */
  function adapt(from: Design | null): Design | null {
    if (!from || !piersFit(from)) return null;
    const d = structuredClone(from);
    const p = positionsOf(d, anchorsWithPiers(work, d.piers));
    if (!strongest && d.members.some((m) => !allowed.includes(m.material))) return null;
    d.members = d.members.filter((m) => {
      if (allowed.includes(m.material)) return true;
      const a = p.get(m.a)!;
      const b = p.get(m.b)!;
      if (Math.hypot(a.x - b.x, a.y - b.y) > MATERIALS[strongest!].maxLength + EPS) return false;
      m.material = strongest!;
      return true;
    });
    const used = new Set(d.members.flatMap((m) => [m.a, m.b]));
    d.joints = d.joints.filter((j) => used.has(j.id));
    return d;
  }
  const mesh = (): Design => buildMesh(work, { materials: allowed, piers: pierSet ?? (pierOption === 'with' ? slots : []) });
  // The starts, in groups tried in turn: the reference made to fit (unless the mesh is asked for), conventional layouts
  // (when asked for), and last the mesh, which is also the fall-back when nothing before it gave a checked design.
  // With a pier set (M16): the template layouts for the set and the reference when it buys exactly that set, unless the mesh is asked for.
  const useTemplates = opts.start === 'template' || (!!pierSet && opts.start !== 'mesh');
  const adapted = opts.start === 'mesh' || (opts.start === 'template' && !pierSet) ? null : adaptedReference();
  const templates = useTemplates ? templateStarts(work, allowed, pierSet ?? (pierOption === 'with' ? slots : pierOption === 'without' ? [] : (reference?.piers ?? []))) : [];
  const groups: Design[][] = [adapted ? [adapted] : [], templates, [mesh()]].filter((g) => g.length);
  for (const g of groups) for (const d of g) delete d.origin;
  const meshGroup = groups.length - 1;
  let start = groups[0][0];

  // ---- Evaluation ----
  const costOf = (d: Design) => designCost(d, anchorsWithPiers(work, d.piers)) + pierCost(work, d.piers);
  interface Evaluation {
    stable: boolean;
    util: number;
    members: Record<string, { force: number; state: string; utilisation: number }>;
  }
  const cache = new Map<string, Evaluation>();
  const evaluate = (d: Design): Evaluation => {
    const key = JSON.stringify([d.joints, d.members, d.piers]);
    const hit = cache.get(key);
    if (hit) return hit;
    // A mechanism needs no analysis (and naming its free joints is slow): the cheap stability check settles it.
    if (!isStable(d)) {
      const unstable: Evaluation = { stable: false, util: Infinity, members: {} };
      if (cache.size > 5000) cache.clear();
      cache.set(key, unstable);
      return unstable;
    }
    const a = analyseDesign(work, d, { loadCase: 'envelope' });
    const util = a.stable ? Math.max(a.critical?.utilisation ?? 0, ...Object.values(a.members).map((m) => m.utilisation)) : Infinity;
    const e: Evaluation = { stable: a.stable, util, members: a.members };
    if (cache.size > 5000) cache.clear();
    cache.set(key, e);
    return e;
  };
  const staticOk = (d: Design) => {
    const e = evaluate(d);
    return e.stable && e.util <= STATIC_TARGET + EPS;
  };
  const isStable = (d: Design) => stable(work, d);

  // ---- Fully stressed pass ----
  const pos = (d: Design) => positionsOf(d, anchorsWithPiers(work, d.piers));
  const nodeAt = (d: Design, p: { x: number; y: number }): string | null => {
    for (const [id, q] of pos(d)) if (Math.hypot(q.x - p.x, q.y - p.y) < 1e-6) return id;
    return null;
  };
  /** Does the road, without this member, still run from the road's start to its end? */
  const roadStillRuns = (d: Design, without: string): boolean => {
    const road = work.road;
    if (!road) return false;
    const a = nodeAt(d, road.start);
    const b = nodeAt(d, road.end);
    if (!a || !b) return false;
    const adj = new Map<string, string[]>();
    for (const m of d.members) {
      if (!MATERIALS[m.material].deck || m.id === without) continue;
      adj.set(m.a, [...(adj.get(m.a) ?? []), m.b]);
      adj.set(m.b, [...(adj.get(m.b) ?? []), m.a]);
    }
    const seen = new Set([a]);
    const stack = [a];
    while (stack.length) {
      for (const n of adj.get(stack.pop()!) ?? []) {
        if (seen.has(n)) continue;
        seen.add(n);
        stack.push(n);
      }
    }
    return seen.has(b);
  };
  const dropOrphans = (d: Design): Design => {
    const used = new Set(d.members.flatMap((m) => [m.a, m.b]));
    return { ...d, joints: d.joints.filter((j) => used.has(j.id)) };
  };
  const lengthOf = (d: Design, m: Member) => {
    const p = pos(d);
    const a = p.get(m.a)!;
    const b = p.get(m.b)!;
    return Math.hypot(a.x - b.x, a.y - b.y);
  };

  /** The fully stressed pass (AC-M10-09): remove what carries almost nothing, downgrade the rest, until nothing changes. */
  const fullyStressed = (from: Design, downgrade = true): Design => {
    let d = structuredClone(from);
    // A member whose removal folded the design up still would after more members are gone, so it isn't tried again.
    const keep = new Set<string>();
    for (let pass = 0; pass < MAX_FSD_PASSES; pass++) {
      const e = evaluate(d);
      if (!e.stable) return d;
      let changed = false;

      // Remove what carries almost nothing, lowest first; put it back if the design then folds up.
      const candidates = d.members
        .filter((m) => !keep.has(m.id) && (e.members[m.id]?.utilisation ?? 0) < REMOVE_BELOW)
        .sort((x, y) => (e.members[x.id]?.utilisation ?? 0) - (e.members[y.id]?.utilisation ?? 0));
      for (const c of candidates) {
        if (MATERIALS[c.material].deck && !roadStillRuns(d, c.id)) continue;
        const trial = dropOrphans({ ...d, members: d.members.filter((m) => m.id !== c.id) });
        if (isStable(trial)) {
          d = trial;
          changed = true;
        } else keep.add(c.id);
      }
      d = dropOrphans(d);

      // Downgrade each member to the cheapest allowed material that keeps it at or under the target.
      if (!downgrade) {
        if (!changed) break;
        continue;
      }
      const e2 = evaluate(d);
      if (!e2.stable) return d;
      const lengths = new Map(d.members.map((m) => [m.id, lengthOf(d, m)]));
      const next = d.members.map((m): Member => {
        if (MATERIALS[m.material].deck) return m;
        const f = e2.members[m.id];
        if (!f) return m;
        const len = lengths.get(m.id)!;
        const tension = f.state === 'tension' ? f.force : 0;
        const compression = f.state === 'compression' ? -f.force : 0;
        const fits = (mat: MaterialId) => {
          const material = MATERIALS[mat];
          if (len > material.maxLength + EPS) return false;
          const uT = tension > 0 ? tension / tensionCapacity(material) : 0;
          const cap = compressionCapacity(material, len);
          const uC = compression > 0 ? (cap > 0 ? compression / cap : Infinity) : 0;
          return Math.max(uT, uC) <= STATIC_TARGET + EPS;
        };
        const best = [...nonDeck].sort((p, q) => MATERIALS[p].costPerMetre - MATERIALS[q].costPerMetre).find(fits);
        return best && best !== m.material && MATERIALS[best].costPerMetre < MATERIALS[m.material].costPerMetre ? { ...m, material: best } : m;
      });
      if (next.some((m, i) => m.material !== d.members[i].material)) {
        let trial: Design = { ...d, members: next };
        const t = evaluate(trial);
        if (t.stable) {
          // Put back any member the swap pushed over the target.
          const reverted = trial.members.map((m, i) => (m.material !== d.members[i].material && (t.members[m.id]?.utilisation ?? 0) > STATIC_TARGET + EPS ? d.members[i] : m));
          trial = { ...d, members: reverted };
          if (trial.members.some((m, i) => m.material !== d.members[i].material)) {
            d = trial;
            changed = true;
          }
        }
      }
      if (!changed) break;
    }
    return d;
  };

  /** Remove every joint left with fewer than two members, with its members, until none is. */
  const cascade = (d: Design): Design => {
    let members = d.members;
    let joints = d.joints;
    for (;;) {
      const count = new Map<string, number>();
      for (const m of members) for (const end of [m.a, m.b]) count.set(end, (count.get(end) ?? 0) + 1);
      const thin = joints.filter((j) => (count.get(j.id) ?? 0) < 2);
      if (!thin.length) break;
      const ids = new Set(thin.map((j) => j.id));
      joints = joints.filter((j) => !ids.has(j.id));
      members = members.filter((m) => !ids.has(m.a) && !ids.has(m.b));
    }
    return { ...d, joints, members };
  };

  /**
   * A mesh starts far over budget, and a fixed 5% threshold leaves a rigid frame with a joint at every grid point. So a
   * mesh's pass goes on removing the least stressed members, in batches that halve when a batch folds the design up,
   * pushes something over the static target or cuts the road, with each joint left with fewer than two members going
   * too. What's left is a design in which every member is needed.
   */
  const pruneMesh = (from: Design, target = STATIC_TARGET): Design => {
    let d = from;
    const keep = new Set<string>();
    let batch = 16;
    for (let guard = 0; guard < 5000; guard++) {
      const e = evaluate(d);
      if (!e.stable || e.util > target + EPS) break;
      const take = d.members
        .filter((m) => !MATERIALS[m.material].deck && !keep.has(m.id))
        .sort((x, y) => (e.members[x.id]?.utilisation ?? 0) - (e.members[y.id]?.utilisation ?? 0))
        .slice(0, batch);
      if (!take.length) break;
      const gone = new Set(take.map((m) => m.id));
      const trial = cascade({ ...d, members: d.members.filter((m) => !gone.has(m.id)) });
      if (roadStillRuns(trial, '') && isStable(trial)) {
        const t = evaluate(trial);
        if (t.stable && t.util <= target + EPS) {
          d = trial;
          continue;
        }
      }
      if (batch > 1) batch = Math.max(1, batch >> 1);
      else keep.add(take[0].id);
    }
    return d;
  };

  /**
   * The mesh pruned to a static target, and if that design doesn't pass the full margin (a thin design can sag and
   * buckle under the moving vehicle where the static check sees nothing), pruned again to a lower target, until one does.
   */
  const prunedMesh = (from: Design): Design => {
    let d = from;
    for (const target of MESH_TARGETS) {
      d = pruneMesh(from, target);
      const cost = costOf(d);
      if (cost <= work.budget && staticOk(d)) {
        const r = checkReference(work, d);
        if (r.passes && r.robust) return d;
      }
    }
    return d;
  };

  // ---- The best design so far ----
  let best: OptimiserResult['best'] = null;
  /** `best`, as its declared type: TypeScript doesn't see the closures below assign it. */
  const bestNow = (): OptimiserResult['best'] => best;
  const checked = new Set<string>();
  /** Run the full margin on a design cheaper than the best, if it passes the static check. */
  const consider = (d: Design): boolean => {
    const cost = costOf(d);
    if (best && cost >= best.cost) return false;
    if (cost > work.budget) {
      if (!best) considerOverBudget(d);
      return false;
    }
    if (!staticOk(d)) return false;
    const key = JSON.stringify([d.joints, d.members, d.piers]);
    if (checked.has(key)) return false;
    checked.add(key);
    const r = checkReference(work, d);
    if (!r.passes || !r.robust) return false;
    best = { design: structuredClone(d), cost };
    return true;
  };
  /**
   * A design that passes the full margin but costs more than the budget can't be the best, but it's a good place for the
   * walk to start from and come down: the cheapest such design is kept as a seed (M11: a conventional layout or a pruned
   * mesh often starts over budget).
   */
  const overBudgetStarts: { design: Design; cost: number }[] = [];
  const overBudget: LevelSpec = { ...work, budget: Number.MAX_SAFE_INTEGER };
  const considerOverBudget = (d: Design) => {
    const cost = costOf(d);
    if (cost <= work.budget || overBudgetStarts.some((o) => o.cost === cost)) return;
    if (overBudgetStarts.length >= MAX_OVER_BUDGET_STARTS && cost >= overBudgetStarts[overBudgetStarts.length - 1].cost) return;
    if (!staticOk(d)) return;
    const key = JSON.stringify(['seed', d.joints, d.members, d.piers]);
    if (checked.has(key)) return;
    checked.add(key);
    const r = checkReference(overBudget, d);
    if (!r.passes || !r.robust) return;
    overBudgetStarts.push({ design: structuredClone(d), cost });
    overBudgetStarts.sort((a, b) => a.cost - b.cost);
    overBudgetStarts.length = Math.min(overBudgetStarts.length, MAX_OVER_BUDGET_STARTS);
  };
  const considerStart = (d: Design) => {
    // The start itself counts, even when it's over the static target (the reference only has to pass the margin).
    const cost = costOf(d);
    if (cost > work.budget) return considerOverBudget(d);
    const key = JSON.stringify([d.joints, d.members, d.piers]);
    if (checked.has(key)) return;
    checked.add(key);
    const r = checkReference(work, d);
    if (r.passes && r.robust) best = { design: structuredClone(d), cost };
  };

  // Each group in turn, every design in it, and the next group only if none has given a checked design yet. The removal-only
  // result is tried as well as the downgraded one: soft materials can pass the static check and still sag too far under the
  // moving vehicle, which only the full margin sees. The mesh (the last group) is pruned first.
  let polished = start;
  let chosen = false;
  for (const [gi, group] of groups.entries()) {
    if (gi > 0 && best) break;
    for (const [i, from] of group.entries()) {
      const d = gi === meshGroup ? prunedMesh(from) : from;
      if (gi === 0 && i === 0) start = d;
      considerStart(d);
      for (const downgrade of [false, true]) {
        const p = fullyStressed(d, downgrade);
        consider(p);
        if (!chosen && staticOk(p)) {
          polished = p;
          chosen = true;
        }
      }
    }
  }
  // Known designs (M15): always tried, after the groups, whatever those found; each made to fit the run first.
  for (const k of opts.known ?? []) {
    const d = adapt(k);
    if (!d) continue;
    delete d.origin;
    considerStart(d);
    for (const downgrade of [false, true]) consider(fullyStressed(d, downgrade));
  }
  // From templates, restarts come back to the best of them: the first one is an arbitrary place to start over from.
  if (useTemplates && bestNow()) start = bestNow()!.design;

  // ---- Annealing ----
  let current = bestNow()?.design ?? overBudgetStarts[0]?.design ?? (chosen ? polished : start);
  let restarts = 0;
  const energy = (d: Design) => {
    const e = evaluate(d);
    const c = costOf(d);
    const overload = e.stable ? Math.max(0, e.util - STATIC_TARGET) : 5;
    return c + overload * c * 2;
  };
  let currentEnergy = energy(current);
  const t00 = Math.max(10, 0.05 * costOf(current));

  const freeJoints = (d: Design) => d.joints.filter((j) => !d.members.some((m) => MATERIALS[m.material].deck && (m.a === j.id || m.b === j.id)));
  /**
   * Remove a member that isn't a road member on the road's path, with every joint left with fewer than two members
   * (and, in turn, the member of any joint that leaves). A move that would cut the road is no move.
   */
  const removeMember = (d: Design): Design | null => {
    const candidates = d.members.filter((m) => !MATERIALS[m.material].deck || roadStillRuns(d, m.id));
    if (!candidates.length) return null;
    // The dearer a member, the likelier it is to be tried: that's where removing one saves most.
    const pos2 = positionsOf(d, anchorsWithPiers(work, d.piers));
    const price = (m: Member) => {
      const a = pos2.get(m.a)!;
      const b = pos2.get(m.b)!;
      return Math.hypot(a.x - b.x, a.y - b.y) * MATERIALS[m.material].costPerMetre;
    };
    const total = candidates.reduce((n, m) => n + price(m), 0);
    let pick = random() * total;
    let gone = candidates[candidates.length - 1];
    for (const m of candidates) {
      pick -= price(m);
      if (pick < 0) {
        gone = m;
        break;
      }
    }
    let members = d.members.filter((m) => m.id !== gone.id);
    let joints = d.joints;
    for (;;) {
      const count = (id: string) => members.filter((m) => m.a === id || m.b === id).length;
      const thin = joints.filter((j) => count(j.id) < 2);
      if (!thin.length) break;
      const ids = new Set(thin.map((j) => j.id));
      joints = joints.filter((j) => !ids.has(j.id));
      members = members.filter((m) => !ids.has(m.a) && !ids.has(m.b));
    }
    const next: Design = { ...d, joints, members };
    return roadStillRuns(next, '') ? next : null;
  };

  const propose = (d: Design): Design | null => {
    const kind = random();
    if (kind >= 0.7) return removeMember(d);
    if (kind < 0.45) {
      const joints = freeJoints(d);
      if (!joints.length) return null;
      const j = joints[Math.floor(random() * joints.length)];
      const [dx, dy] = DIRECTIONS[Math.floor(random() * DIRECTIONS.length)];
      const x = Number((j.x + dx * grid).toFixed(9));
      const y = Number((j.y + dy * grid).toFixed(9));
      if (x < ba.minX - EPS || x > ba.maxX + EPS || y < ba.minY - EPS || y > ba.maxY + EPS) return null;
      for (const q of pos(d).values()) if (Math.hypot(q.x - x, q.y - y) < 1e-6) return null;
      const next: Design = { ...d, joints: d.joints.map((q) => (q.id === j.id ? { ...q, x, y } : q)) };
      const p = pos(next);
      for (const m of next.members) {
        if (m.a !== j.id && m.b !== j.id) continue;
        const a = p.get(m.a)!;
        const b = p.get(m.b)!;
        if (Math.hypot(a.x - b.x, a.y - b.y) > MATERIALS[m.material].maxLength + EPS) return null;
      }
      return next;
    }
    const members = d.members.filter((m) => !MATERIALS[m.material].deck);
    if (!members.length || nonDeck.length < 2) return null;
    const m = members[Math.floor(random() * members.length)];
    const options = nonDeck.filter((x) => x !== m.material && lengthOf(d, m) <= MATERIALS[x].maxLength + EPS);
    if (!options.length) return null;
    const material = options[Math.floor(random() * options.length)];
    return { ...d, members: d.members.map((q) => (q.id === m.id ? { ...q, material } : q)) };
  };

  let stepsRun = 0;
  let stopped = false;
  for (let i = 0; i < steps; i++) {
    if (timedOut()) {
      stopped = true;
      break;
    }
    stepsRun = i + 1;
    if (i > 0 && i % RESTART_EVERY === 0) {
      // A restart, alternately from the best checked design (to keep trying where the gains are) and from the start
      // (to try the other moves a design that already gave up a member no longer allows).
      const b = bestNow();
      // Until there is a best, the restarts go round the over-budget starts, so one that's a dead end doesn't stop the search.
      if (!b && overBudgetStarts.length) current = overBudgetStarts[restarts++ % overBudgetStarts.length].design;
      else current = (i / RESTART_EVERY) % 2 === 0 || !b ? start : b.design;
      currentEnergy = energy(current);
    }
    const candidate = propose(current);
    const roll = random(); // always drawn, so a rejected proposal doesn't shift the stream
    if (!candidate) continue;
    const improved = consider(candidate);
    const e = energy(candidate);
    if (improved) {
      // A new best: the walk carries on from it.
      current = candidate;
      currentEnergy = e;
      continue;
    }
    const temperature = Math.max(t00 * 0.01, t00 * (1 - i / steps));
    if (e <= currentEnergy || roll < Math.exp(-(e - currentEnergy) / temperature)) {
      current = candidate;
      currentEnergy = e;
    }
  }

  // ---- A last fully stressed pass on where it ended, and on the best ----
  if (!stopped) {
    consider(fullyStressed(current));
    const b = bestNow();
    if (b) consider(fullyStressed(b.design));
  }
  return result(best, stepsRun, stopped);
}
