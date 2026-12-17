// Scratch probe for M17 pass 1: heavier variants on stored designs, challenge stats, and a "how much" search.
import { parseDesign, type Design } from '/home/user/Bridge-game/src/core/design';
import type { LevelSpec } from '/home/user/Bridge-game/src/core/level';
import { loadLevel } from '/home/user/Bridge-game/src/core/level-schema';
import { createSimulation, levelVehicles } from '/home/user/Bridge-game/src/physics/dynamic/simulation';
import { diagnose } from '/home/user/Bridge-game/src/learning/diagnosis';
import { costOf, nudgeDesign } from '/home/user/Bridge-game/src/validation/robustness';
import { VEHICLES, type Vehicle, type VehicleId } from '/home/user/Bridge-game/src/core/vehicles';
import { loadEntries } from '/home/user/Bridge-game/tools/lib/levels';
import { knownDesignsFor } from '/home/user/Bridge-game/tools/lib/known';

const FRESH = new Set(['the-canyon', 'last-crossing']);
const only = process.argv[2] === 'all' ? undefined : process.argv[2];
const mode = process.argv[3] ?? 'variants';

function run(level: LevelSpec, design: Design, vehicles: Vehicle[]) {
  const sim = createSimulation(level, design, { vehicles: vehicles.map((vehicle) => ({ vehicle })) });
  const t0 = performance.now();
  const result = sim.runUntilDone();
  const ms = performance.now() - t0;
  const vs = sim.vehicles.map((v) => ({ id: v.id, state: v.state }));
  const diag = result.outcome === 'win' ? null : diagnose({ level, design, result, vehicles: vs });
  const peak = Math.max(0, ...Object.values(result.peakUtilisation));
  return { result, ms, diag, peak, cleanWin: result.outcome === 'win' && result.broken.length === 0 };
}
const V = (ids: VehicleId[], scale = 1): Vehicle[] => ids.map((id) => ({ ...VEHICLES[id], mass: VEHICLES[id].mass * scale }));

function variantsFor(level: LevelSpec): { name: string; vehicles: Vehicle[] }[] {
  const base = (level.vehicles ?? ['car']) as VehicleId[];
  const out: { name: string; vehicles: Vehicle[] }[] = [];
  for (const s of [1.25, 1.5, 2]) out.push({ name: `${base.join('+')} x${s}`, vehicles: V(base, s) });
  if (base[0] === 'car' && base.length === 1) {
    out.push({ name: 'truck', vehicles: V(['truck']) });
    out.push({ name: 'car+car', vehicles: V(['car', 'car']) });
  }
  if (base[0] === 'truck' && base.length === 1) {
    out.push({ name: 'heavy-truck', vehicles: V(['heavy-truck']) });
    out.push({ name: 'truck+truck', vehicles: V(['truck', 'truck']) });
  }
  if (base[0] === 'heavy-truck') {
    out.push({ name: 'heavy+truck', vehicles: V(['heavy-truck', 'truck']) });
    out.push({ name: 'heavy+heavy', vehicles: V(['heavy-truck', 'heavy-truck']) });
  }
  if (base.length === 2 && base[0] === 'truck') {
    out.push({ name: 'heavy+truck', vehicles: V(['heavy-truck', 'truck']) });
    out.push({ name: 'truck x3', vehicles: V(['truck', 'truck', 'truck']) });
    out.push({ name: 'heavy+heavy', vehicles: V(['heavy-truck', 'heavy-truck']) });
  }
  return out;
}

