// Scratch: the pool of designs we have for a level (stored best, each restricted run's design, known designs, extra
// files), with what challenges would read from each: cost, parts, materials, piers, peak member utilisation,
// max deflection, and the margin. Never prints a design. npx tsx witness.ts <level-id> [design files...]
import fs from 'node:fs';
import { parseDesign, type Design } from '/home/user/Bridge-game/src/core/design';
import { loadLevel } from '/home/user/Bridge-game/src/core/level-schema';
import { checkReference, costOf, runDesign } from '/home/user/Bridge-game/src/validation/robustness';
import { loadEntries } from '/home/user/Bridge-game/tools/lib/levels';
import { knownDesignsFor } from '/home/user/Bridge-game/tools/lib/known';

const [id, ...files] = process.argv.slice(2);
const FRESH = new Set(['the-canyon', 'last-crossing']);
const [entry] = loadEntries({ level: id });
const level = loadLevel(entry.raw);
const anchorIds = [...level.anchors, ...(level.pierSlots ?? [])].map((a) => a.id);
const P = (raw: unknown) => parseDesign(JSON.stringify(raw), { anchorIds });
const pool: [string, Design][] = [];
if (level.calibration?.design) pool.push(['stored best', P(level.calibration.design)]);
for (const [run, r] of Object.entries(level.calibration?.restricted ?? {})) if ((r as { design?: unknown }).design) pool.push([`restricted ${run}`, P((r as { design: unknown }).design)]);
knownDesignsFor(level).forEach((d, i) => pool.push([`known ${i + 1}`, d]));
for (const f of files) pool.push([f.split('/').pop()!, P(JSON.parse(fs.readFileSync(f, 'utf8')))]);
console.log(`${id}: budget $${level.budget}, stars ${level.stars?.two}/${level.stars?.three}`);
for (const [name, d] of pool) {
  const run = runDesign(level, d);
  const peak = Math.max(0, ...Object.values(run.result.peakUtilisation));
  const m = checkReference(level, d);
  const mats = FRESH.has(id) ? '' : ` mats ${[...new Set(d.members.map((x) => x.material))].join('+')}`;
  const counts = FRESH.has(id) ? '' : ` (${['road', 'wood', 'steel', 'cable'].map((k) => `${k[0]}${d.members.filter((x) => x.material === k).length}`).join(' ')})`;
  console.log(
    `  ${name.padEnd(28)} $${String(Math.round(costOf(level, d))).padStart(6)} parts ${String(d.members.length).padStart(3)}${counts}${mats} piers ${(d.piers ?? []).join('+') || '-'} | ${run.result.outcome} broken ${run.result.broken.length} peak ${Math.round(peak * 100)}% defl ${(run.result.maxDeflection * 1000).toFixed(1)} mm | margin ${m.passes ? (m.robust ? 'robust' : 'not robust') : 'fails'}`,
  );
}
