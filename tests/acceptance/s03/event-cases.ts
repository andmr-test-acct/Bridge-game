// The runs AC-S3-03 fingerprints: the starter and First crossing's reference design at each strength, with fixed seeds.
// The stored hashes are tests/fixtures/determinism/hashes-events.json: { note, runs: { <name>: { frames, checkpoints } } },
// written once by the build from fingerprintAll(eventCases()) in Node.
import type { EventCase } from './fingerprint';
import { firstCrossing, plan, SITE, starter, STRENGTHS } from './support';

const SEEDS = { strong: 101, severe: 202, extreme: 303 } as const;

export function eventCases(): EventCase[] {
  const first = firstCrossing();
  return [
    { name: 'starter', level: SITE, design: starter() },
    { name: 'first-crossing', ...first },
  ].flatMap((b) => STRENGTHS.map((s) => ({ name: `${b.name}/${s}`, level: b.level, design: b.design, plan: plan(s, { seed: SEEDS[s] }) })));
}
