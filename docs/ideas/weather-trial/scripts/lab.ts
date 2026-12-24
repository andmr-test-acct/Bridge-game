// Scratch helpers for the earthquake research.
import { parseDesign, type Design } from './src/core/design';
import type { LoadedLevel } from './src/core/level';
import { PACKS } from './src/levels/packs';
import { createSimulation, type Simulation, type SimResult } from './src/physics/dynamic/simulation';
import { makeShake, type ShakeSpec } from './src/physics/loads/shake';
import { costOf } from './src/validation/robustness';
export const SECRET = new Set(['the-canyon', 'last-crossing']);
export const LEVELS: LoadedLevel[] = PACKS.flatMap((p) => [...p.levels]);
export const get = (id: string) => LEVELS.find((l) => l.id === id)!;
export const fit = (l: LoadedLevel, d: unknown): Design => parseDesign(JSON.stringify(d), { anchorIds: [...l.anchors, ...(l.pierSlots ?? [])].map((a) => a.id) });
export const ref = (l: LoadedLevel) => fit(l, l.reference);
export const cheap = (l: LoadedLevel) => fit(l, l.calibration!.design);
export const cost = costOf;
export function run(l: LoadedLevel, d: Design, s: ShakeSpec | null, extra: object = {}): { r: SimResult; sim: Simulation } {
  const sim = createSimulation(l, d, { ...(s && s.strength ? { shake: makeShake(s) } : {}), ...extra });
  return { r: sim.runUntilDone(), sim };
}
/** Weakest strength (g) at which it loses, and at which anything breaks, scanning up in `step`. */
export function limits(l: LoadedLevel, d: Design, s: Omit<ShakeSpec, 'strength'>, max = 1.6, step = 0.05, extra: object = {}) {
  let first: { g: number; r: SimResult } | null = null;
  for (let g = 0; g <= max + 1e-9; g += step) {
    const { r } = run(l, d, { ...s, strength: g }, extra);
    if (r.broken.length && !first) first = { g, r };
    if (r.outcome !== 'win') return { lose: g, breakAt: first?.g ?? g, r, first: first?.r ?? r };
  }
  return { lose: Infinity, breakAt: first?.g ?? Infinity, r: null, first: first?.r ?? null };
}
/** Run jobs of this shard only (round robin). */
export function jobs<T>(list: T[], f: (x: T) => string | void): void {
  const i = Number(process.env.SHARD ?? 0), n = Number(process.env.SHARDS ?? 1);
  list.forEach((x, k) => { if (k % n === i) { const s = f(x); if (s) console.log(s); } });
}
/** Every design to test: the reference, and the cheapest known where it differs. */
export const DESIGNS = LEVELS.flatMap((l, i) => {
  const a = { l, n: 'ref', d: ref(l), key: `${String(i + 1).padStart(2, '0')} ${l.id} ref` };
  const c = cheap(l);
  return Math.abs(cost(l, c) - cost(l, a.d)) < 0.5 ? [a] : [a, { l, n: 'cheap', d: c, key: `${String(i + 1).padStart(2, '0')} ${l.id} cheap` }];
});
export const what = (l: LoadedLevel, r: SimResult | null) => !r ? '-' : SECRET.has(l.id) ? '(not shown)' : r.failure ? `${r.failure.memberId ?? r.failure.anchorId} ${r.failure.material ?? 'anchor'} ${r.failure.mode} t=${r.failure.time.toFixed(2)}` : String(r.reason);
