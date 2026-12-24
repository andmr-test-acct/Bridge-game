import fs from 'node:fs';
import { get, ref, cheap, SECRET } from './lab';
import { optimiseLevel } from './src/validation/optquake';
import { quakeMargin, setQuake } from './rq';
// node opt.cjs <level> <g> <steps> <time limit> <seed>
const [id, gs, steps = '300', tl = '100', seed = '1'] = process.argv.slice(2);
const g = Number(gs);
setQuake(g);
const l = get(id);
const base = l.calibration!.bestCost;
const t = performance.now();
const piers = ref(l).piers ?? [];
const big = { ...l, budget: base * 3 };
const r = optimiseLevel(big, {
  steps: +steps, timeLimit: +tl, seed: +seed,
  start: (process.env.START as 'reference' | 'mesh' | 'template' | undefined) ?? 'reference',
  known: [ref(l), cheap(l)],
  ...(piers.length ? { piers } : {}),
});
const c = r.best?.cost;
if (r.best && !SECRET.has(id)) fs.writeFileSync(`/tmp/claude-0/s/888930961864/scratchpad/w/q-${id}-${g}-${process.env.START ?? 'ref'}.json`, JSON.stringify(r.best.design));
const ok = quakeMargin(big, cheap(l));
console.log(
  `${id.padEnd(15)} ${g} keff ${process.env.KEFF} ${process.env.START ?? 'ref'}: cheapest known ${ok.robust ? 'passes with margin' : ok.passes ? 'passes, no margin' : 'fails'}; ` +
    `best with quake ${c ? '$' + Math.round(c) + ' (+' + ((c / base - 1) * 100).toFixed(1) + '%)' : 'none found'} base $${Math.round(base)} ` +
    `in budget ${c ? c <= l.budget : '-'} 3 stars ${c ? c <= l.stars.three : '-'} steps ${r.stepsRun}${r.stoppedByTimeLimit ? ' TIME' : ''} ${((performance.now() - t) / 1000).toFixed(0)}s`,
);
