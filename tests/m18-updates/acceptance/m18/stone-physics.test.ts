// M18b1 copy of tests/acceptance/m18/stone-physics.test.ts: hashes-world.json now also holds the Stone viaduct's runs, so the key check is "contains", not "equals". Everything else is identical.
// M18a2 acceptance: stone in the physics, with no engine change (AC-M18-10). Logic only.
//
// Contract (docs/acceptance/M18-real-bridges.md, AC-M18-10): nothing under src/physics/ names masonry or stone; a stone member
// breaks in the simulation at its tension capacity and at its compression capacity (crushing, or buckling above about 1.99 m);
// the static check and the simulation agree on the Stone arch's reference, known designs and wrong attempt; the 35 stored
// main-level designs give today's static result; the reference's two runs are identical and its fingerprint is stored in
// tests/fixtures/determinism/hashes-world.json; its static envelope and simulation together take under 0.3 s.
// Needs the registry (src/levels/packs.ts, M18a1) and the level (src/levels/world/stone-arch.json, M18a2) for the arch tests.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { MATERIALS, type MaterialId } from '../../../../src/core/materials';
import { LEVELS } from '../../../../src/levels';
import { GRAVITY } from '../../../../src/physics/constants';
import { createSimulation, Simulation } from '../../../../src/physics/dynamic/simulation';
import { analyseDesign } from '../../../../src/physics/static/analyse';
import { compressionCapacity, tensionCapacity } from '../../../../src/physics/static/capacity';
import type { TrussModel } from '../../../../src/physics/static/solver';
import hashesMain from '../../fixtures/determinism/hashes.json';
import { hashRunOn } from '../../../support/m18-determinism';
import { handFixture } from '../../../support/m18-stone-data';
import { costOf, designIn, knownDesigns, referenceDesign, stoneArch, wrongDesign } from './support/m18-stone';
import { readStaticBaseline, staticHashes } from '../../../support/m18-static';
import { designOf } from '../../../support/validation';
import { REPO_ROOT } from '../../../support/repo';

const RAMP = 1;
const stone = () => MATERIALS.masonry;
const halfWeight = (material: MaterialId, length: number) => (MATERIALS[material].massPerMetre * length * GRAVITY) / 1000 / 2;

/** The hand fixture with its one load set so the member's force is `force` kN (the member's own weight half at each end). */
function loaded(name: 'hanging' | 'pushed', force: number, length = 1): TrussModel {
  const model = structuredClone(handFixture(name).model) as unknown as TrussModel & { nodes: { y: number }[] };
  if (name === 'hanging') model.nodes[0].y = length;
  else model.nodes[1].y = length;
  const load = model.loads[0] as TrussModel['loads'][number] & { ramp: number };
  load.fy = -(force - halfWeight('masonry', length));
  load.ramp = RAMP;
  return model;
}

describe('AC-M18-10: no physics files change (stone is never a special case)', () => {
  it('AC-M18-10: no file under src/physics/ contains "masonry" or "Stone" (case-insensitive)', () => {
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        if (e.isDirectory()) walk(path.join(dir, e.name));
        else if (e.name.endsWith('.ts')) files.push(path.join(dir, e.name));
      }
    };
    walk(path.join(REPO_ROOT, 'src/physics'));
    expect(files.length, 'fixture check: the scan met the physics files').toBeGreaterThan(8);
    expect(files.some((f) => f.endsWith('capacity.ts'))).toBe(true);
    const named = files.filter((f) => /masonry|stone/i.test(fs.readFileSync(f, 'utf8'))).map((f) => path.relative(REPO_ROOT, f));
    expect(named).toEqual([]);
    // And the fixture check that the material exists, so this isn't a guard on a table that has no stone.
    expect(MATERIALS.masonry, 'stone exists in the material table').toBeDefined();
  });
});

