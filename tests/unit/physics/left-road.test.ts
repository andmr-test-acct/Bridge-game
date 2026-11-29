import { describe, expect, it } from 'vitest';
import { emptyDesign, type Design } from '../../../src/core/design';
import { createSimulation } from '../../../src/physics/dynamic/simulation';
import { diagnosisFixture } from '../../support/diagnosis';
import { LEVELS } from '../../../src/levels';

describe('SimResult.leftRoad', () => {
  it('is null when every vehicle crossed, and always present', () => {
    const level = LEVELS[0];
    const r = createSimulation(level, { ...emptyDesign(), ...(level.reference as Design) }).runUntilDone(70);
    expect(r.outcome).toBe('win');
    expect('leftRoad' in r).toBe(true);
    expect(r.leftRoad).toBeNull();
  });

  it('names the first vehicle to leave the road, when, where its front axle was, and the road members under its wheels', () => {
    const fx = diagnosisFixture('tilt');
    const r = createSimulation(fx.level, fx.design).runUntilDone(70);
    expect(r.leftRoad).toMatchObject({ vehicleId: 'car' });
    expect(r.leftRoad!.time).toBeGreaterThan(0);
    expect(r.leftRoad!.time).toBeLessThanOrEqual(r.duration);
    expect(r.leftRoad!.members.length).toBeGreaterThan(0);
    expect(r.leftRoad!.members.every((id) => fx.design.members.some((m) => m.id === id && m.material === 'road'))).toBe(true);
  });

  it('is deterministic: the same run twice gives the same record', () => {
    const fx = diagnosisFixture('deck-gap');
    const a = createSimulation(fx.level, fx.design).runUntilDone(70).leftRoad;
    const b = createSimulation(fx.level, fx.design).runUntilDone(70).leftRoad;
    expect(a).not.toBeNull();
    expect(b).toEqual(a);
  });
});
