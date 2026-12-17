// Scratch: the cheapest design for a heavier variant of a level (budget lifted), and what calibrate() would set.
// npx tsx opt-variant.ts <level-id> <vehicles comma list> <scale> [steps] [timeLimit] [pierMode: ref|choose|none] [start]
import { parseDesign, type Design } from '/tmp/claude-0/s/854514369389/scratchpad/repo/src/core/design';
import type { LevelSpec } from '/tmp/claude-0/s/854514369389/scratchpad/repo/src/core/level';
import { loadLevel } from '/tmp/claude-0/s/854514369389/scratchpad/repo/src/core/level-schema';
import { VEHICLES, type VehicleId } from '/tmp/claude-0/s/854514369389/scratchpad/repo/src/core/vehicles';
import { optimiseLevel } from '/tmp/claude-0/s/854514369389/scratchpad/repo/src/validation/optimiser';
import { calibrate } from '/tmp/claude-0/s/854514369389/scratchpad/repo/src/validation/calibrate';
import { createSimulation, levelVehicles } from '/tmp/claude-0/s/854514369389/scratchpad/repo/src/physics/dynamic/simulation';
import { loadEntries } from '/tmp/claude-0/s/854514369389/scratchpad/repo/tools/lib/levels';
import { knownDesignsFor } from '/tmp/claude-0/s/854514369389/scratchpad/repo/tools/lib/known';
import fs from 'node:fs';

const [id, vlist, scaleS, stepsS = '300', tlS = '240', pierMode = 'ref', start = 'reference'] = process.argv.slice(2);
const FRESH = new Set(['the-canyon', 'last-crossing']);
const scale = Number(scaleS);
const ids = vlist.split(',') as VehicleId[];
for (const v of new Set(ids)) VEHICLES[v].mass *= scale; // the margin's 10% heavier trial follows, since it reads VEHICLES

const [entry] = loadEntries({ level: id });
const base = loadLevel(entry.raw);
const anchorIds = [...base.anchors, ...(base.pierSlots ?? [])].map((a) => a.id);
const cheapest = parseDesign(JSON.stringify(base.calibration!.design), { anchorIds });
const level: LevelSpec = { ...base, vehicles: ids, budget: base.budget * 3 };
const known: Design[] = [cheapest, ...knownDesignsFor(base)];
const piers = cheapest.piers ?? [];
const t0 = performance.now();
const opts: Parameters<typeof optimiseLevel>[1] = { seed: 1, steps: Number(stepsS), timeLimit: Number(tlS), known, start: start as 'reference' | 'mesh' | 'template' };
if (pierMode === 'ref' && (base.pierSlots ?? []).length) opts.piers = piers;
if (pierMode === 'choose') opts.pier = 'choose';
if (process.env.ROCK) opts.rockAnchors = true;
if (process.env.PIERS) opts.piers = process.env.PIERS.split(',');
if (process.env.NOKNOWN) delete opts.known;
if (process.env.KNOWN) opts.known = [...(opts.known ?? []), parseDesign(fs.readFileSync(process.env.KNOWN, 'utf8'), { anchorIds })];
const r = optimiseLevel(level, opts);
const s = (performance.now() - t0) / 1000;
const best = r.best?.cost ?? null;
const baseBest = base.calibration!.bestCost;
const cal = best === null ? null : calibrate(best, base.difficulty);
let peak = '';
if (r.best) {
  const sim = createSimulation(base, r.best.design, { vehicles: levelVehicles(level).map((vehicle) => ({ vehicle })) });
  const res = sim.runUntilDone();
  peak = `peak ${Math.round(Math.max(...Object.values(res.peakUtilisation)) * 100)}% defl ${res.maxDeflection.toFixed(3)} parts ${r.best.design.members.length}${FRESH.has(id) ? '' : ` mats ${[...new Set(r.best.design.members.map((m) => m.material))].join(',')} piers ${(r.best.design.piers ?? []).join('+')}`}`;
  if (!FRESH.has(id)) fs.writeFileSync(`/tmp/claude-0/s/854514369389/scratchpad/best-${id}-${vlist}-${scale}-${start}-g${process.env.GAP ?? 3}${process.env.TAG ?? ""}.json`, JSON.stringify(r.best.design));
}
console.log(
  `${id} variant ${vlist} x${scale} [start ${start}${process.env.ROCK ? ', rock anchors' : ''}]: best ${best === null ? 'no design' : '$' + Math.round(best)} vs base $${baseBest} (${best === null ? '-' : '+' + Math.round((best / baseBest - 1) * 100) + '%'}); ` +
    `calibrated budget ${cal ? '$' + cal.budget : '-'} two ${cal?.stars.two ?? '-'} three ${cal?.stars.three ?? '-'} (base budget $${base.budget}); ` +
    `steps ${r.stepsRun}/${r.steps}${r.stoppedByTimeLimit ? ' TIME LIMIT' : ''}; ${s.toFixed(1)} s; ${peak}`,
);