describe('AC-M18-10: stone acts like any material in the simulation (hand fixtures)', () => {
  it('AC-M18-10: fixture check: the fixtures are one stone member each, hanging from a rock anchor and under a load', () => {
    for (const name of ['hanging', 'pushed'] as const) {
      const m = loaded(name, 10);
      expect(m.members.map((x) => x.material), name).toEqual(['masonry']);
    }
  });

  it('AC-M18-10: a stone bar hanging from an anchor stands at 95% of its pull strength for 5 s, and breaks in tension at 105%', () => {
    const cap = tensionCapacity(stone());
    const ok = new Simulation(loaded('hanging', 0.95 * cap));
    ok.run(RAMP + 5);
    expect(ok.member('bar').broken).toBe(false);
    expect(ok.member('bar').force).toBeCloseTo(0.95 * cap, -1);
    expect(ok.result().broken).toEqual([]);
    const bad = new Simulation(loaded('hanging', 1.05 * cap));
    bad.run(RAMP + 2);
    expect(bad.member('bar').broken).toBe(true);
    const [b] = bad.result().broken;
    expect(b).toMatchObject({ member: 'bar', mode: 'tension' });
    expect(b.time).toBeGreaterThan(0);
  });

  it('AC-M18-10: a stone strut pushed from above stands up to 200 kN and is crushed past it (mode "compression")', () => {
    const cap = compressionCapacity(stone(), 1);
    expect(cap, 'fixture check: a 1 m piece crushes at 200').toBe(200);
    const ok = new Simulation(loaded('pushed', 0.95 * cap));
    ok.run(RAMP + 3);
    expect(ok.member('strut').broken).toBe(false);
    expect(ok.member('strut').state).toBe('compression');
    expect(ok.member('strut').force).toBeCloseTo(-0.95 * cap, -1);
    const bad = new Simulation(loaded('pushed', 1.05 * cap));
    bad.run(RAMP + 2);
    expect(bad.result().broken[0]).toMatchObject({ member: 'strut', mode: 'compression' });
  });

  it('AC-M18-10: a 2 m stone strut buckles just below 200 kN (about 197.4 kN): it stands at 95% and breaks with mode "buckling" at 105%', () => {
    const cap = compressionCapacity(stone(), 2);
    expect(cap).toBeCloseTo(197.4, 1);
    const ok = new Simulation(loaded('pushed', 0.95 * cap, 2));
    ok.run(RAMP + 3);
    expect(ok.member('strut').broken).toBe(false);
    const bad = new Simulation(loaded('pushed', 1.05 * cap, 2));
    bad.run(RAMP + 2);
    expect(bad.result().broken[0]).toMatchObject({ member: 'strut', mode: 'buckling' });
  });
});

describe('AC-M18-10: static and simulation agree on the Stone arch', () => {
  const level = () => stoneArch();
  const maxUse = (analysis: ReturnType<typeof analyseDesign>) => Math.max(...Object.values(analysis.members).map((m) => m.utilisation));

  function both(design: ReturnType<typeof referenceDesign>) {
    const lv = level();
    const env = analyseDesign(lv, design, { loadCase: 'envelope' });
    const self = analyseDesign(lv, design, { loadCase: 'self-weight' });
    const sim = createSimulation(lv, design);
    const result = sim.runUntilDone(70);
    return { env, self, result, stableMax: env.stable ? maxUse(env) : Infinity, selfMax: self.stable ? maxUse(self) : Infinity };
  }

  // Revised 2026-12-19 (the user: ledges at −2 m, the $3,111 reference): 48%, win 5.5 s (was 62%, 5.52 s).
  it('AC-M18-10: the reference: static stable with every member at most 100% (48%, the road governs), the simulation wins in 5.5 s', () => {
    const { env, result, stableMax } = both(referenceDesign());
    expect(env.stable).toBe(true);
    expect(stableMax).toBeLessThanOrEqual(1);
    expect(stableMax, 'probed 48%').toBeGreaterThan(0.46);
    expect(stableMax).toBeLessThan(0.5);
    expect(result.outcome).toBe('win');
    expect(result.duration).toBeCloseTo(5.5, 1);
  });

  // Revised 2026-12-19 (the user: eight known designs on the −2 m ledges, 50 to 87%; the $3,849 design is dropped because it breaks this rule).
  it('AC-M18-10: every known design: the simulation wins, and the static check is stable with every member at most 100% (50 to 87%)', () => {
    const known = knownDesigns();
    expect(known.length, 'fixture check: eight known designs').toBe(8);
    for (const k of known) {
      const { env, result, stableMax } = both(k.design);
      expect(env.stable, k.name).toBe(true);
      expect(result.outcome, k.name).toBe('win');
      expect(stableMax, k.name).toBeLessThanOrEqual(1);
      expect(stableMax, `${k.name}: probed 50 to 87%`).toBeGreaterThan(0.49);
      expect(stableMax, k.name).toBeLessThan(0.88);
    }
  });

  it('AC-M18-10: the wrong attempt: static stable but a member far over 100% (the bottom chord M33, probed 654%); the simulation loses, vehicle_fell, first failure a stone member in tension under its own weight', () => {
    const { env, self, result, stableMax } = both(wrongDesign());
    expect(env.stable).toBe(true);
    expect(stableMax, 'probed 654%').toBeGreaterThan(6.3);
    expect(stableMax).toBeLessThan(6.8);
    expect(env.critical?.id, 'the bottom chord').toBe('M33');
    expect(self.members.M13?.utilisation ?? 0, 'M13, a stone diagonal, is pulled past its limit by the bridge’s own weight').toBeGreaterThan(1);
    expect(result.outcome).toBe('lose');
    expect(result.reason).toBe('vehicle_fell');
    expect(result.failure).toMatchObject({ memberId: 'M13', material: 'masonry', mode: 'tension', loadCase: 'self-weight' });
    expect(result.failure!.force).toBeCloseTo(45.2, 0);
  });

  it('AC-M18-10: the rule holds for every design: a simulation win means static stable at most 100%; a member over 100% under the bridge’s own weight means the simulation loses', () => {
    const designs = [referenceDesign(), wrongDesign(), ...knownDesigns().map((k) => k.design)];
    for (const d of designs) {
      const { env, result, stableMax, selfMax } = both(d);
      if (result.outcome === 'win') {
        expect(env.stable).toBe(true);
        expect(stableMax).toBeLessThanOrEqual(1);
      }
      if (selfMax > 1) expect(result.outcome).not.toBe('win');
    }
  });
});

