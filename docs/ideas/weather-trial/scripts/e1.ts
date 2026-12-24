import { DESIGNS, jobs } from './lab';
import { createSimulation } from './src/physics/dynamic/simulation';
import { makeShake } from './src/physics/loads/shake';
jobs(DESIGNS, ({ l, d, key }) => {
  // Empty bridge, 6 s of shaking, no vehicles: push the joints against really moving the anchors.
  const peaks = [false, true].map((moveAnchors) => {
    const s = createSimulation(l, d, { vehicles: [], ground: [], moveAnchors, shake: makeShake({ strength: 0.1, length: 5 }) });
    const f: Record<string, number> = {};
    for (let i = 0; i < 360; i++) { s.step(); for (const m of s.members) f[m] = Math.max(f[m] ?? 0, Math.abs(s.member(m).force)); }
    return { f, broke: s.breaks.length };
  });
  let worst = 0; const top = Math.max(...Object.values(peaks[0].f));
  for (const m in peaks[0].f) worst = Math.max(worst, Math.abs(peaks[0].f[m] - peaks[1].f[m]));
  return `${key}: biggest difference ${worst.toExponential(1)} kN of a ${top.toFixed(1)} kN peak; broke ${peaks.map((p) => p.broke)}`;
});
