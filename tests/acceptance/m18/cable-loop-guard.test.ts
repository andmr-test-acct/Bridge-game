// M18 acceptance: the cable solver never throws (AC-M18-45; built early, on the side lane). The Force Analysis check is in
// cable-loop-guard.spec.ts. "Nothing else moves" is covered by `npm run test:determinism` and the calibration check.
//
// Contract: when the static solver's cable loop doesn't settle, the result is the one a mechanism gets (stable: false, the
// slack cables listed), never an error. No joint is named as free, because none is.
// Fixture: tests/fixtures/designs/cable-loop-cycle.json, on Cable stays. The loop goes round in circles under self-weight
// and with the truck at either end; with the truck half-way it settles.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseDesign } from '../../../src/core/design';
import { loadLevel } from '../../../src/core/level-schema';
import { MATERIALS } from '../../../src/core/materials';
import { analyseDesign, modelFromDesign } from '../../../src/physics/static/analyse';
import { TrussSystem, solveTruss, totalLoads } from '../../../src/physics/static/solver';
import { optimiseLevel } from '../../../src/validation/optimiser';
import { REPO_ROOT } from '../../support/repo';

const read = (rel: string) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
const level = loadLevel(JSON.parse(read('src/levels/cable-stays.json')));
const design = parseDesign(read('tests/fixtures/designs/cable-loop-cycle.json'), { anchorIds: level.anchors.map((a) => a.id) });
const cables = design.members.filter((m) => m.material === 'cable').map((m) => m.id);

/** Not stable, no joint called free, and only real cables listed as slack (at least one). */
function expectUnsettled(r: { stable: boolean; slack: string[] }, free: string[]) {
  expect(r.stable).toBe(false);
  expect(free).toEqual([]);
  expect(r.slack.length).toBeGreaterThan(0);
  for (const id of r.slack) expect(cables).toContain(id);
}

describe('AC-M18-45: a design whose cables never settle is not stable, never an error', () => {
  it('AC-M18-45: fixture check: the loop goes round in circles (the same slack cables come back), and never meets a mechanism', () => {
    // The loop's own rule, followed by hand: drop the most squeezed cable, or else bring back every slack one that would stretch.
    const model = modelFromDesign(level, design);
    const active = new Set(model.members.map((m) => m.id));
    const seen = new Set<string>();
    let repeated = false;
    for (let round = 0; round < 25 && !repeated; round++) {
      const key = [...active].sort().join();
      repeated = seen.has(key);
      seen.add(key);
      const sys = new TrussSystem(model, MATERIALS, active);
      expect(sys.factor(), `round ${round}: not a mechanism`).toBe(true);
      const u = sys.displacements(sys.loadVector(totalLoads(model)));
      const force = (id: string) => sys.memberForce(u, model.members.find((m) => m.id === id)!);
      const squeezed = cables.filter((id) => active.has(id) && force(id) < -1e-6).sort((p, q) => force(p) - force(q));
      const stretched = model.members.filter((m) => !active.has(m.id) && sys.elongation(u, m) > 1e-12);
      expect(squeezed.length + stretched.length, `round ${round}: not settled`).toBeGreaterThan(0);
      if (squeezed.length) active.delete(squeezed[0]);
      else for (const m of stretched) active.add(m.id);
    }
    expect(repeated, 'the same set of slack cables comes back').toBe(true);
  });

  it('AC-M18-45: the solver says not stable, and lists the slack cables', () => {
    const r = solveTruss(modelFromDesign(level, design));
    expectUnsettled(r, r.stable ? ['stable'] : r.freeNodes);
  });

  it.each([
    ['self-weight', { loadCase: 'self-weight' }],
    ['the truck at the start', { loadCase: 'vehicle', s: 0 }],
    ['the truck at the end', { loadCase: 'vehicle', s: 1 }],
    ['the worst case (envelope)', { loadCase: 'envelope' }],
  ] as const)('AC-M18-45: analyseDesign says not stable, with no forces: %s', (_name, opts) => {
    const a = analyseDesign(level, design, opts);
    expectUnsettled(a, a.freeJoints);
    expect(a.members).toEqual({});
    expect(a.critical).toBeNull();
  });

  it('AC-M18-45: where the cables do settle (the truck half-way), the same design still gets its forces, as before', () => {
    const a = analyseDesign(level, design, { loadCase: 'vehicle', s: 0.5 });
    expect(a.stable).toBe(true);
    expect(a.slack).toEqual(['M18', 'M19']);
  });

  it('AC-M18-45: the optimiser skips it and carries on: given it as a start, it finds what it finds without it', () => {
    const plain = optimiseLevel(level, { seed: 1, steps: 5 });
    const withIt = optimiseLevel(level, { seed: 1, steps: 5, known: [design] });
    expect(plain.best).not.toBeNull();
    expect(withIt.best).toEqual(plain.best);
  }, 60_000);
});
