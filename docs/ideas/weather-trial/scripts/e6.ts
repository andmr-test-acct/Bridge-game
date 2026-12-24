import { DESIGNS, jobs, run, cost, what } from './lab';
// The simplest repair of your own bridge: swap what breaks for steel; if it can't be swapped, stop.
jobs(DESIGNS.flatMap((x) => [0.2, 0.4, 0.8].map((g) => ({ ...x, g }))), ({ l, d, key, g }) => {
  const D = structuredClone(d);
  const c0 = cost(l, D);
  let n = 0;
  let first = '';
  let end = '';
  for (let i = 0; i < 40; i++) {
    const { r } = run(l, D, { strength: g });
    if (!i) {
      first = r.outcome === 'win' ? (r.broken.length ? 'crosses, but breaks ' + what(l, r) : 'nothing breaks') : what(l, r);
      if (r.outcome === 'win') return `${key.padEnd(26)} ${g} SURVIVES (${first}) peak ${(100 * Math.max(...Object.values(r.peakUtilisation))).toFixed(0)}%`;
    }
    if (r.outcome === 'win') {
      end = `+${((cost(l, D) / c0 - 1) * 100).toFixed(1)}% ($${Math.round(cost(l, D) - c0)}, ${n} swaps)`;
      break;
    }
    const m = r.failure?.memberId && D.members.find((x) => x.id === r.failure!.memberId);
    if (!m) {
      end = 'NO SWAP HELPS: ' + (r.failure?.anchorId ? 'anchor pull-out' : r.reason);
      break;
    }
    if (m.material !== 'steel' && m.material !== 'road' && l.materials.includes('steel')) {
      m.material = 'steel';
      n++;
      continue;
    }
    end = `NO SWAP HELPS: ${m.material} ${r.failure!.mode}`;
    break;
  }
  return `${key.padEnd(26)} ${g} FAILS: ${first} -> ${end}`;
});
