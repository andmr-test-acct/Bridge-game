// Scratch: take the level's cheapest design, run a heavier variant, and swap each failed wood member for steel (the
import { writeFileSync } from 'node:fs';
// simplest "strengthen your own bridge" move), until it crosses and passes the margin (10% heavier, nudges), or no swap
// helps. Reports the cost rise. npx tsx strengthen.ts <level-id> <vehicles> <scale>
import { parseDesign, type Design } from '/home/user/Bridge-game/src/core/design';
import type { LevelSpec } from '/home/user/Bridge-game/src/core/level';
import { loadLevel } from '/home/user/Bridge-game/src/core/level-schema';
import { VEHICLES, type VehicleId } from '/home/user/Bridge-game/src/core/vehicles';
import { checkReference, costOf, runDesign } from '/home/user/Bridge-game/src/validation/robustness';
import { loadEntries } from '/home/user/Bridge-game/tools/lib/levels';

const [id, vlist, scaleS] = process.argv.slice(2);
const FRESH = new Set(['the-canyon', 'last-crossing']);
const ids = vlist.split(',') as VehicleId[];
for (const v of new Set(ids)) VEHICLES[v].mass *= Number(scaleS);
const [entry] = loadEntries({ level: id });
const base = loadLevel(entry.raw);
const anchorIds = [...base.anchors, ...(base.pierSlots ?? [])].map((a) => a.id);
let d: Design = parseDesign(JSON.stringify(base.calibration!.design), { anchorIds });
const level: LevelSpec = { ...base, vehicles: ids, budget: base.budget * 3 };
const c0 = costOf(level, d);
const steel = level.materials.includes('steel');
let swaps = 0;
let verdict = '';
for (let i = 0; i < 60; i++) {
  const rep = checkReference(level, d);
  if (rep.passes && rep.robust) { verdict = 'passes margin'; break; }
  // The failing member: from the normal run, else from the heavier trial.
  let run = runDesign(level, d);
  if (run.result.outcome === 'win') {
    const heavy = level.vehicles!.map((v) => ({ ...VEHICLES[v as VehicleId], mass: VEHICLES[v as VehicleId].mass * 1.1 }));
    run = runDesign(level, d, heavy);
  }
  const f = run.result.failure;
  if (run.result.outcome === 'win' && !f) { verdict = `wins but not robust (nudges): ${rep.failures.map((x) => x.trial).join(',')}`; break; }
  if (!f || !f.memberId) { verdict = `stuck: ${f?.anchorId ? 'anchor ' + (FRESH.has(id) ? '' : f.anchorId) + ' pull-out' : run.result.reason}`; break; }
  const m = d.members.find((x) => x.id === f.memberId)!;
  if (m.material === 'wood' && steel) { m.material = 'steel'; swaps++; continue; }
  verdict = `stuck: ${m.material} member ${FRESH.has(id) ? '' : m.id} ${f.mode}`;
  break;
}
const c1 = costOf(level, d);
if (!FRESH.has(id)) writeFileSync(`/tmp/claude-0/s/854514369389/scratchpad/str-${id}-${vlist}-${scaleS}.json`, JSON.stringify(d));
console.log(`${id} ${vlist} x${scaleS}: cheapest $${Math.round(c0)} -> $${Math.round(c1)} (+${Math.round((c1 / c0 - 1) * 100)}%), ${swaps} wood->steel swaps; ${verdict}`);
