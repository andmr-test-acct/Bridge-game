// GAP=<m> npx tsx rungcheck.ts <level-id> <design.json> [rung,rung]: run one design on candidate rungs (outcome, peak).
import fs from 'node:fs';
import { parseDesign } from '/tmp/claude-0/s/854514369389/scratchpad/repo/src/core/design';
import { loadLevel } from '/tmp/claude-0/s/854514369389/scratchpad/repo/src/core/level-schema';
import { createSimulation, levelVehicles } from '/tmp/claude-0/s/854514369389/scratchpad/repo/src/physics/dynamic/simulation';
import { costOf, checkReference } from '/tmp/claude-0/s/854514369389/scratchpad/repo/src/validation/robustness';
import { loadEntries } from '/tmp/claude-0/s/854514369389/scratchpad/repo/tools/lib/levels';
const [id, file] = process.argv.slice(2);
const RUNGS: Record<string, string[]> = { car: ['car'], 'car x2': ['car', 'car'], truck: ['truck'], 'truck x2': ['truck', 'truck'], heavy: ['heavy-truck'], 'heavy x2': ['heavy-truck', 'heavy-truck'] };
const [e] = loadEntries({ level: id }); const base = loadLevel(e.raw);
const anchorIds = [...base.anchors, ...(base.pierSlots ?? [])].map((a: any) => a.id);
const d = parseDesign(fs.readFileSync(file, 'utf8'), { anchorIds });
const out: string[] = [];
for (const [n, ids] of Object.entries(RUNGS)) {
  const level = { ...base, vehicles: ids as any, budget: 1e9 };
  const r = createSimulation(level, d, { vehicles: levelVehicles(level).map((vehicle: any) => ({ vehicle })) }).runUntilDone();
  const peak = Math.round(Math.max(0, ...Object.values(r.peakUtilisation as Record<string, number>)) * 100);
  const rep = r.outcome === 'win' ? checkReference(level, d) : null;
  out.push(`${n}: ${r.outcome === 'win' ? (r.broken.length ? 'win-broken' : 'holds') : 'FAILS'} ${peak}%${rep ? (rep.robust ? ' margin ok' : ' margin FAILS') : ''}`);
}
console.log(`${id} ${file.split('/').pop()} $${Math.round(costOf(base, d))} GAP ${process.env.GAP ?? 3}: ${out.join(' | ')}`);
