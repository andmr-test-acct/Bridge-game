// Scratch: the cheapest design whose Force Analysis worst case is at most ST (env), from template starts, and the static
// worst case of the level's stored best. npx tsx stress.ts <level-id>   (ST=0.7)
import { parseDesign } from '/home/user/Bridge-game/src/core/design';
import { loadLevel } from '/home/user/Bridge-game/src/core/level-schema';
import { analyseDesign } from '/home/user/Bridge-game/src/physics/static/analyse';
import { costOf } from '/home/user/Bridge-game/src/validation/robustness';
import { loadEntries } from '/home/user/Bridge-game/tools/lib/levels';
import { optimiseLevel } from './optimiser-st';

const id = process.argv[2];
const FRESH = new Set(['the-canyon', 'last-crossing']);
const [entry] = loadEntries({ level: id });
const level = loadLevel(entry.raw);
const anchorIds = [...level.anchors, ...(level.pierSlots ?? [])].map((a) => a.id);
const best = parseDesign(JSON.stringify(level.calibration!.design), { anchorIds });
const util = (d: typeof best) => {
  const e = analyseDesign(level, d, { loadCase: 'envelope' });
  return e.critical ? Math.round(e.critical.utilisation * 100) : null;
};
const t0 = performance.now();
const piers = best.piers ?? [];
const r = optimiseLevel(level, { seed: 1, steps: 300, timeLimit: 240, start: 'template', ...((level.pierSlots ?? []).length ? { piers } : {}) });
const s = ((performance.now() - t0) / 1000).toFixed(0);
const c = r.best ? Math.round(r.best.cost) : null;
console.log(
  `${id} ST=${process.env.ST}: stored best $${Math.round(costOf(level, best))} static worst ${util(best)}% | cheapest at <= ST: ${c === null ? 'no design' : `$${c} (+${Math.round((c / level.calibration!.bestCost - 1) * 100)}%), static worst ${util(r.best!.design)}%, parts ${r.best!.design.members.length}${FRESH.has(id) ? '' : `, ${[...new Set(r.best!.design.members.map((m) => m.material))].join('+')}`}`} within budget $${level.budget}: ${c !== null && c <= level.budget ? 'yes' : 'no'} (${s} s)`,
);