describe('AC-M18-10: main levels unchanged', () => {
  it('AC-M18-10: every stored main-level design gives today’s static result (the 35-design comparison, as hashes written before stone existed)', () => {
    const want = readStaticBaseline();
    const got = staticHashes();
    expect(Object.keys(want).length, 'fixture check: 35 stored designs').toBe(35);
    expect(got).toEqual(want);
  });

  it('AC-M18-10: tests/support/m18-determinism.ts hashes as the main fingerprints do (guard for the world fingerprint below)', () => {
    const first = LEVELS.find((l) => l.id === 'first-crossing')!;
    const stored = (hashesMain as { runs: Record<string, { frames: number; checkpoints: string[] }> }).runs['first-crossing/reference'];
    expect(stored, 'fixture check: the stored fingerprint exists').toBeDefined();
    expect(hashRunOn(first, designOf(first, first.reference))).toEqual(stored);
  });
});

describe('AC-M18-10: determinism and time of the Stone arch reference', () => {
  it('AC-M18-10: two runs of the reference give identical results, bit for bit', () => {
    const level = stoneArch();
    const run = () => {
      const sim = createSimulation(level, referenceDesign());
      return JSON.stringify(sim.runUntilDone(70));
    };
    const a = run();
    expect(JSON.parse(a).outcome, 'fixture check: it ran to a win').toBe('win');
    expect(run()).toBe(a);
  });

  it('AC-M18-10: its fingerprint (and the wrong attempt’s) matches tests/fixtures/determinism/hashes-world.json', () => {
    const stored = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tests/fixtures/determinism/hashes-world.json'), 'utf8')) as { runs: Record<string, { frames: number; checkpoints: string[] }> };
    const level = stoneArch();
    expect(Object.keys(stored.runs), 'the Stone arch’s two runs are stored (the viaduct’s are added by M18b1)').toEqual(expect.arrayContaining(['stone-arch/reference', 'wrong/stone-arch'])); // M18b1 revision
    const ref = hashRunOn(level, referenceDesign(level));
    expect(ref.frames, 'fixture check: a full crossing').toBeGreaterThan(300);
    expect(ref).toEqual(stored.runs['stone-arch/reference']);
    expect(hashRunOn(level, wrongDesign(level))).toEqual(stored.runs['wrong/stone-arch']);
  });

  it('AC-M18-10: the reference’s static envelope and simulation together take under 0.3 s (target: the best of three runs)', () => {
    const level = stoneArch();
    const design = referenceDesign(level);
    const times: number[] = [];
    for (let i = 0; i < 3; i++) {
      const t0 = performance.now();
      const env = analyseDesign(level, design, { loadCase: 'envelope' });
      const r = createSimulation(level, design).runUntilDone(70);
      times.push((performance.now() - t0) / 1000);
      expect([env.stable, r.outcome]).toEqual([true, 'win']);
    }
    expect(Math.min(...times), times.map((t) => t.toFixed(2)).join(', ')).toBeLessThan(0.3);
  });

  // Revised 2026-12-19 (the user: the $3,111 reference on the −2 m ledges; was $2,974).
  it('AC-M18-10: the shipped level’s cost for the reference is $3,111 (fixture check for the figures above)', () => {
    const level = stoneArch();
    expect(costOf(level, referenceDesign(level))).toBe(3111);
    expect(costOf(level, designIn(level, level.reference))).toBe(3111);
  });
});
