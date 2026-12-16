// M15 acceptance: a deck end that slides a little still carries the wheel (AC-M15-07). docs/acceptance/M15-lessons.md,
// decision 5. Probed 2026-12-16: on First crossing, the reference turned upside down plus a wood tie from A3 to T1 made
// roller A2 slide about 0.26 mm left; the road lookup had no tolerance, so the car fell at x = 8 m, t = 3 s, with
// nothing broken.
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../../../src/levels';
import type { LevelSpec } from '../../../src/core/level';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { byId } from '../../support/level-ids';
import { designOf, starterRaw } from '../../support/validation';

type DesignJson = { schemaVersion: 1; joints: { id: string; x: number; y: number }[]; members: { id: string; a: string; b: string; material: string }[] };

const underDeckTied = (): DesignJson => {
  const d = JSON.parse(JSON.stringify(starterRaw(1).reference)) as DesignJson;
  for (const j of d.joints) if (j.y > 0) j.y = -1.5;
  d.members.push({ id: 'M16', a: 'A3', b: 'T1', material: 'wood' });
  return d;
};

describe('AC-M15-07: a deck end that slides a little still carries the wheel', () => {
  it('AC-M15-07: on First crossing, the upside-down truss tied to A3 crosses with the car', () => {
    const level = byId(LEVELS, 'first-crossing') as LevelSpec;
    expect(level.anchors.find((a) => a.id === 'A3'), 'fixture check: A3 at (0, -2)').toMatchObject({ x: 0, y: -2 });
    const sim = createSimulation(level, designOf(level, underDeckTied()));
    const r = sim.runUntilDone(60);
    expect(r.outcome, JSON.stringify(r.failure ?? r.reason)).toBe('win');
    expect(Math.abs(sim.position('A2').x - 8), 'fixture check: the roller did slide').toBeGreaterThan(1e-5);
  });

  it('AC-M15-07: without the tie the truss still crosses (fixture check)', () => {
    const level = byId(LEVELS, 'first-crossing') as LevelSpec;
    const d = underDeckTied();
    d.members.pop();
    expect(createSimulation(level, designOf(level, d)).runUntilDone(60).outcome).toBe('win');
  });
});