/** Linear steps of the level's own vehicles from 1.0 until a run isn't a clean win. */
function howMuch(level: LevelSpec, design: Design, step = 0.1, cap = 6) {
  const base = levelVehicles(level);
  let held = 0;
  let runs = 0;
  let ms = 0;
  for (let k = 0; ; k++) {
    const f = Math.round((1 + k * step) * 1000) / 1000;
    if (f > cap) break;
    const r = run(level, design, base.map((v) => ({ ...v, mass: v.mass * f })));
    runs++;
    ms += r.ms;
    if (!r.cleanWin) break;
    held = f;
  }
  return { held, runs, ms };
}
function bisect(level: LevelSpec, design: Design, lo = 1, hi = 6, tol = 0.01) {
  const base = levelVehicles(level);
  let runs = 0;
  let ms = 0;
  const ok = (f: number) => {
    const r = run(level, design, base.map((v) => ({ ...v, mass: v.mass * f })));
    runs++;
    ms += r.ms;
    return r.cleanWin;
  };
  if (!ok(lo)) return { held: 0, runs, ms };
  if (ok(hi)) return { held: hi, runs, ms };
  while (hi - lo > tol) {
    const m = (lo + hi) / 2;
    if (ok(m)) lo = m;
    else hi = m;
  }
  return { held: Math.round(lo * 100) / 100, runs, ms };
}
/** Is "held" monotonic? Scan 1.0..cap at 0.05 and list every factor where the result flips. */
function flips(level: LevelSpec, design: Design, cap: number) {
  const base = levelVehicles(level);
  const out: string[] = [];
  let prev: boolean | null = null;
  for (let f = 1; f <= cap + 1e-9; f = Math.round((f + 0.05) * 100) / 100) {
    const ok = run(level, design, base.map((v) => ({ ...v, mass: v.mass * f }))).cleanWin;
    if (prev !== null && ok !== prev) out.push(`${ok ? 'holds' : 'fails'} at x${f}`);
    prev = ok;
  }
  return out.join(', ') || 'no flip';
}

for (const entry of loadEntries({ level: only })) {
  const level = loadLevel(entry.raw);
  const fresh = FRESH.has(level.id);
  const anchorIds = [...level.anchors, ...(level.pierSlots ?? [])].map((a) => a.id);
  const designs: [string, Design][] = [];
  if (level.reference) designs.push(['reference', parseDesign(JSON.stringify(level.reference), { anchorIds })]);
  if (level.calibration?.design) designs.push(['cheapest', parseDesign(JSON.stringify(level.calibration.design), { anchorIds })]);
  knownDesignsFor(level).forEach((d, i) => designs.push([`known${i + 1}`, d]));
  console.log(`\n=== ${entry.index} ${level.id} vehicles ${JSON.stringify(level.vehicles)} budget $${level.budget} stars ${level.stars?.two}/${level.stars?.three} materials ${level.materials.join(',')}`);
  for (const [name, d] of designs) {
    const base = run(level, d, levelVehicles(level));
    const mats = [...new Set(d.members.map((m) => m.material))].join(',');
    console.log(
      `  [${name}] cost $${Math.round(costOf(level, d))} parts ${d.members.length} joints ${d.joints.length} piers ${(d.piers ?? []).length} mats ${fresh ? '(hidden)' : mats}; base ${base.result.outcome} peak ${Math.round(base.peak * 100)}% defl ${base.result.maxDeflection.toFixed(3)} m, ${base.ms.toFixed(0)} ms sim, ${base.result.duration.toFixed(2)} s`,
    );
    if (mode === 'variants')
      for (const v of variantsFor(level)) {
        const r = run(level, d, v.vehicles);
        const f = r.result.failure;
        const detail =
          r.result.outcome !== 'win'
            ? ` (${r.result.reason}) t=${f ? f.time.toFixed(2) : '?'} ${fresh ? '' : f ? `${f.memberId ?? f.anchorId} ${f.mode} ${f.loadCase}` : ''} card=${r.diag?.rule ?? '-'}${r.diag?.variant ? '/' + r.diag.variant : ''} "${fresh ? '' : (r.diag?.card.title ?? '')}"`
            : ` peak ${Math.round(r.peak * 100)}% broken ${r.result.broken.length}`;
        console.log(`     ${v.name.padEnd(16)} ${r.result.outcome}${detail} ${r.ms.toFixed(0)}ms`);
      }
    if (mode === 'howmuch') {
      const lin = howMuch(level, d, Number(process.env.STEP ?? 0.1), 5);
      const bis = bisect(level, d);
      console.log(`     how much: linear 0.1 held x${lin.held} (${lin.runs} runs, ${(lin.ms / 1000).toFixed(1)} s); bisection held x${bis.held} (${bis.runs} runs, ${(bis.ms / 1000).toFixed(1)} s)`);
      if (process.argv[4] === 'flips') console.log(`     flips: ${flips(level, d, Math.min(6, bis.held + 0.5))}`);
      if (process.argv[4] === 'nudge')
        for (const seed of [1, 2, 3]) {
          const nd = nudgeDesign(d, seed, level.gridSpacing);
          console.log(`     nudged seed ${seed}: bisection held x${bisect(level, nd).held}`);
        }
    }
  }
}
