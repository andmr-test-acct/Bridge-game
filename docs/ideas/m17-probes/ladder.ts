// Scratch probe for M17 revised pass 1: each level's stored designs on each candidate rung.
// GAP=<m> npx tsx ladder.ts [level|all]   (GAP sets CONVOY_GAP in the scratch repo copy; default 3)
import { parseDesign } from '/tmp/claude-0/s/854514369389/scratchpad/repo/src/core/design';
import { loadLevel } from '/tmp/claude-0/s/854514369389/scratchpad/repo/src/core/level-schema';
import { createSimulation, levelVehicles } from '/tmp/claude-0/s/854514369389/scratchpad/repo/src/physics/dynamic/simulation';
import { analyseDesign } from '/tmp/claude-0/s/854514369389/scratchpad/repo/src/physics/static/analyse';
import { costOf } from '/tmp/claude-0/s/854514369389/scratchpad/repo/src/validation/robustness';
import { loadEntries } from '/tmp/claude-0/s/854514369389/scratchpad/repo/tools/lib/levels';
import { knownDesignsFor } from '/tmp/claude-0/s/854514369389/scratchpad/repo/tools/lib/known';
import { diagnose } from '/tmp/claude-0/s/854514369389/scratchpad/repo/src/learning/diagnosis';

const FRESH = new Set(['the-canyon', 'last-crossing']);
const only = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2] : undefined;
const RUNGS: [string, string[]][] = [
  ['car', ['car']],
  ['car x2', ['car', 'car']],
  ['car x3', ['car', 'car', 'car']],
  ['truck+car', ['truck', 'car']],
  ['truck', ['truck']],
  ['truck x2', ['truck', 'truck']],
  ['truck x3', ['truck', 'truck', 'truck']],
  ['heavy+truck', ['heavy-truck', 'truck']],
  ['heavy', ['heavy-truck']],
  ['heavy x2', ['heavy-truck', 'heavy-truck']],
  ['heavy x3', ['heavy-truck', 'heavy-truck', 'heavy-truck']],
];

for (const entry of loadEntries({ level: only })) {
  const base = loadLevel(entry.raw);
  const fresh = FRESH.has(base.id);
  const anchorIds = [...base.anchors, ...(base.pierSlots ?? [])].map((a: { id: string }) => a.id);
  const designs: [string, any][] = [];
  if (base.calibration?.design) designs.push(['best', parseDesign(JSON.stringify(base.calibration.design), { anchorIds })]);
  knownDesignsFor(base).forEach((d: any, i: number) => designs.push([`known${i + 1}`, d]));
  // keep the cheapest known as well as the stored best
  const withCost = designs.map(([n, d]) => [n, d, costOf(base, d)] as const);
  const cheapest = [...withCost].sort((a, b) => a[2] - b[2])[0];
  const pick = [withCost[0]];
  if (cheapest[0] !== 'best') pick.push(cheapest);
  console.log(`\n=== ${entry.index} ${base.id} own ${JSON.stringify(base.vehicles)} GAP ${process.env.GAP ?? 3}`);
  for (const [name, d, cost] of pick) {
    console.log(`  [${name}]${fresh ? '' : ` $${Math.round(cost)}`}`);
    for (const [rn, ids] of RUNGS) {
      const level = { ...base, vehicles: ids };
      const sim = createSimulation(level, d, { vehicles: levelVehicles(level).map((vehicle: any) => ({ vehicle })) });
      const t0 = performance.now();
      const res = sim.runUntilDone();
      const ms = performance.now() - t0;
      const peak = Math.max(0, ...Object.values(res.peakUtilisation as Record<string, number>));
      let fa = '?';
      try {
        const a = analyseDesign(level, d, { loadCase: 'envelope' });
        const mx = Math.max(0, ...Object.values(a.members).map((m: any) => m.utilisation ?? 0));
        fa = a.stable ? `${Math.round(mx * 100)}%` : 'unstable';
      } catch (e) {
        fa = 'err';
      }
      const f = res.failure;
      let detail = '';
      if (res.outcome !== 'win') {
        const vs = sim.vehicles.map((v: any) => ({ id: v.id, state: v.state }));
        const dg = diagnose({ level, design: d, result: res, vehicles: vs });
        detail = fresh ? '' : ` ${f ? `${f.memberId ?? f.anchorId} ${f.mode} t=${f.time.toFixed(2)}` : res.reason} card=${dg?.rule ?? '-'}`;
      }
      const clean = res.outcome === 'win' && res.broken.length === 0;
      console.log(
        `     ${rn.padEnd(12)} ${res.outcome === 'win' ? (clean ? 'holds' : 'win-broken') : 'FAILS'}${fresh ? '' : ` peak ${Math.round(peak * 100)}% FA ${fa}`}${detail} ${ms.toFixed(0)}ms`,
      );
    }
  }
}
